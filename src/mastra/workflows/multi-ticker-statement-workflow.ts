import { createWorkflow, createStep } from '@mastra/core/workflows';
import { z } from 'zod';
import { financialStatementsTool } from '../tools/financial-statements-tool';

const statementTypeSchema = z.enum(['income', 'balance', 'cashflow']).default('income');
const periodSchema = z.enum(['annual', 'quarterly', 'ttm']).default('annual');

const extractTickersStep = createStep({
  id: 'extract-tickers',
  inputSchema: z.object({
    tickers: z.array(z.string()).min(1).max(10).describe('Stock tickers to compare (e.g. AAPL, MSFT, NVDA)'),
    statementType: statementTypeSchema.describe('income | balance | cashflow'),
    period: periodSchema.describe('annual | quarterly | ttm'),
  }),
  outputSchema: z.array(
    z.object({
      ticker: z.string(),
      statementType: z.string(),
      period: z.string(),
    }),
  ),
  execute: async ({ inputData }) =>
    inputData.tickers.map((ticker) => ({
      ticker,
      statementType: inputData.statementType,
      period: inputData.period,
    })),
});

const fetchFinancialsStep = createStep({
  id: 'fetch-financials',
  inputSchema: z.object({
    ticker: z.string(),
    statementType: z.string(),
    period: z.string(),
  }),
  outputSchema: z.object({
    ticker: z.string(),
    data: z.unknown(),
    success: z.boolean(),
    error: z.string().optional(),
  }),
  execute: async ({ inputData }) => {
    try {
      const result = await financialStatementsTool.execute!(
        {
          ticker: inputData.ticker,
          statementType: inputData.statementType as 'income' | 'balance' | 'cashflow',
          period: inputData.period as 'annual' | 'quarterly' | 'ttm',
          limit: 5,
        },
        {} as any,
      );
      if ('validationErrors' in result) {
        return { ticker: inputData.ticker, data: null, success: false, error: `Validation failed for ${inputData.ticker}` };
      }
      return { ticker: inputData.ticker, data: result.data, success: true };
    } catch (err) {
      return { ticker: inputData.ticker, data: null, success: false, error: err instanceof Error ? err.message : String(err) };
    }
  },
});

const financialsArraySchema = z.array(
  z.object({
    ticker: z.string(),
    data: z.unknown(),
    success: z.boolean(),
    error: z.string().optional(),
  }),
);

const analyzeStep = createStep({
  id: 'analyze-comparison',
  inputSchema: financialsArraySchema,
  outputSchema: z.object({
    summary: z.string(),
  }),
  execute: async ({ inputData, mastra }) => {
    const agent = mastra.getAgent('financialAnalystAgent');
    const succeeded = inputData.filter((r) => r.success);
    const failed = inputData.filter((r) => !r.success);

    if (succeeded.length === 0) {
      const errors = failed.map((r) => `${r.ticker}: ${r.error}`).join(', ');
      return { summary: `All ticker fetches failed: ${errors}` };
    }

    const dataSummary = succeeded
      .map(({ ticker, data }) => `\n${ticker}:\n${JSON.stringify(data)}`)
      .join('\n');

    const failedNote = failed.length > 0
      ? `\n\nNote: Data unavailable for ${failed.map((r) => r.ticker).join(', ')}.`
      : '';

    const response = await agent.generate(
      `Compare these tickers based on the financial data below. Provide a concise summary with a compact markdown table.${failedNote}\n\nData:${dataSummary}`,
      {},
    );

    return { summary: response.text ?? '' };
  },
});

export const multiTickerStatementWorkflow = createWorkflow({
  id: 'multi-ticker-statement',
  description:
    'Compare financial data across multiple stock tickers in parallel. Use when the user wants to compare revenue, earnings, or metrics for 2 or more tickers side by side.',
  inputSchema: z.object({
    tickers: z.array(z.string()).min(1).max(10).describe('Stock tickers to compare'),
    statementType: statementTypeSchema.describe('income | balance | cashflow'),
    period: periodSchema.describe('annual | quarterly | ttm'),
  }),
  outputSchema: z.object({
    summary: z.string(),
  }),
})
  .then(extractTickersStep)
  .foreach(fetchFinancialsStep, { concurrency: 4 })
  .then(analyzeStep)
  .commit();
