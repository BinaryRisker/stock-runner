/**
 * Yahoo Finance Data Provider
 * MVP implementation using yahoofinance2 library
 */

import yahooFinance from 'yahoo-finance2';
import { IStockDataProvider } from './index';
import {
  StockQuote,
  OHLCData,
  StockSearchResult,
  CompanyInfo,
  Market,
  TimeRange,
  TimeInterval,
} from './types';

// 配置yahoo-finance2的请求选项
yahooFinance.setGlobalConfig({
  queue: {
    concurrency: 1, // 降低并发请求数
    timeout: 30000,  // 增加超时时间
  },
  validation: {
    logErrors: true,
    logOptionsErrors: false,
  }
});

export class YahooFinanceProvider implements IStockDataProvider {
  /**
   * Format symbol for different markets
   * US: AAPL
   * HK: 0700.HK
   * CN: 600519.SS (Shanghai) or 000001.SZ (Shenzhen)
   */
  private formatSymbol(symbol: string, market: Market): string {
    switch (market) {
      case 'US':
        return symbol.toUpperCase();
      case 'HK':
        return symbol.includes('.') ? symbol : `${symbol}.HK`;
      case 'CN':
        // A-share: 6xxxxx => Shanghai (.SS), others => Shenzhen (.SZ)
        if (symbol.includes('.')) return symbol;
        return symbol.startsWith('6') ? `${symbol}.SS` : `${symbol}.SZ`;
      default:
        return symbol;
    }
  }

