/**
 * Stock Quote Tool
 * LangChain tool for fetching real-time stock quotes
 */

import { DynamicStructuredTool } from '@langchain/core/tools';
import { z } from 'zod';
import { getStockDataProvider } from '@/lib/data-provider/factory';
import { Market } from '@/types/stock';

/**
 * Tool for getting real-time stock quote
 */
export const StockQuoteTool = new DynamicStructuredTool({
  name: 'get_stock_quote',
  description: 'Get real-time stock quote including price, change, volume, and other metrics',
  schema: z.object({
    symbol: z.string().describe('Stock symbol (e.g., AAPL, 0700, 600519)'),
    market: z.enum(['US', 'HK', 'CN']).describe('Market: US, HK, or CN'),
  }),
  func: async ({ symbol, market }) => {
    try {
      const provider = getStockDataProvider();
      const quote = await provider.getQuote(symbol, market as Market);

      return JSON.stringify({
        symbol: quote.symbol,
        name: quote.name,
        market: quote.market,
        price: quote.price,
        change: quote.change,
        changePercent: quote.changePercent,
        volume: quote.volume,
        high: quote.high,
        low: quote.low,
        open: quote.open,
        previousClose: quote.previousClose,
        marketCap: quote.marketCap,
        timestamp: new Date(quote.timestamp).toISOString(),
      });
    } catch (error: any) {
      return `Error fetching quote: ${error.message}`;
    }
  },
});

/**
 * Tool for searching stocks
 */
export const StockSearchTool = new DynamicStructuredTool({
  name: 'search_stocks',
  description: 'Search for stocks by name or symbol',
  schema: z.object({
    query: z.string().describe('Search query (company name or symbol)'),
  }),
  func: async ({ query }) => {
    try {
      const provider = getStockDataProvider();
      const results = await provider.search(query);

      return JSON.stringify(results.map(r => ({
        symbol: r.symbol,
        name: r.name,
        type: r.type,
        exchange: r.exchange,
      })));
    } catch (error: any) {
      return `Error searching stocks: ${error.message}`;
    }
  },
});

/**
 * Tool for getting historical data
 */
export const StockHistoryTool = new DynamicStructuredTool({
  name: 'get_stock_history',
  description: 'Get historical OHLC price data for technical analysis',
  schema: z.object({
    symbol: z.string().describe('Stock symbol'),
    market: z.enum(['US', 'HK', 'CN']).describe('Market'),
    range: z.enum(['1d', '5d', '1mo', '3mo', '6mo', '1y', '5y']).describe('Time range'),
    interval: z.enum(['1m', '5m', '15m', '1h', '1d', '1wk', '1mo']).optional().describe('Data interval'),
  }),
  func: async ({ symbol, market, range, interval }) => {
    try {
      const provider = getStockDataProvider();
      const data = await provider.getHistoricalData(
        symbol,
        market as Market,
        range,
        interval as any
      );

      return JSON.stringify({
        symbol,
        market,
        range,
        interval: interval || '1d',
        dataPoints: data.length,
        data: data.slice(-10), // Return last 10 points to avoid token limit
      });
    } catch (error: any) {
      return `Error fetching historical data: ${error.message}`;
    }
  },
});

/**
 * All stock quote tools
 */
export const STOCK_TOOLS = [
  StockQuoteTool,
  StockSearchTool,
  StockHistoryTool,
];
