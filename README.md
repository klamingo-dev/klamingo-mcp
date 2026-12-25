# Klamingo API — Financial, Macro & SEC 8-K MCP Server

Hosted **Streamable HTTP MCP server** and REST API for point-in-time (?as_of=) U.S. government macroeconomic data, Treasury liquidity, Federal Reserve policy releases, EIA weekly energy, CFTC COT positioning, and structured SEC Form 8-K events—backed by immutable SHA-256 S3 provenance.

- **Live Portal & Instant Free Sandbox Key:** https://api.klamingo.dev
- **Documentation:** https://api.klamingo.dev/docs
- **MCP Endpoint:** https://api.klamingo.dev/mcp

## Quick Setup (Cursor / Claude Desktop)

1. Get a free Sandbox key at https://api.klamingo.dev/#sandbox with 9 instant calls/month. Verify your email for free at https://api.klamingo.dev/portal to unlock 100 calls/month. Discovery, `list_datasets` and MCP validation errors are unmetered.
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

## Available MCP Tools (7)

| Tool | Description |
| :--- | :--- |
| list_datasets | Lists all 25 normalized series and the available event feeds with coverage metadata. |
| get_macro_as_of | Dual-time point-in-time query (source_known or platform_known) with source publication and platform visibility cutoffs. |
| compare_revisions | Inspects append-only historical revisions for any tracked series. |
| get_sec_8k_events | Structured SEC EDGAR Form 8-K filings by item taxonomy (1.01, 2.02, 4.02, 5.02, 5.07). |
| get_fed_policy_events | Fed Board and FOMC events with point-in-time filters. |
| get_commodities_snapshot | Unified WTI or Natural Gas snapshot joining EIA weekly storage + CFTC Managed Money net positioning. |
| get_net_liquidity_as_of | Fed assets minus TGA and NY Fed ON RRP with component cutoffs and provenance. |

## Data Domains
- **U.S. Treasury Fiscal:** Daily TGA Closing Balance, Total Public Debt
- **BLS Macro:** CPI-U, Nonfarm Payrolls, Unemployment Rate
- **Federal Reserve:** Official FOMC Statements & Policy RSS
- **SEC EDGAR:** Structured Form 8-K & 8-K/A Event Stream
- **Energy & Positioning:** EIA Weekly Crude & NatGas Storage + CFTC Disaggregated Managed Money Net COT

## Official SDKs v0.3.1

Use `pip install klamingo` or `npm install @klamingo/sdk`. Source code and examples: https://github.com/klamingo-dev/klamingo-sdk.

## Support
Questions or dataset requests: support@klamingo.dev
