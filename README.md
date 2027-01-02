# Klamingo API — Financial, Macro & SEC 8-K MCP Server

Hosted **Streamable HTTP MCP server** (`https://api.klamingo.dev/mcp`, Official MCP Registry ID `dev.klamingo/klamingo`) and REST API for dual-time (`?as_of=`) U.S. government macroeconomic data, Treasury/Fed Net Liquidity, Federal Reserve policy releases, EIA weekly energy, CFTC COT positioning, and structured SEC Form 8-K events—backed by immutable SHA-256 S3 provenance.

- **Live Portal & Instant Free Sandbox Key:** https://api.klamingo.dev/#sandbox (`9` instant calls/month; `100` calls/month after free Email-OTP verification at https://api.klamingo.dev/portal on frozen edition `sandbox-2026-12-v1`, plus a one-time `72`-hour Live Data Trial with `100` live calls; discovery, `list_datasets`, and validation errors consume `0` calls)
- **Interactive Docs & Full LLM Manual:** https://api.klamingo.dev/docs · https://api.klamingo.dev/llms-full.txt
- **Hosted MCP Endpoint & Discovery:** `https://api.klamingo.dev/mcp` (Streamable HTTP, `7` tools) · [`/.well-known/mcp.json`](https://api.klamingo.dev/.well-known/mcp.json)
- **Official SDKs (`v0.3.3`):** `pip install "klamingo>=0.3.3"` · `npm install @klamingo/sdk@^0.3.3` ([klamingo-dev/klamingo-sdk](https://github.com/klamingo-dev/klamingo-sdk))
- **Trading & Agent Starters:** [klamingo-dev/klamingo-trading-starters](https://github.com/klamingo-dev/klamingo-trading-starters)

---

## One-Command & Copy-Paste Client Setup

### 1. Claude Code (CLI)

```bash
claude mcp add --transport http klamingo https://api.klamingo.dev/mcp \
  --header "Authorization: Bearer $KLAMINGO_API_KEY"
```

### 2. Claude Desktop & Claude Custom Connector

**Option A — Remote Streamable HTTP (Claude Custom Connector on web/desktop):**
- **Name:** `Klamingo`
- **Remote MCP Server URL:** `https://api.klamingo.dev/mcp`
- **Authentication Header:** `Authorization: Bearer YOUR_KLAMINGO_API_KEY`

**Option B — Local Stdio Bridge (`claude_desktop_config.json`, works on free Claude Desktop tiers):**

Using `mcp-remote`:
```json
{
  "mcpServers": {
    "klamingo": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote",
        "https://api.klamingo.dev/mcp",
        "--header",
        "Authorization: Bearer ${KLAMINGO_API_KEY}"
      ],
      "env": {
        "KLAMINGO_API_KEY": "YOUR_KLAMINGO_API_KEY"
      }
    }
  }
}
```

Or using the published zero-dependency npm stdio bridge (`@klamingo/mcp`, source in [`stdio-bridge/`](stdio-bridge/)):
```json
{
  "mcpServers": {
    "klamingo": {
      "command": "npx",
      "args": ["-y", "@klamingo/mcp@latest"],
      "env": {
        "KLAMINGO_API_KEY": "YOUR_KLAMINGO_API_KEY"
      }
    }
  }
}
```

### 3. Cursor / Windsurf / Cline (`mcp.json`)

```json
{
  "mcpServers": {
    "klamingo": {
      "url": "https://api.klamingo.dev/mcp",
      "headers": {
        "Authorization": "Bearer YOUR_KLAMINGO_API_KEY"
      }
    }
  }
}
```

### 4. Gemini CLI / Antigravity (`settings.json`)

```json
{
  "mcpServers": {
    "klamingo": {
      "httpUrl": "https://api.klamingo.dev/mcp",
      "headers": {
        "Authorization": "Bearer ${KLAMINGO_API_KEY}"
      }
    }
  }
}
```

### 5. OpenAI Agents SDK & ChatGPT Remote MCP

- **ChatGPT / Developer Mode Remote MCP URL:** `https://api.klamingo.dev/mcp` (Bearer token: `YOUR_KLAMINGO_API_KEY`)
- **OpenAI Agents SDK (Python):**

```python
import os
from agents import Agent
from agents.mcp import MCPServerStreamableHttp

klamingo_mcp = MCPServerStreamableHttp(
    name="klamingo",
    params={
        "url": "https://api.klamingo.dev/mcp",
        "headers": {"Authorization": f"Bearer {os.environ['KLAMINGO_API_KEY']}"},
    },
)
```

*(Raw HTTP JSON-RPC callers must send `Accept: application/json, text/event-stream` on `POST https://api.klamingo.dev/mcp`.)*

---

## Available MCP Tools (7)

| Tool | Description |
| :--- | :--- |
| `list_datasets` | Unmetered discovery of all `25` normalized series across `10` primary U.S. federal/SEC sources and event feeds with coverage metadata. |
| `get_macro_as_of` | Dual-time point-in-time query (`time_mode="source_known"` or `"platform_known"`) with source publication and platform visibility cutoffs plus full-history analytics. |
| `compare_revisions` | Inspects append-only historical revisions and `net_revision_delta` (supports `snapshot_id`, `correction_version`, and `query_policy_version="2026-12-24.v1"`). |
| `get_sec_8k_events` | Structured SEC EDGAR Form 8-K and 8-K/A filings by item taxonomy (`1.01`, `2.02`, `4.02`, `5.02`, `5.07`), `materiality_tier`, and `market_session`. |
| `get_fed_policy_events` | Federal Reserve Board and FOMC RSS releases with parsed rate action and vote counts. |
| `get_commodities_snapshot` | Unified WTI or Natural Gas snapshot joining EIA weekly storage + CFTC Managed Money net positioning (`3Y` COT Index, 3-state completeness, zero-crossing `position_transition`). |
| `get_net_liquidity_as_of` | U.S. Net Liquidity accounting proxy (`Fed H.4.1 Total Assets - Treasury TGA - NY Fed ON RRP`) in `USD_MILLIONS` (defaults to `alignment_mode="knowledge_date"` and `allow_conservative_bounds=True`). |

---

## Honest Coverage & Cadence Notes

- **Catalog:** `25` numerical series across `10` primary U.S. federal and SEC sources, plus SEC Form 8-K and Federal Reserve Board/FOMC event feeds.
- **Explicit `time_mode`:** Always pass explicit `time_mode="source_known"` or `time_mode="platform_known"` when supplying `as_of` or `allow_conservative_bounds=true` (omitting `time_mode` returns a zero-quota validation error).
- **Strict `source_known` Historical Vintage Archive:** `4/25` series today:
  - `us.bea.nipa.real_gdp_qoq_saar` (BEA Real GDP, from `2002-03-31`, backed by official BEA Advance/Second/Third release archives—e.g. Q3 2026: `3.4% -> 4.3% -> 4.3%`, `value_changed=false`)
  - `us.bls.nfp.total_nonfarm_sa` (BLS Total Nonfarm Payrolls, SA, thousands, from `2024-01-31`, backed by official `bls.gov` Employment Situation archives—e.g. Oct 2026: `159,293k` `+165k` → `159,215k` `+144k`)
  - `us.bls.unemployment.rate_sa` (BLS Civilian Unemployment Rate, SA, percent, from `2024-01-31`, backed by official `bls.gov` Employment Situation archives—e.g. Nov 2026: `4.0%`)
  - `us.bls.cpi_u.all_items_sa` (BLS CPI-U All Items, SA, `INDEX_1982_84_100`, 2025–2026 cross-verified official `bls.gov` HTML + supplemental `cpi-u-YYYYMM.xlsx` archives, including annual February seasonal-adjustment revisions—e.g. `2025-11-30`: `325.031` → `325.063`; Oct/Nov 2026: `337.476` / `337.196`)
- **Automatic Release-Day BLS Capture:** Monthly official `bls.gov` Employment Situation (`empsit.htm`) and CPI (`cpi.htm` + `cpi-u-YYYYMM.xlsx`) capture runs automatically alongside bulk API ingestion so new releases land as `original_release_verified=True`.
- **`platform_known` Coverage:** `25/25` numerical series across all `10` primary federal/SEC sources; exact strict `source_known` catalog split is `4` strict complete, `19` `latest_revised_only`, and `2` Treasury daily `no_source_history` series until their official archive pilots ship.
- **SEC Form 8-K Polling Cadence:** Polled every **2 minutes** during active weekday hours (`06:00`–`22:00` ET). Source-to-publication and publication-to-availability intervals are reported separately; not execution-grade sub-minute latency.

---

## Attribution & Support

- © Federal Reserve Bank of New York. Content from the New York Fed subject to the Terms of Use at https://www.newyorkfed.org/privacy/termsofuse.
- Normalized datasets and derived analytics are independent Klamingo calculations and are not endorsed by any U.S. federal agency.
- Questions or dataset requests: support@klamingo.dev
