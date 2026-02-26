import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { FINANCIAL_DATASETS_API_BASE } from './financial-datasets-config';

export const insiderTradesTool = createTool({
  id: 'insiderTradesTool',
  description:
    'Fetch insider buy/sell transactions. Use to detect insider selling patterns — simultaneous C-suite selling is one of the strongest short signals in equity research.',
  inputSchema: z.object({
    ticker: z.string().describe('Stock ticker (e.g. AAPL, NVDA)'),
    limit: z.number().min(1).max(1000).default(100).describe('Max transactions to return'),
    filing_date_gte: z.string().optional().describe('Filing date start YYYY-MM-DD'),
    filing_date_lte: z.string().optional().describe('Filing date end YYYY-MM-DD'),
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
    if (input.filing_date_gte) params.set('filing_date_gte', input.filing_date_gte);
    if (input.filing_date_lte) params.set('filing_date_lte', input.filing_date_lte);

    const res = await fetch(`${FINANCIAL_DATASETS_API_BASE}/insider-trades?${params}`, {
      headers: { 'X-API-KEY': key },
    });
    if (!res.ok) throw new Error(`Financial Datasets API error: ${res.status}`);
    const json = await res.json();
    return { data: json };
  },
});