  async getQuote(symbol: string, market: Market): Promise<StockQuote> {
    const maxRetries = 3;
    let lastError: any;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const formattedSymbol = this.formatSymbol(symbol, market);
        console.log(`Attempting to fetch quote for ${formattedSymbol} (attempt ${attempt}/${maxRetries})`);
        
        // 添加延迟以避免请求过于频繁
        if (attempt > 1) {
          await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
        }

        const result = await yahooFinance.quote(formattedSymbol);

        console.log(`Successfully fetched quote for ${formattedSymbol}:`, {
          price: result.regularMarketPrice,
          change: result.regularMarketChange,
          name: result.longName || result.shortName
        });

        return {
          symbol: symbol,
          market: market,
          name: result.longName || result.shortName || symbol,
          price: result.regularMarketPrice || 0,
          change: result.regularMarketChange || 0,
          changePercent: result.regularMarketChangePercent || 0,
          volume: result.regularMarketVolume || 0,
          marketCap: result.marketCap || 0,
          high: result.regularMarketDayHigh || 0,
          low: result.regularMarketDayLow || 0,
          open: result.regularMarketOpen || 0,
          previousClose: result.regularMarketPreviousClose || 0,
          timestamp: Date.now(),
        };
      } catch (error: any) {
        lastError = error;
        console.error(`Attempt ${attempt}/${maxRetries} failed for ${symbol}:`, error.message);
        
        // 如果是403错误，等待更长时间再重试
        if (error.message?.includes('403') || error.message?.includes('Forbidden')) {
          console.log(`403 error detected, waiting longer before retry...`);
          if (attempt < maxRetries) {
            await new Promise(resolve => setTimeout(resolve, 5000 * attempt));
          }
        }
      }
    }

    console.error(`All ${maxRetries} attempts failed for ${symbol}:`, lastError);
    throw new Error(`Failed to fetch quote for ${symbol} after ${maxRetries} attempts: ${lastError?.message}`);
  }

  async getQuotes(symbols: string[], market: Market): Promise<StockQuote[]> {
    try {
      // 串行获取以避免触发速率限制
      const results: StockQuote[] = [];
      for (let i = 0; i < symbols.length; i++) {
        const symbol = symbols[i];
        try {
          const quote = await this.getQuote(symbol, market);
          results.push(quote);
          
          // 在请求之间添加延迟
          if (i < symbols.length - 1) {
            await new Promise(resolve => setTimeout(resolve, 2000)); // 2秒延迟
          }
        } catch (error) {
          console.error(`Failed to fetch quote for ${symbol}, skipping:`, error);
          // 继续处理其他股票，而不是中断整个过程
        }
      }
      
      return results;
    } catch (error) {
      console.error('Failed to fetch quotes:', error);
      throw error;
    }
  }

  async getHistoricalData(
    symbol: string,
    market: Market,
    range: TimeRange,
    interval: TimeInterval = '1d'
  ): Promise<OHLCData[]> {
    try {
      const formattedSymbol = this.formatSymbol(symbol, market);
      const period1 = this.calculatePeriod1(range);

      const result = await yahooFinance.chart(formattedSymbol, {
        period1: period1,
        interval: interval,
      });

      if (!result.quotes || result.quotes.length === 0) {
        return [];
      }

      return result.quotes.map(quote => ({
        time: Math.floor(quote.date.getTime() / 1000), // Unix timestamp in seconds
        open: quote.open || 0,
        high: quote.high || 0,
        low: quote.low || 0,
        close: quote.close || 0,
        volume: quote.volume || 0,
      }));
    } catch (error) {
      console.error(`Failed to fetch historical data for ${symbol}:`, error);
      throw new Error(`Failed to fetch historical data for ${symbol}`);
    }
  }

  async search(query: string): Promise<StockSearchResult[]> {
    try {
      console.log(`Searching for: ${query}`);
      
      const results = await yahooFinance.search(query, {
        quotesCount: 10,
        newsCount: 0
      });

      if (!results.quotes || results.quotes.length === 0) {
        console.log(`No search results found for: ${query}`);
        return [];
      }

      console.log(`Found ${results.quotes.length} search results for: ${query}`);

      return results.quotes.slice(0, 10).map((quote: any) => ({
        symbol: quote.symbol,
        name: quote.longname || quote.shortname || quote.symbol,
        type: quote.quoteType || 'EQUITY',
        exchange: quote.exchange || '',
      }));
    } catch (error: any) {
      console.error(`Failed to search for "${query}":`, error.message);
      // 搜索失败时返回空数组而不是抛出错误
      return [];
    }
  }

  async getCompanyInfo(symbol: string, market: Market): Promise<CompanyInfo> {
    try {
      const formattedSymbol = this.formatSymbol(symbol, market);
      const result = await yahooFinance.quoteSummary(formattedSymbol, {
        modules: ['summaryProfile', 'financialData', 'defaultKeyStatistics', 'price'],
      });

      const profile = result.summaryProfile;
      const financial = result.financialData;
      const keyStats = result.defaultKeyStatistics;
      const price = result.price;

      return {
        symbol: symbol,
        name: price?.longName || price?.shortName || symbol,
        description: profile?.longBusinessSummary,
        sector: profile?.sector,
        industry: profile?.industry,
        country: profile?.country,
        website: profile?.website,
        ceo: undefined,
        employees: profile?.fullTimeEmployees,
        marketCap: price?.marketCap,
        peRatio: keyStats?.forwardPE,
        dividendYield: keyStats?.yield,
        beta: keyStats?.beta,
        week52High: undefined,
        week52Low: undefined,
      };
    } catch (error) {
      console.error(`Failed to fetch company info for ${symbol}:`, error);
      throw new Error(`Failed to fetch company info for ${symbol}`);
    }
  }

  /**
   * Calculate period1 date based on range
   */
  private calculatePeriod1(range: TimeRange): Date {
    const now = new Date();
    const msPerDay = 24 * 60 * 60 * 1000;

    switch (range) {
      case '1d':
        return new Date(now.getTime() - 1 * msPerDay);
      case '5d':
        return new Date(now.getTime() - 5 * msPerDay);
      case '1mo':
        return new Date(now.getTime() - 30 * msPerDay);
      case '3mo':
        return new Date(now.getTime() - 90 * msPerDay);
      case '6mo':
        return new Date(now.getTime() - 180 * msPerDay);
      case '1y':
        return new Date(now.getTime() - 365 * msPerDay);
      case '5y':
        return new Date(now.getTime() - 5 * 365 * msPerDay);
      default:
        return new Date(now.getTime() - 30 * msPerDay);
    }
  }
}
