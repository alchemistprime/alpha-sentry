import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { FINANCIAL_DATASETS_API_BASE } from './financial-datasets-config';

export const searchLineItemsTool = createTool({
  id: 'searchLineItemsTool',
  description:
    'Search specific financial metrics across multiple tickers at once. Use for cross-sector peer comparisons to find outliers in metrics like receivables growth, inventory buildup, or debt levels.',
  inputSchema: z.object({
    line_items: z
      .array(z.string())
      .min(1)
      .describe('Financial metrics to search (e.g. revenue, net_income, total_debt, free_cash_flow)'),
    tickers: z
      .array(z.string())
      .min(1)
      .describe('Tickers to search across (e.g. ["AAPL", "NVDA"])'),
    period: z
      .enum(['annual', 'quarterly', 'ttm'])
      .default('ttm')
      .describe('Period'),
    limit: z.number().min(1).default(1).describe('Max results per ticker'),
  }),
  outputSchema: z.object({
    data: z.unknown(),
  }),
  execute: async (input) => {
    const key = process.env.FINANCIAL_DATASETS_API_KEY;
    if (!key) throw new Error('FINANCIAL_DATASETS_API_KEY is not set');

    const res = await fetch(`${FINANCIAL_DATASETS_API_BASE}/financials/search/line-items`, {
      method: 'POST',
      headers: {
        'X-API-KEY': key,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        line_items: input.line_items,
        tickers: input.tickers,
        period: input.period,
        limit: input.limit,
      }),
    });
    if (!res.ok) throw new Error(`Financial Datasets API error: ${res.status}`);
    const json = await res.json();
    return { data: json };
  },
});
