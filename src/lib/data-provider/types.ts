/**
 * Stock Data Provider Types
 * Type definitions for stock data operations
 */

import { StockQuote, OHLCData, StockSearchResult, Market } from '@/types/stock';

export type TimeRange = '1d' | '5d' | '1mo' | '3mo' | '6mo' | '1y' | '5y';
export type TimeInterval = '1m' | '5m' | '15m' | '1h' | '1d' | '1wk' | '1mo';

export interface HistoricalDataParams {
  symbol: string;
  market: Market;
  range: TimeRange;
  interval?: TimeInterval;
}

export interface CompanyInfo {
  symbol: string;
  name: string;
  description?: string;
  sector?: string;
  industry?: string;
  country?: string;
  website?: string;
  ceo?: string;
  employees?: number;
  marketCap?: number;
  peRatio?: number;
  dividendYield?: number;
  beta?: number;
  week52High?: number;
  week52Low?: number;
}

export type { StockQuote, OHLCData, StockSearchResult, Market };
