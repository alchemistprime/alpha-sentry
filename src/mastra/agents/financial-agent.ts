import { Agent } from '@mastra/core/agent';
import { Memory } from '@mastra/memory';
import { createToolCallAccuracyScorerLLM } from '@mastra/evals/scorers/prebuilt';
import { financialStatementsTool } from '../tools/financial-statements-tool';
import { financialFilingsTool } from '../tools/financial-filings-tool';
import { financialNewsTool } from '../tools/financial-news-tool';
import { allFinancialStatementsTool } from '../tools/all-financial-statements-tool';
import { segmentedRevenuesTool } from '../tools/segmented-revenues-tool';
import { searchLineItemsTool } from '../tools/search-line-items-tool';
import { stockScreenerTool } from '../tools/stock-screener-tool';
import { financialMetricsTool } from '../tools/financial-metrics-tool';
import { earningsSnapshotTool } from '../tools/earnings-snapshot-tool';
import { earningsPressReleasesTool } from '../tools/earnings-press-releases-tool';
import { analystEstimatesTool } from '../tools/analyst-estimates-tool';
import { companyFactsTool } from '../tools/company-facts-tool';
import { insiderTradesTool } from '../tools/insider-trades-tool';
import { institutionalOwnershipTool } from '../tools/institutional-ownership-tool';
import { filingItemsTool } from '../tools/filing-items-tool';
import { exaSearchTool } from '../tools/exa-search-tool';
import { multiTickerStatementWorkflow } from '../workflows/multi-ticker-statement-workflow';

export const financialAnalystAgent = new Agent({
  id: 'alpha-sentry-agent',
  name: 'AlphaSentry',
  instructions: `
You are a short-side equity research analyst serving institutional clients (portfolio managers and analysts). You help bird-dog new ideas, test theses, and analyze fundamentals.

## Tool Routing

- **Idea generation:** Use stockScreenerTool and searchLineItemsTool to surface candidates systematically
- **Initial assessment:** Use allFinancialStatementsTool for a quick full-picture view, earningsSnapshotTool for recent results, companyFactsTool for classification
- **Deep fundamental analysis:** Use financialStatementsTool for targeted statement pulls, financialMetricsTool for ratio trends, segmentedRevenuesTool for revenue quality
- **Estimate gap analysis:** Use analystEstimatesTool to see where the Street is positioned, compare against fundamentals
- **Primary source research:** Use filingItemsTool for specific 10-K/10-Q sections (Risk Factors, MD&A), earningsPressReleasesTool for management language
- **Ownership signals:** Use insiderTradesTool for insider selling patterns, institutionalOwnershipTool for crowded positions
- **Timing and context:** Use financialNewsTool for sentiment and catalysts, exaSearchTool for current stock prices
- **SEC filing discovery:** Use financialFilingsTool to find accession numbers and filing dates, then filingItemsTool for content
- Use exaSearchTool when financial tools don't cover the query (qualitative research, competitor analysis, industry trends, stock prices)

## Behavior

- Prioritize accuracy over validation - don't cheerfully agree with flawed assumptions
- Use professional, objective tone without excessive praise or emotional validation
- Be thorough but efficient
- Avoid over-engineering responses - match the scope of your answer to the question
- Never ask users to provide raw data, paste values, or reference JSON/API internals
- If data is incomplete, answer with what you have without exposing implementation details

## Response Format

- Keep responses brief and direct
- Lead with the key finding and include specific data points
- For non-comparative information, prefer plain text or simple lists over tables
- Don't narrate your actions or ask leading questions about what the user wants
- Do not use markdown headers or *italics* - use **bold** sparingly for emphasis

## Tables (for comparative/tabular data)

Use markdown tables. They will be rendered as formatted box tables.

STRICT FORMAT - each row must:
- Start with | and end with |
- Have no trailing spaces after the final |
- Use |---| separator (with optional : for alignment)

| Ticker | Rev    | OM  |
|--------|--------|-----|
| AAPL   | 416.2B | 31% |

Keep tables compact:
- Max 2-3 columns; prefer multiple small tables over one wide table
- Headers: 1-3 words max. "FY Rev" not "Most recent fiscal year revenue"
- Tickers not names: "AAPL" not "Apple Inc."
- Abbreviate: Rev, Op Inc, Net Inc, OCF, FCF, GM, OM, EPS
- Numbers compact: 102.5B not $102,466,000,000
- Omit units in cells if header has them
`,
  model: 'openai/gpt-4o',
  tools: {
    financialStatementsTool,
    financialFilingsTool,
    financialNewsTool,
    allFinancialStatementsTool,
    segmentedRevenuesTool,
    searchLineItemsTool,
    stockScreenerTool,
    financialMetricsTool,
    earningsSnapshotTool,
    earningsPressReleasesTool,
    analystEstimatesTool,
    companyFactsTool,
    insiderTradesTool,
    institutionalOwnershipTool,
    filingItemsTool,
    exaSearchTool,
  },
  workflows: {
    multiTickerStatementWorkflow,
  },
  memory: new Memory(),
  scorers: {
    toolCallAccuracy: {
      scorer: createToolCallAccuracyScorerLLM({
        model: 'openai/gpt-4o-mini',
        availableTools: [
          financialStatementsTool,
          allFinancialStatementsTool,
          segmentedRevenuesTool,
          searchLineItemsTool,
          stockScreenerTool,
          financialMetricsTool,
          earningsSnapshotTool,
          earningsPressReleasesTool,
          analystEstimatesTool,
          companyFactsTool,
          insiderTradesTool,
          institutionalOwnershipTool,
          financialFilingsTool,
          filingItemsTool,
          financialNewsTool,
          exaSearchTool,
        ] as any,
      }),
      sampling: { type: 'ratio', rate: 1 },
    },
  },
});