/**
 * Stock Data Types
 * Core type definitions for stock market data
 */

export type Market = 'US' | 'HK' | 'CN';

export interface StockQuote {
  symbol: string;
  market: Market;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap?: number;
  high: number;
  low: number;
  open: number;
  previousClose: number;
  timestamp: number;
  currency?: string; // 添加货币字段
}

export interface OHLCData {
  time: number;  // Unix timestamp in seconds for lightweight-charts
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface StockSearchResult {
  symbol: string;
  name: string;
  type: string;  // EQUITY, ETF, MUTUAL_FUND
  exchange: string;
}

export interface StockInfo {
  symbol: string;
  market: Market;
  name: string;
  exchange?: string;
  sector?: string;
  industry?: string;
  description?: string;
  marketCap?: number;
  peRatio?: number;
  dividendYield?: number;
  week52High?: number;
  week52Low?: number;
  updatedAt: Date;
}

// Technical Indicators
export interface TechnicalIndicators {
  ma5?: number;
  ma10?: number;
  ma20?: number;
  ma60?: number;
  rsi?: number;
  macd?: {
    macd: number;
    signal: number;
    histogram: number;
  };
  bollinger?: {
    upper: number;
    middle: number;
    lower: number;
  };
}

export interface StockHistoryParams {
  symbol: string;
  market: Market;
  range: '1d' | '5d' | '1mo' | '3mo' | '6mo' | '1y' | '5y';
  interval?: '1m' | '5m' | '15m' | '1h' | '1d' | '1wk' | '1mo';
}
