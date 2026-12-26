#!/usr/bin/env node
/**
 * Zero-dependency stdio-to-Streamable-HTTP MCP bridge for Klamingo
 * (`https://api.klamingo.dev/mcp`, Official MCP Registry ID: `dev.klamingo/klamingo`).
 *
 * Environment variables:
 *   KLAMINGO_API_KEY   Bearer API key (optional for unmetered discovery/initialize)
 *   KLAMINGO_MCP_URL   Override remote MCP URL (default: https://api.klamingo.dev/mcp)
 */

import readline from "node:readline";
import { pathToFileURL } from "node:url";

export const DEFAULT_MCP_URL = "https://api.klamingo.dev/mcp";

/**
 * Parse a Streamable HTTP response body (either `application/json` or `text/event-stream`).
 * Returns an array of JSON-RPC message strings to emit on stdout.
 */
export function extractJsonRpcMessages(contentType, bodyText) {
  const trimmed = (bodyText || "").trim();
  if (!trimmed) {
    return [];
  }

  if ((contentType || "").toLowerCase().includes("text/event-stream")) {
    const messages = [];
    let dataLines = [];

    const flush = () => {
      if (dataLines.length > 0) {
        const payload = dataLines.join("\n").trim();
        if (payload && payload !== "[DONE]") {
          messages.push(payload);
        }
        dataLines = [];
      }
    };

    for (const rawLine of trimmed.split(/\r?\n/)) {
      if (rawLine === "") {
        flush();
      } else if (rawLine.startsWith("data:")) {
        dataLines.push(rawLine.slice(5).trimStart());
      }
    }
    flush();
    return messages;
  }

  return [trimmed];
}

/**
 * Create a stateful bridge function bound to a single Streamable HTTP session.
 */
export function createBridge({
  mcpUrl = process.env.KLAMINGO_MCP_URL || DEFAULT_MCP_URL,
  apiKey = process.env.KLAMINGO_API_KEY || "",
  fetchImpl = globalThis.fetch,
} = {}) {
  let sessionId = null;

  return async function forwardLine(line) {
    const trimmed = line.trim();
    if (!trimmed) {
      return [];
    }

    let parsed;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      return [
        JSON.stringify({
          jsonrpc: "2.0",
          id: null,
          error: { code: -32700, message: "Parse error: invalid JSON on stdin" },
        }),
      ];
    }

    const headers = {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      "User-Agent": "klamingo-mcp-stdio-bridge/0.1.0",
    };
    if (apiKey && apiKey.trim()) {
      headers.Authorization = `Bearer ${apiKey.trim()}`;
    }
    if (sessionId) {
      headers["Mcp-Session-Id"] = sessionId;
    }

    try {
      const response = await fetchImpl(mcpUrl, {
        method: "POST",
        headers,
        body: trimmed,
      });

      const returnedSession = response.headers.get("mcp-session-id");
      if (returnedSession) {
        sessionId = returnedSession;
      }

      if (response.status === 202 || response.status === 204) {
        return [];
      }

      const contentType = response.headers.get("content-type") || "";
      const bodyText = await response.text();

      if (!response.ok) {
        if (parsed && Object.prototype.hasOwnProperty.call(parsed, "id")) {
          return [
            JSON.stringify({
              jsonrpc: "2.0",
              id: parsed.id,
              error: {
                code: -32000,
                message: `Klamingo MCP HTTP ${response.status}: ${bodyText.slice(0, 300)}`,
              },
            }),
          ];
        }
        return [];
      }

      return extractJsonRpcMessages(contentType, bodyText);
    } catch (err) {
      if (parsed && Object.prototype.hasOwnProperty.call(parsed, "id")) {
        return [
          JSON.stringify({
            jsonrpc: "2.0",
            id: parsed.id,
            error: {
              code: -32001,
              message: `Klamingo MCP transport error: ${err instanceof Error ? err.message : String(err)}`,
            },
          }),
        ];
      }
      return [];
    }
  };
}

export function runStdioLoop() {
  const forwardLine = createBridge();
  const rl = readline.createInterface({
    input: process.stdin,
    crlfDelay: Infinity,
  });

  // Process incoming lines sequentially so session initialization completes first.
  let chain = Promise.resolve();
  rl.on("line", (line) => {
    chain = chain.then(async () => {
      const responses = await forwardLine(line);
      for (const msg of responses) {
        process.stdout.write(`${msg}\n`);
      }
    });
  });

  rl.on("close", () => {
    chain.finally(() => process.exit(0));
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runStdioLoop();
}
