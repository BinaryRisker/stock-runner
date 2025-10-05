/**
 * Stock Data Provider Interface
 * Abstraction layer to support switching data sources
 */

import {
  StockQuote,
  OHLCData,
  StockSearchResult,
  CompanyInfo,
  Market,
  TimeRange,
  TimeInterval,
} from './types';

/**
 * Stock Data Provider Interface
 * Supports switching from Yahoo Finance to Finnhub/AllTick
 */
export interface IStockDataProvider {
  /**
   * Get real-time quote for a single stock
   */
  getQuote(symbol: string, market: Market): Promise<StockQuote>;

  /**
   * Get real-time quotes for multiple stocks
   */
  getQuotes(symbols: string[], market: Market): Promise<StockQuote[]>;

  /**
   * Get historical OHLC data
   */
  getHistoricalData(
    symbol: string,
    market: Market,
    range: TimeRange,
    interval?: TimeInterval
  ): Promise<OHLCData[]>;

  /**
   * Search for stocks by query
   */
  search(query: string): Promise<StockSearchResult[]>;

  /**
   * Get company information
   */
  getCompanyInfo(symbol: string, market: Market): Promise<CompanyInfo>;
}

// Export implementations
export { YahooFinanceProvider } from './yahoo';
export { createStockDataProvider } from './factory';
export type * from './types';
