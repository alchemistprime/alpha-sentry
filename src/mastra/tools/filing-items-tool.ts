import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { FINANCIAL_DATASETS_API_BASE } from './financial-datasets-config';

export const filingItemsTool = createTool({
  id: 'filingItemsTool',
  description:
    'Fetch raw text from specific SEC filing sections (Risk Factors, MD&A, Legal Proceedings). Use to find litigation exposure, going concern language, accounting policy changes, and material weakness disclosures.',
  inputSchema: z.object({
    ticker: z.string().describe('Stock ticker (e.g. AAPL, NVDA)'),
    filing_type: z
      .enum(['10-K', '10-Q', '8-K'])
      .describe('Filing type'),
    year: z.number().describe('Filing year (e.g. 2024)'),
    quarter: z.number().optional().describe('Quarter (1-4), required for 10-Q'),
    item: z
      .string()
      .optional()
      .describe('Specific item to fetch (e.g. Item-1A for Risk Factors, Item-7 for MD&A)'),
    accession_number: z.string().optional().describe('Accession number, required for 8-K'),
    include_exhibits: z.boolean().optional().default(false).describe('Include exhibit text (8-K only)'),
  }),
  outputSchema: z.object({
    data: z.unknown(),
  }),
  execute: async (input) => {
    const key = process.env.FINANCIAL_DATASETS_API_KEY;
    if (!key) throw new Error('FINANCIAL_DATASETS_API_KEY is not set');

    const params = new URLSearchParams({
      ticker: input.ticker,
      filing_type: input.filing_type,
      year: String(input.year),
    });
    if (input.quarter) params.set('quarter', String(input.quarter));
    if (input.item) params.set('item', input.item);
    if (input.accession_number) params.set('accession_number', input.accession_number);
    if (input.include_exhibits) params.set('include_exhibits', 'true');

    const res = await fetch(`${FINANCIAL_DATASETS_API_BASE}/filings/items?${params}`, {
      headers: { 'X-API-KEY': key },
    });
    if (!res.ok) throw new Error(`Financial Datasets API error: ${res.status}`);
    const json = await res.json();
    return { data: json };
  },
});
