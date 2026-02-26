import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { FINANCIAL_DATASETS_API_BASE } from './financial-datasets-config';

export const financialFilingsTool = createTool({
  id: 'financialFilingsTool',
  description:
    'Fetch the list of SEC filings (10-K, 10-Q, 8-K, 20-F, 6-K) for a company. Use to find filing dates, accession numbers, and track unusual filing patterns.',
  inputSchema: z.object({
    ticker: z.string().describe('Stock ticker (e.g. AAPL, NVDA)'),
    filing_type: z
      .enum(['10-K', '10-Q', '8-K', '20-F', '6-K'])
      .optional()
      .describe('Filter by filing type'),
    limit: z.number().min(1).max(50).default(10).describe('Max filings'),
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
    if (input.filing_type) params.set('filing_type', input.filing_type);

    const res = await fetch(`${FINANCIAL_DATASETS_API_BASE}/filings?${params}`, {
      headers: { 'X-API-KEY': key },
    });
    if (!res.ok) throw new Error(`Financial Datasets API error: ${res.status}`);
    const json = await res.json();
    return { data: json };
  },
});
