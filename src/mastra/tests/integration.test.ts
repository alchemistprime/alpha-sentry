/**
 * Integration tests for Financial Datasets API tools.
 *
 * These call each tool's execute function directly against the live API
 * with minimal inputs to verify plumbing (correct URL, params, API key, response parsing).
 *
 * Prerequisites:
 *   FINANCIAL_DATASETS_API_KEY must be set in the environment.
 *   e.g.  npx vitest run src/mastra/tests/integration.test.ts
 */

import { describe, it, expect } from 'vitest';

import { financialStatementsTool } from '../tools/financial-statements-tool';
import { allFinancialStatementsTool } from '../tools/all-financial-statements-tool';
import { segmentedRevenuesTool } from '../tools/segmented-revenues-tool';
import { searchLineItemsTool } from '../tools/search-line-items-tool';
import { stockScreenerTool } from '../tools/stock-screener-tool';
import { financialMetricsTool } from '../tools/financial-metrics-tool';
import { earningsSnapshotTool } from '../tools/earnings-snapshot-tool';
import { earningsPressReleasesTool } from '../tools/earnings-press-releases-tool';
import { analystEstimatesTool } from '../tools/analyst-estimates-tool';
import { companyFactsTool } from '../tools/company-facts-tool';
import { insiderTradesTool } from '../tools/insider-trades-tool';
import { institutionalOwnershipTool } from '../tools/institutional-ownership-tool';
import { financialFilingsTool } from '../tools/financial-filings-tool';
import { filingItemsTool } from '../tools/filing-items-tool';
import { financialNewsTool } from '../tools/financial-news-tool';

describe.sequential('Financial Datasets API — Integration Tests', () => {
  it('financialStatementsTool — income statements', async () => {
    const result = await financialStatementsTool.execute({
      ticker: 'AAPL',
      statementType: 'income',
      period: 'annual',
      limit: 1,
    });
    expect(result).toHaveProperty('data');
    expect(result.data).toBeDefined();
  });

  it('allFinancialStatementsTool — all statements', async () => {
    const result = await allFinancialStatementsTool.execute({
      ticker: 'MSFT',
      period: 'annual',
      limit: 1,
    });
    expect(result).toHaveProperty('data');
    expect(result.data).toBeDefined();
  });

  it('segmentedRevenuesTool — segmented revenues', async () => {
    const result = await segmentedRevenuesTool.execute({
      ticker: 'GOOGL',
      period: 'annual',
      limit: 1,
    });
    expect(result).toHaveProperty('data');
    expect(result.data).toBeDefined();
  });

  it('searchLineItemsTool — search line items', async () => {
    const result = await searchLineItemsTool.execute({
      line_items: ['revenue'],
      tickers: ['AAPL', 'MSFT'],
      period: 'ttm',
      limit: 1,
    });
    expect(result).toHaveProperty('data');
    expect(result.data).toBeDefined();
  });

  it('stockScreenerTool — screen by market cap', async () => {
    const result = await stockScreenerTool.execute({
      filters: [{ field: 'market_cap', operator: 'gt', value: 1000000000000 }],
      limit: 1,
    });
    expect(result).toHaveProperty('data');
    expect(result.data).toBeDefined();
  });

  it('financialMetricsTool — financial metrics', async () => {
    const result = await financialMetricsTool.execute({
      ticker: 'NVDA',
      period: 'annual',
      limit: 1,
    });
    expect(result).toHaveProperty('data');
    expect(result.data).toBeDefined();
  });

  it('earningsSnapshotTool — earnings snapshot', async () => {
    const result = await earningsSnapshotTool.execute({
      ticker: 'AAPL',
    });
    expect(result).toHaveProperty('data');
    expect(result.data).toBeDefined();
  });

  it('earningsPressReleasesTool — earnings press releases', async () => {
    // Press releases has limited ticker coverage; NVDA is covered
    const result = await earningsPressReleasesTool.execute({
      ticker: 'NVDA',
    });
    expect(result).toHaveProperty('data');
    expect(result.data).toBeDefined();
  });

  it('analystEstimatesTool — analyst estimates', async () => {
    const result = await analystEstimatesTool.execute({
      ticker: 'MSFT',
      period: 'annual',
    });
    expect(result).toHaveProperty('data');
    expect(result.data).toBeDefined();
  });

  it('companyFactsTool — company facts', async () => {
    const result = await companyFactsTool.execute({
      ticker: 'GOOGL',
    });
    expect(result).toHaveProperty('data');
    expect(result.data).toBeDefined();
  });

  it('insiderTradesTool — insider trades', async () => {
    const result = await insiderTradesTool.execute({
      ticker: 'AAPL',
      limit: 1,
    });
    expect(result).toHaveProperty('data');
    expect(result.data).toBeDefined();
  });

  it('institutionalOwnershipTool — by ticker', async () => {
    const result = await institutionalOwnershipTool.execute({
      ticker: 'NVDA',
      limit: 1,
    });
    expect(result).toHaveProperty('data');
    expect(result.data).toBeDefined();
  });

  it('institutionalOwnershipTool — by investor', async () => {
    const result = await institutionalOwnershipTool.execute({
      investor: 'BERKSHIRE_HATHAWAY_INC',
      limit: 1,
    });
    expect(result).toHaveProperty('data');
    expect(result.data).toBeDefined();
  });

  it('financialFilingsTool — financial filings', async () => {
    const result = await financialFilingsTool.execute({
      ticker: 'MSFT',
      limit: 1,
    });
    expect(result).toHaveProperty('data');
    expect(result.data).toBeDefined();
  });

  it('filingItemsTool — filing items', async () => {
    const result = await filingItemsTool.execute({
      ticker: 'AAPL',
      filing_type: '10-K',
      year: 2024,
      item: 'Item-1A',
    });
    expect(result).toHaveProperty('data');
    expect(result.data).toBeDefined();
  });

  it('financialNewsTool — financial news', async () => {
    const result = await financialNewsTool.execute({
      ticker: 'NVDA',
      limit: 1,
    });
    expect(result).toHaveProperty('data');
    expect(result.data).toBeDefined();
  });
});
