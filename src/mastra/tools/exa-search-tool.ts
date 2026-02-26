import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import Exa from 'exa-js';

const exa = new Exa(
  process.env.EXASEARCH_API_KEY ?? process.env.EXA_API_KEY
);

export const exaSearchTool = createTool({
  id: 'exaSearchTool',
  description:
    'Search the web for articles, news, and content. Use for market news, company updates, and research.',
  inputSchema: z.object({
    query: z.string().min(1).max(200).describe('Search query'),
    numResults: z
      .number()
      .min(1)
      .max(10)
      .default(5)
      .describe('Number of results'),
  }),
  outputSchema: z.array(
    z.object({
      title: z.string().nullable(),
      url: z.string(),
      content: z.string(),
      publishedDate: z.string().optional(),
    })
  ),
  execute: async (inputData) => {
    const { results } = await exa.searchAndContents(inputData.query, {
      numResults: inputData.numResults,
      text: { maxCharacters: 500 },
    });
    return results.map((r) => ({
      title: r.title ?? null,
      url: r.url,
      content: (r.text ?? '').slice(0, 500),
      publishedDate: r.publishedDate,
    }));
  },
});
