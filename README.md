# Klamingo API — Financial, Macro & SEC 8-K MCP Server

Hosted **Streamable HTTP MCP server** and REST API for point-in-time (?as_of=) U.S. government macroeconomic data, Treasury liquidity, Federal Reserve policy releases, EIA weekly energy, CFTC COT positioning, and structured SEC Form 8-K events—backed by immutable SHA-256 S3 provenance.

- **Live Portal & Instant Free Sandbox Key:** https://api.klamingo.dev
- **Documentation:** https://api.klamingo.dev/docs
- **MCP Endpoint:** https://api.klamingo.dev/mcp

## Quick Setup (Cursor / Claude Desktop)

1. Generate a free Sandbox API key (1,000 req/mo, no credit card) at https://api.klamingo.dev/#sandbox.
2. Add Klamingo to your MCP config:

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

## Available MCP Tools (6)

| Tool | Description |
| :--- | :--- |
| list_datasets | Lists all 9 live macroeconomic, Treasury, EIA, and CFTC series with freshness timestamps. |
| get_macro_as_of | Dual-time point-in-time query (source_known or platform_known) to prevent look-ahead bias. |
| compare_revisions | Inspects append-only historical revisions for any tracked series. |
| get_sec_8k_events | Structured SEC EDGAR Form 8-K filings by item taxonomy (1.01, 2.02, 4.02, 5.02, 5.07). |
| get_fed_policy_events | Official Federal Reserve FOMC statements, H.4.1 releases, and policy announcements. |
| get_commodities_snapshot | Unified WTI or Natural Gas snapshot joining EIA weekly storage + CFTC Managed Money net positioning. |

## Data Domains
- **U.S. Treasury Fiscal:** Daily TGA Closing Balance, Total Public Debt
- **BLS Macro:** CPI-U, Nonfarm Payrolls, Unemployment Rate
- **Federal Reserve:** Official FOMC Statements & Policy RSS
- **SEC EDGAR:** Structured Form 8-K & 8-K/A Event Stream
- **Energy & Positioning:** EIA Weekly Crude & NatGas Storage + CFTC Disaggregated Managed Money Net COT

## Support
Questions or dataset requests: support@klamingo.dev
