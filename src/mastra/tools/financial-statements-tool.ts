import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { FINANCIAL_DATASETS_API_BASE } from './financial-datasets-config';

export const financialStatementsTool = createTool({
  id: 'financialStatementsTool',
  description:
    'Fetch income statements, balance sheets, or cash flow statements for a ticker. Use for revenue trends, margin analysis, balance sheet health, earnings quality, and cash flow divergence from reported income.',
  inputSchema: z.object({
    ticker: z.string().describe('Stock ticker (e.g. AAPL, NVDA)'),
    statementType: z
      .enum(['income', 'balance', 'cashflow'])
      .default('income')
      .describe('income | balance | cashflow'),
    period: z
      .enum(['annual', 'quarterly', 'ttm'])
      .default('annual')
      .describe('Period'),
    limit: z.number().min(1).max(30).default(10).describe('Max statements'),
  }),
  outputSchema: z.object({
    data: z.unknown(),
  }),
  execute: async (input) => {
    const key = process.env.FINANCIAL_DATASETS_API_KEY;
    if (!key) throw new Error('FINANCIAL_DATASETS_API_KEY is not set');

    const paths: Record<string, string> = {
      income: 'financials/income-statements',
      balance: 'financials/balance-sheets',
      cashflow: 'financials/cash-flow-statements',
    };
    const params = new URLSearchParams({
      ticker: input.ticker,
      period: input.period,
      limit: String(input.limit),
    });
    const res = await fetch(`${FINANCIAL_DATASETS_API_BASE}/${paths[input.statementType]}?${params}`, {
      headers: { 'X-API-KEY': key },
    });
    if (!res.ok) throw new Error(`Financial Datasets API error: ${res.status}`);
    const json = await res.json();
    return { data: json };
  },
});
