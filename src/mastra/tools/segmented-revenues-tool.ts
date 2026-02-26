import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { FINANCIAL_DATASETS_API_BASE } from './financial-datasets-config';

export const segmentedRevenuesTool = createTool({
  id: 'segmentedRevenuesTool',
  description:
    'Fetch revenue breakdown by product line, business segment, and geography. Use to identify declining core segments masked by aggregate numbers, geographic concentration risk, or low-quality revenue mix.',
  inputSchema: z.object({
    ticker: z.string().describe('Stock ticker (e.g. AAPL, NVDA)'),
    period: z
      .enum(['annual', 'quarterly'])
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
    const res = await fetch(`${FINANCIAL_DATASETS_API_BASE}/financials/segmented-revenues?${params}`, {
      headers: { 'X-API-KEY': key },
    });
    if (!res.ok) throw new Error(`Financial Datasets API error: ${res.status}`);
    const json = await res.json();
    return { data: json };
  },
});
