import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { FINANCIAL_DATASETS_API_BASE } from './financial-datasets-config';

export const stockScreenerTool = createTool({
  id: 'stockScreenerTool',
  description:
    'Screen stocks by financial criteria (e.g. declining margins, high leverage, low cash flow). Use for systematic short candidate generation by filtering the universe on fundamental weaknesses.',
  inputSchema: z.object({
    filters: z
      .array(
        z.object({
          field: z.string().describe('Financial metric (e.g. revenue, pe_ratio, total_debt, operating_margin)'),
          operator: z.enum(['gt', 'gte', 'lt', 'lte', 'eq', 'in']).describe('Comparison operator'),
          value: z.union([z.number(), z.string(), z.array(z.number()), z.array(z.string())]).describe('Value to compare against'),
        }),
      )
      .min(1)
      .describe('Filter criteria'),
    limit: z.number().min(1).default(10).describe('Max results'),
  }),
  outputSchema: z.object({
    data: z.unknown(),
  }),
  execute: async (input) => {
    const key = process.env.FINANCIAL_DATASETS_API_KEY;
    if (!key) throw new Error('FINANCIAL_DATASETS_API_KEY is not set');

    const res = await fetch(`${FINANCIAL_DATASETS_API_BASE}/financials/search/screener`, {
      method: 'POST',
      headers: {
        'X-API-KEY': key,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        filters: input.filters,
        limit: input.limit,
      }),
    });
    if (!res.ok) throw new Error(`Financial Datasets API error: ${res.status}`);
    const json = await res.json();
    return { data: json };
  },
});
