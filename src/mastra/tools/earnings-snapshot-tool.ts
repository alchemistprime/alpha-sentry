import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { FINANCIAL_DATASETS_API_BASE } from './financial-datasets-config';

export const earningsSnapshotTool = createTool({
  id: 'earningsSnapshotTool',
  description:
    'Fetch the most recent earnings snapshot with actuals vs estimates and BEAT/MISS/MEET flags. Use to quickly assess earnings quality and whether consensus expectations were met or missed.',
  inputSchema: z.object({
    ticker: z.string().describe('Stock ticker (e.g. AAPL, NVDA)'),
  }),
  outputSchema: z.object({
    data: z.unknown(),
  }),
  execute: async (input) => {
    const key = process.env.FINANCIAL_DATASETS_API_KEY;
    if (!key) throw new Error('FINANCIAL_DATASETS_API_KEY is not set');

    const params = new URLSearchParams({ ticker: input.ticker });
    const res = await fetch(`${FINANCIAL_DATASETS_API_BASE}/earnings?${params}`, {
      headers: { 'X-API-KEY': key },
    });
    if (!res.ok) throw new Error(`Financial Datasets API error: ${res.status}`);
    const json = await res.json();
    return { data: json };
  },
});
