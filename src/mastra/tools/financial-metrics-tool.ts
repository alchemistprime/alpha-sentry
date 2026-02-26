import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { FINANCIAL_DATASETS_API_BASE } from './financial-datasets-config';

export const financialMetricsTool = createTool({
  id: 'financialMetricsTool',
  description:
    'Fetch historical financial ratios including valuation (P/E, EV/EBITDA), profitability (margins, ROE, ROIC), leverage (D/E), and growth rates. Use for trend analysis and identifying deteriorating fundamentals.',
  inputSchema: z.object({
    ticker: z.string().describe('Stock ticker (e.g. AAPL, NVDA)'),
    period: z
      .enum(['annual', 'quarterly', 'ttm'])
      .default('annual')
      .describe('Period'),
    limit: z.number().min(1).max(30).default(4).describe('Max periods to return'),
  }),
  outputSchema: z.object({
    data: z.unknown(),
  }),
  execute: async (input) => {
    const key = process.env.FINANCIAL_DATASETS_API_KEY;
    if (!key) throw new Error('FINANCIAL_DATASETS_API_KEY is not set');

    const params = new URLSearchParams({
      ticker: input.ticker,
      period: input.period,
      limit: String(input.limit),
    });
    const res = await fetch(`${FINANCIAL_DATASETS_API_BASE}/financial-metrics?${params}`, {
      headers: { 'X-API-KEY': key },
    });
    if (!res.ok) throw new Error(`Financial Datasets API error: ${res.status}`);
    const json = await res.json();
    return { data: json };
  },
});
