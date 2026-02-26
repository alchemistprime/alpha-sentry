import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { FINANCIAL_DATASETS_API_BASE } from './financial-datasets-config';

export const institutionalOwnershipTool = createTool({
  id: 'institutionalOwnershipTool',
  description:
    'Fetch institutional holdings by ticker or by investor from 13F filings. Use to assess ownership concentration, track position changes of major funds, and identify crowded institutional positions.',
  inputSchema: z.object({
    ticker: z.string().optional().describe('Stock ticker to find institutional owners (e.g. NVDA)'),
    investor: z.string().optional().describe('Investor name to find their holdings (e.g. BERKSHIRE_HATHAWAY_INC)'),
    limit: z.number().min(1).max(1000).default(100).describe('Max holdings to return'),
    report_period_gte: z.string().optional().describe('Report period start YYYY-MM-DD'),
    report_period_lte: z.string().optional().describe('Report period end YYYY-MM-DD'),
  }),
  outputSchema: z.object({
    data: z.unknown(),
  }),
  execute: async (input) => {
    const key = process.env.FINANCIAL_DATASETS_API_KEY;
    if (!key) throw new Error('FINANCIAL_DATASETS_API_KEY is not set');
    if (!input.ticker && !input.investor) throw new Error('Either ticker or investor is required');

    const params = new URLSearchParams({ limit: String(input.limit) });
    if (input.ticker) params.set('ticker', input.ticker);
    if (input.investor) params.set('investor', input.investor);
    if (input.report_period_gte) params.set('report_period_gte', input.report_period_gte);
    if (input.report_period_lte) params.set('report_period_lte', input.report_period_lte);

    const res = await fetch(`${FINANCIAL_DATASETS_API_BASE}/institutional-ownership?${params}`, {
      headers: { 'X-API-KEY': key },
    });
    if (!res.ok) throw new Error(`Financial Datasets API error: ${res.status}`);
    const json = await res.json();
    return { data: json };
  },
});
