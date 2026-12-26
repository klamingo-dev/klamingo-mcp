import assert from "node:assert/strict";
import http from "node:http";
import test from "node:test";

import { createBridge, extractJsonRpcMessages } from "./index.mjs";

test("extractJsonRpcMessages parses SSE event-stream payloads", () => {
  const sse = [
    "event: message",
    'data: {"jsonrpc":"2.0","id":1,"result":{"ok":true}}',
    "",
    "event: message",
    'data: {"jsonrpc":"2.0","id":2,"result":{"tools":7}}',
    "",
  ].join("\n");

  const msgs = extractJsonRpcMessages("text/event-stream; charset=utf-8", sse);
  assert.equal(msgs.length, 2);
  assert.equal(JSON.parse(msgs[0]).id, 1);
  assert.equal(JSON.parse(msgs[1]).result.tools, 7);
});

test("createBridge forwards Bearer auth, preserves Mcp-Session-Id, and handles JSON/202", async () => {
  const seen = [];
  const server = http.createServer((req, res) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      seen.push({
        auth: req.headers.authorization,
        accept: req.headers.accept,
        session: req.headers["mcp-session-id"] || null,
        body: JSON.parse(body),
      });

      const rpc = JSON.parse(body);
      if (rpc.method === "notifications/initialized") {
        res.writeHead(202, { "Mcp-Session-Id": "sess-123" });
        res.end();
        return;
      }

      res.writeHead(200, {
        "Content-Type": "application/json",
        "Mcp-Session-Id": "sess-123",
      });
      res.end(JSON.stringify({ jsonrpc: "2.0", id: rpc.id, result: { ok: true } }));
    });
  });

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();

  try {
    const forward = createBridge({
      mcpUrl: `http://127.0.0.1:${port}/mcp`,
      apiKey: "klm_test_key",
    });

    const initOut = await forward('{"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}');
    assert.equal(initOut.length, 1);
    assert.equal(JSON.parse(initOut[0]).result.ok, true);

    const notifOut = await forward('{"jsonrpc":"2.0","method":"notifications/initialized"}');
    assert.equal(notifOut.length, 0);

    const listOut = await forward('{"jsonrpc":"2.0","id":2,"method":"tools/list","params":{}}');
    assert.equal(listOut.length, 1);

    assert.equal(seen[0].auth, "Bearer klm_test_key");
    assert.equal(seen[0].accept, "application/json, text/event-stream");
    assert.equal(seen[0].session, null);
    assert.equal(seen[2].session, "sess-123");
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
