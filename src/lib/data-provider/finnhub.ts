/**
 * Finnhub Data Provider
 * Free tier: 60 calls per minute
 * https://finnhub.io/
 */

import axios from 'axios';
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

export class FinnhubProvider implements IStockDataProvider {
  private apiKey: string;
  private baseUrl = 'https://finnhub.io/api/v1';

  constructor(apiKey: string = 'demo') {
    this.apiKey = apiKey;
  }

  /**
   * Format symbol for different markets
   * US: AAPL
   * HK: 0700.HK
   * CN: Not supported by Finnhub free tier
   */
  private formatSymbol(symbol: string, market: Market): string {
    switch (market) {
      case 'US':
        return symbol.toUpperCase();
      case 'HK':
        return symbol.includes('.') ? symbol : `${symbol}.HK`;
      case 'CN':
        // Finnhub免费版不支持中国股票，返回原始符号
        console.warn(`Finnhub free tier does not support Chinese stocks: ${symbol}`);
        return symbol;
      default:
        return symbol;
    }
  }

  async getQuote(symbol: string, market: Market): Promise<StockQuote> {
    try {
      const formattedSymbol = this.formatSymbol(symbol, market);
      console.log(`Fetching Finnhub quote for ${formattedSymbol}`);

      const response = await axios.get(`${this.baseUrl}/quote`, {
        params: {
          symbol: formattedSymbol,
          token: this.apiKey,
        },
        timeout: 10000,
      });

      const data = response.data;
      
      // 检查API错误
      if (data.error) {
        throw new Error(`Finnhub API Error: ${data.error}`);
      }

      // 检查是否有数据
      if (data.c === 0 && data.h === 0 && data.l === 0 && data.o === 0) {
        throw new Error('No quote data available');
      }

      console.log(`Successfully fetched Finnhub quote for ${formattedSymbol}`);

      return {
        symbol: symbol,
        market: market,
        name: symbol, // Finnhub doesn't provide company name in quote
        price: data.c || 0, // current price
        change: data.d || 0, // change
        changePercent: data.dp || 0, // percent change
        volume: 0, // Not available in basic quote
        marketCap: 0, // Not available in basic quote
        high: data.h || 0, // high price of the day
        low: data.l || 0, // low price of the day
        open: data.o || 0, // open price of the day
        previousClose: data.pc || 0, // previous close price
        timestamp: Date.now(),
      };
    } catch (error: any) {
      console.error(`Failed to fetch Finnhub quote for ${symbol}:`, error.message);
      throw new Error(`Failed to fetch quote for ${symbol}: ${error.message}`);
    }
  }

  async getQuotes(symbols: string[], market: Market): Promise<StockQuote[]> {
    try {
      // Finnhub 免费版允许每分钟60次请求，可以并行处理
      const promises = symbols.map(symbol => 
        this.getQuote(symbol, market).catch(error => {
          console.error(`Failed to fetch quote for ${symbol}, skipping:`, error);
          return null;
        })
      );
      
      const results = await Promise.all(promises);
      return results.filter((result): result is StockQuote => result !== null);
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
      
      // 计算时间范围
      const endTime = Math.floor(Date.now() / 1000);
      const startTime = this.calculateStartTime(range, endTime);
      
      // Finnhub使用不同的分辨率
      const resolution = this.mapIntervalToResolution(interval);

      const response = await axios.get(`${this.baseUrl}/stock/candle`, {
        params: {
          symbol: formattedSymbol,
          resolution: resolution,
          from: startTime,
          to: endTime,
          token: this.apiKey,
        },
        timeout: 10000,
      });

      const data = response.data;
      
      if (data.s === 'no_data') {
        return [];
      }

      if (data.s === 'error') {
        throw new Error('Finnhub API Error: ' + (data.error || 'Unknown error'));
      }

      const ohlcData: OHLCData[] = [];
      
      for (let i = 0; i < data.t.length; i++) {
        ohlcData.push({
          time: data.t[i],
          open: data.o[i] || 0,
          high: data.h[i] || 0,
          low: data.l[i] || 0,
          close: data.c[i] || 0,
          volume: data.v[i] || 0,
        });
      }

      return ohlcData.sort((a, b) => a.time - b.time);
    } catch (error: any) {
      console.error(`Failed to fetch historical data for ${symbol}:`, error.message);
      throw new Error(`Failed to fetch historical data for ${symbol}: ${error.message}`);
    }
  }

  async search(query: string): Promise<StockSearchResult[]> {
    try {
      console.log(`Searching Finnhub for: ${query}`);
      
      const response = await axios.get(`${this.baseUrl}/search`, {
        params: {
          q: query,
          token: this.apiKey,
        },
        timeout: 10000,
      });

      const data = response.data;
      
      if (data.error) {
        throw new Error(`Finnhub API Error: ${data.error}`);
      }

      const results = data.result || [];
      
      return results.slice(0, 10).map((item: any) => ({
        symbol: item.symbol,
        name: item.description,
        type: item.type || 'Common Stock',
        exchange: item.displaySymbol?.split(':')[0] || '',
      }));
    } catch (error: any) {
      console.error(`Failed to search Finnhub for "${query}":`, error.message);
      return [];
    }
  }

  async getCompanyInfo(symbol: string, market: Market): Promise<CompanyInfo> {
    try {
      const formattedSymbol = this.formatSymbol(symbol, market);
      
      const response = await axios.get(`${this.baseUrl}/stock/profile2`, {
        params: {
          symbol: formattedSymbol,
          token: this.apiKey,
        },
        timeout: 10000,
      });

      const data = response.data;
      
      if (data.error) {
        throw new Error(`Finnhub API Error: ${data.error}`);
      }

      return {
        symbol: symbol,
        name: data.name || symbol,
        description: data.description,
        sector: data.finnhubIndustry,
        industry: data.gind,
        country: data.country,
        website: data.weburl,
        ceo: undefined,
        employees: data.employeeTotal || undefined,
        marketCap: data.marketCapitalization ? data.marketCapitalization * 1000000 : undefined,
        peRatio: undefined,
        dividendYield: undefined,
        beta: undefined,
        week52High: undefined,
        week52Low: undefined,
      };
    } catch (error: any) {
      console.error(`Failed to fetch company info for ${symbol}:`, error.message);
      throw new Error(`Failed to fetch company info for ${symbol}: ${error.message}`);
    }
  }

  private calculateStartTime(range: TimeRange, endTime: number): number {
    const secondsInDay = 24 * 60 * 60;
    
    switch (range) {
      case '1d':
        return endTime - 1 * secondsInDay;
      case '5d':
        return endTime - 5 * secondsInDay;
      case '1mo':
        return endTime - 30 * secondsInDay;
      case '3mo':
        return endTime - 90 * secondsInDay;
      case '6mo':
        return endTime - 180 * secondsInDay;
      case '1y':
        return endTime - 365 * secondsInDay;
      case '5y':
        return endTime - 5 * 365 * secondsInDay;
      default:
        return endTime - 30 * secondsInDay;
    }
  }

  private mapIntervalToResolution(interval: TimeInterval): string {
    switch (interval) {
      case '1m':
        return '1';
      case '5m':
        return '5';
      case '15m':
        return '15';
      // Finnhub 不支持 30m，退化为 15 或 60；这里选择最近的 15
      // 如果未来 TimeInterval 包含 '30m'，可在此调整
        return '30';
      case '1h':
        return '60';
      case '1d':
        return 'D';
      case '1wk':
        return 'W';
      case '1mo':
        return 'M';
      default:
        return 'D';
    }
  }
}
