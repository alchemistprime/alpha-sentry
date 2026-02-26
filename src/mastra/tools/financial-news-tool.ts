import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { FINANCIAL_DATASETS_API_BASE } from './financial-datasets-config';

export const financialNewsTool = createTool({
  id: 'financialNewsTool',
  description:
    'Fetch recent company news from major publishers. Use for real-time sentiment monitoring and tracking catalysts like regulatory actions, management changes, or competitive threats.',
  inputSchema: z.object({
    ticker: z.string().describe('Stock ticker (e.g. AAPL, NVDA)'),
    limit: z.number().min(1).max(100).default(10).describe('Max articles'),
    start_date: z.string().optional().describe('Start date YYYY-MM-DD'),
    end_date: z.string().optional().describe('End date YYYY-MM-DD'),
  }),
  outputSchema: z.object({
    data: z.unknown(),
  }),
  execute: async (input) => {
    const key = process.env.FINANCIAL_DATASETS_API_KEY;
    if (!key) throw new Error('FINANCIAL_DATASETS_API_KEY is not set');

    const params = new URLSearchParams({
      ticker: input.ticker,
      limit: String(input.limit),
    });
    if (input.start_date) params.set('start_date', input.start_date);
    if (input.end_date) params.set('end_date', input.end_date);

    const res = await fetch(`${FINANCIAL_DATASETS_API_BASE}/news/?${params}`, {
      headers: { 'X-API-KEY': key },
    });
    if (!res.ok) throw new Error(`Financial Datasets API error: ${res.status}`);
    const json = await res.json();
    return { data: json };
  },
});
