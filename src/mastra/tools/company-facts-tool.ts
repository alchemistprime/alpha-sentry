import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { FINANCIAL_DATASETS_API_BASE } from './financial-datasets-config';

export const companyFactsTool = createTool({
  id: 'companyFactsTool',
  description:
    'Fetch company profile data (name, sector, industry, CIK, exchange, SIC codes). Use for peer group construction, sector classification, and cross-referencing with SEC filings.',
  inputSchema: z.object({
    ticker: z.string().optional().describe('Stock ticker (e.g. AAPL, NVDA)'),
    cik: z.string().optional().describe('CIK number (e.g. 0000320193)'),
  }),
  outputSchema: z.object({
    data: z.unknown(),
  }),
  execute: async (input) => {
    const key = process.env.FINANCIAL_DATASETS_API_KEY;
    if (!key) throw new Error('FINANCIAL_DATASETS_API_KEY is not set');
    if (!input.ticker && !input.cik) throw new Error('Either ticker or cik is required');

    const params = new URLSearchParams();
    if (input.ticker) params.set('ticker', input.ticker);
    if (input.cik) params.set('cik', input.cik);

    const res = await fetch(`${FINANCIAL_DATASETS_API_BASE}/company/facts?${params}`, {
      headers: { 'X-API-KEY': key },
    });
    if (!res.ok) throw new Error(`Financial Datasets API error: ${res.status}`);
    const json = await res.json();
    return { data: json };
  },
});
