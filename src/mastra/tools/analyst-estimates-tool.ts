import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { FINANCIAL_DATASETS_API_BASE } from './financial-datasets-config';

export const analystEstimatesTool = createTool({
  id: 'analystEstimatesTool',
  description:
    'Fetch consensus EPS and revenue estimates. Use to identify gaps between Street expectations and fundamental reality — the wider the gap, the larger the short opportunity.',
  inputSchema: z.object({
    ticker: z.string().describe('Stock ticker (e.g. AAPL, NVDA)'),
    period: z
      .enum(['annual', 'quarterly'])
      .default('annual')
      .describe('Period'),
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
    });
    const res = await fetch(`${FINANCIAL_DATASETS_API_BASE}/analyst-estimates?${params}`, {
      headers: { 'X-API-KEY': key },
    });
    if (!res.ok) throw new Error(`Financial Datasets API error: ${res.status}`);
    const json = await res.json();
    return { data: json };
  },
});
