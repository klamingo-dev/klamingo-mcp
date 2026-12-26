# `@klamingo/mcp` — Zero-Dependency Stdio Bridge

Lightweight Node.js (>= 18) stdio-to-Streamable-HTTP bridge for desktop MCP clients that only support local stdio servers (such as free-tier Claude Desktop).

- **Remote endpoint:** `https://api.klamingo.dev/mcp` (`dev.klamingo/klamingo`, `7` tools)
- **Zero runtime npm dependencies:** uses built-in Node.js `fetch` and `node:readline`
- **Handles both JSON and SSE (`text/event-stream`) responses** and preserves `Mcp-Session-Id`

## Usage

```bash
export KLAMINGO_API_KEY="klm_..."
node ./index.mjs
```

Or once published to npm as `@klamingo/mcp`:

```json
{
  "mcpServers": {
    "klamingo": {
      "command": "npx",
      "args": ["-y", "@klamingo/mcp"],
      "env": {
        "KLAMINGO_API_KEY": "YOUR_KLAMINGO_API_KEY"
      }
    }
  }
}
```

## Run Tests

```bash
npm test
```
