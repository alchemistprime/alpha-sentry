# AlphaSentry

Short-side equity research agent built with [Mastra](https://mastra.ai/). Provides institutional-grade fundamental analysis using 16 financial tools and the Financial Datasets API.

## Getting Started

```shell
cp .env.example .env
# Fill in your API keys in .env
npm install
npm run dev
```

Open [http://localhost:4111](http://localhost:4111) to access Mastra Studio.

## Architecture

AlphaSentry is a single-agent system with a focused tool belt. The agent receives a query, routes it to the appropriate financial tool(s), and synthesizes the results. Every interaction is scored for tool routing accuracy and traced to Langfuse.

```
User Query
  └─► AlphaSentry Agent (GPT-4o)
        ├─► 15 Financial Tools ──► Financial Datasets API
        ├─► exaSearchTool ──► Exa (web search for prices, qualitative research)
        ├─► multiTickerStatementWorkflow (parallel multi-ticker pulls)
        └─► toolCallAccuracy scorer (GPT-4o-mini) ──► Langfuse traces
```

**Storage:** LibSQL (`mastra.db`) provides persistent local storage for conversation memory, traces, and scores. The database file is gitignored and created automatically on first run.

## Project Structure

```
src/mastra/
├── index.ts                  # Mastra instance — storage, logging, observability
├── agents/
│   └── financial-agent.ts    # AlphaSentry agent — instructions, tools, scorer
├── tools/
│   ├── financial-datasets-config.ts   # Shared API base URL and auth header
│   ├── financial-statements-tool.ts   # Income, balance sheet, cash flow
│   ├── all-financial-statements-tool.ts
│   ├── segmented-revenues-tool.ts
│   ├── search-line-items-tool.ts
│   ├── stock-screener-tool.ts
│   ├── financial-metrics-tool.ts
│   ├── earnings-snapshot-tool.ts
│   ├── earnings-press-releases-tool.ts
│   ├── analyst-estimates-tool.ts
│   ├── company-facts-tool.ts
│   ├── insider-trades-tool.ts
│   ├── institutional-ownership-tool.ts
│   ├── financial-filings-tool.ts
│   ├── filing-items-tool.ts
│   ├── financial-news-tool.ts
│   └── exa-search-tool.ts
├── workflows/
│   └── multi-ticker-statement-workflow.ts
├── scorers/                  # (empty — scorer is inline on the agent)
├── tests/
│   ├── setup.ts              # dotenv loader for test env
│   └── integration.test.ts   # Live API tests for all 15 financial tools
└── public/                   # Static assets copied to build output
```

## API Coverage

16 tools covering 18 endpoints on the [Financial Datasets API](https://financialdatasets.ai/), plus Exa for web search.

| Tool | Endpoint(s) | Research Use |
|------|-------------|--------------|
| `financialStatementsTool` | `/financials/income-statements`, `/balance-sheets`, `/cash-flow-statements` | Margin compression, operating leverage, earnings quality |
| `allFinancialStatementsTool` | `/financials` | Quick holistic screening — all three statements in one call |
| `segmentedRevenuesTool` | `/financials/segmented-revenues` | Revenue concentration risk, declining core segments |
| `searchLineItemsTool` | `/financials/search/line-items` | Cross-ticker metric comparison (inventory, receivables, debt) |
| `stockScreenerTool` | `/financials/search/screener` | Systematic short candidate generation by financial criteria |
| `financialMetricsTool` | `/financial-metrics` | 40+ historical ratios — trend analysis for thesis building |
| `earningsSnapshotTool` | `/earnings` | Actuals vs. estimates, beat/miss flags |
| `earningsPressReleasesTool` | `/earnings/press-releases` | Management language analysis, tone shifts, buried disclosures |
| `analystEstimatesTool` | `/analyst-estimates` | Consensus positioning — where the Street is vs. fundamentals |
| `companyFactsTool` | `/company/facts` | Sector/industry classification, peer group construction |
| `insiderTradesTool` | `/insider-trades` | C-suite selling patterns — one of the strongest short signals |
| `institutionalOwnershipTool` | `/institutional-ownership` | Crowded ownership, activist positioning (by ticker or investor) |
| `financialFilingsTool` | `/filings` | SEC filing index, accession numbers, filing dates |
| `filingItemsTool` | `/filings/items` | Raw 10-K/10-Q sections — Risk Factors, MD&A, legal proceedings |
| `financialNewsTool` | `/news` | Sentiment monitoring, catalyst tracking |
| `exaSearchTool` | Exa web search | Current prices, qualitative research, competitor analysis |

### Research Workflow

| Stage | Tools |
|-------|-------|
| **Idea Generation** | `stockScreenerTool`, `searchLineItemsTool`, `insiderTradesTool` |
| **Initial Assessment** | `allFinancialStatementsTool`, `earningsSnapshotTool`, `companyFactsTool` |
| **Deep Fundamentals** | `financialStatementsTool`, `financialMetricsTool`, `segmentedRevenuesTool` |
| **Estimate Gap Analysis** | `analystEstimatesTool`, `earningsSnapshotTool` |
| **Primary Source Research** | `filingItemsTool`, `financialFilingsTool`, `earningsPressReleasesTool` |
| **Ownership & Signals** | `insiderTradesTool`, `institutionalOwnershipTool` |
| **Timing & Context** | `exaSearchTool`, `financialNewsTool` |

## Observability

Traces flow to **Langfuse** for monitoring agent behavior and tool routing accuracy.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Mastra Studio (localhost:4111) |
| `npm run build` | Build for production |
| `npm test` | Run integration tests |
