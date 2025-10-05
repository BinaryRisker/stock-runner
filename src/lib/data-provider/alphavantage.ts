/**
 * Alpha Vantage Data Provider
 * Free tier: 25 requests per day
 * https://www.alphavantage.co/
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

export class AlphaVantageProvider implements IStockDataProvider {
  private apiKey: string;
  private baseUrl = 'https://www.alphavantage.co/query';

  constructor(apiKey: string = 'demo') {
    this.apiKey = apiKey;
  }

  /**
   * Format symbol for different markets
   * US: AAPL
   * HK: 0700.HKG
   * CN: 600519.SHH (Shanghai) or 000001.SHE (Shenzhen)
   */
  private formatSymbol(symbol: string, market: Market): string {
    switch (market) {
      case 'US':
        return symbol.toUpperCase();
      case 'HK':
        return symbol.includes('.') ? symbol : `${symbol}.HKG`;
      case 'CN':
        // A-share: 6xxxxx => Shanghai (.SHH), others => Shenzhen (.SHE)
        if (symbol.includes('.')) return symbol;
        return symbol.startsWith('6') ? `${symbol}.SHH` : `${symbol}.SHE`;
      default:
        return symbol;
    }
  }

  async getQuote(symbol: string, market: Market): Promise<StockQuote> {
    try {
      const formattedSymbol = this.formatSymbol(symbol, market);
      console.log(`Fetching Alpha Vantage quote for ${formattedSymbol}`);

      const response = await axios.get(this.baseUrl, {
        params: {
          function: 'GLOBAL_QUOTE',
          symbol: formattedSymbol,
          apikey: this.apiKey,
        },
        timeout: 10000,
      });

      const data = response.data;
      
      // 检查API错误
      if (data['Error Message']) {
        throw new Error(`Alpha Vantage API Error: ${data['Error Message']}`);
      }

      if (data['Note']) {
        throw new Error(`Alpha Vantage API Limit: ${data['Note']}`);
      }

      const quote = data['Global Quote'];
      if (!quote) {
        throw new Error('No quote data returned');
      }

      console.log(`Successfully fetched Alpha Vantage quote for ${formattedSymbol}`);

      return {
        symbol: symbol,
        market: market,
        name: symbol, // Alpha Vantage doesn't provide company name in quote
        price: parseFloat(quote['05. price']) || 0,
        change: parseFloat(quote['09. change']) || 0,
        changePercent: parseFloat(quote['10. change percent']?.replace('%', '')) || 0,
        volume: parseInt(quote['06. volume']) || 0,
        marketCap: 0, // Not available in basic quote
        high: parseFloat(quote['03. high']) || 0,
        low: parseFloat(quote['04. low']) || 0,
        open: parseFloat(quote['02. open']) || 0,
        previousClose: parseFloat(quote['08. previous close']) || 0,
        timestamp: Date.now(),
      };
    } catch (error: any) {
      console.error(`Failed to fetch Alpha Vantage quote for ${symbol}:`, error.message);
      throw new Error(`Failed to fetch quote for ${symbol}: ${error.message}`);
    }
  }

  async getQuotes(symbols: string[], market: Market): Promise<StockQuote[]> {
    try {
      // Alpha Vantage 免费版有请求限制，需要串行请求并添加延迟
      const results: StockQuote[] = [];
      
      for (let i = 0; i < symbols.length; i++) {
        const symbol = symbols[i];
        try {
          const quote = await this.getQuote(symbol, market);
          results.push(quote);
          
          // 在请求之间添加延迟以避免超出API限制
          if (i < symbols.length - 1) {
            await new Promise(resolve => setTimeout(resolve, 12000)); // 12秒延迟（每分钟5次请求）
          }
        } catch (error) {
          console.error(`Failed to fetch quote for ${symbol}, skipping:`, error);
          // 继续处理其他股票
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
      
      // 根据时间范围选择合适的Alpha Vantage函数
      let func = 'TIME_SERIES_DAILY';
      if (interval === '1m' || interval === '5m') {
        func = 'TIME_SERIES_INTRADAY';
      } else if (interval === '1wk') {
        func = 'TIME_SERIES_WEEKLY';
      } else if (interval === '1mo') {
        func = 'TIME_SERIES_MONTHLY';
      }

      const params: any = {
        function: func,
        symbol: formattedSymbol,
        apikey: this.apiKey,
      };

      if (func === 'TIME_SERIES_INTRADAY') {
        params.interval = interval;
      }

      const response = await axios.get(this.baseUrl, {
        params,
        timeout: 10000,
      });

      const data = response.data;
      
      if (data['Error Message']) {
        throw new Error(`Alpha Vantage API Error: ${data['Error Message']}`);
      }

      if (data['Note']) {
        throw new Error(`Alpha Vantage API Limit: ${data['Note']}`);
      }

      // 获取时间序列数据的键名
      const timeSeriesKey = Object.keys(data).find(key => key.includes('Time Series'));
      if (!timeSeriesKey) {
        throw new Error('No time series data found');
      }

      const timeSeries = data[timeSeriesKey];
      const ohlcData: OHLCData[] = [];

      for (const [date, values] of Object.entries(timeSeries)) {
        ohlcData.push({
          time: Math.floor(new Date(date).getTime() / 1000),
          open: parseFloat((values as any)['1. open']) || 0,
          high: parseFloat((values as any)['2. high']) || 0,
          low: parseFloat((values as any)['3. low']) || 0,
          close: parseFloat((values as any)['4. close']) || 0,
          volume: parseInt((values as any)['5. volume']) || 0,
        });
      }

      // 按时间排序
      return ohlcData.sort((a, b) => a.time - b.time);
    } catch (error: any) {
      console.error(`Failed to fetch historical data for ${symbol}:`, error.message);
      throw new Error(`Failed to fetch historical data for ${symbol}: ${error.message}`);
    }
  }

  async search(query: string): Promise<StockSearchResult[]> {
    try {
      console.log(`Searching Alpha Vantage for: ${query}`);
      
      const response = await axios.get(this.baseUrl, {
        params: {
          function: 'SYMBOL_SEARCH',
          keywords: query,
          apikey: this.apiKey,
        },
        timeout: 10000,
      });

      const data = response.data;
      
      if (data['Error Message']) {
        throw new Error(`Alpha Vantage API Error: ${data['Error Message']}`);
      }

      if (data['Note']) {
        console.log(`Alpha Vantage API Limit: ${data['Note']}`);
        return [];
      }

      const matches = data['bestMatches'] || [];
      
      return matches.slice(0, 10).map((match: any) => ({
        symbol: match['1. symbol'],
        name: match['2. name'],
        type: match['3. type'] || 'Equity',
        exchange: match['4. region'] || '',
      }));
    } catch (error: any) {
      console.error(`Failed to search Alpha Vantage for "${query}":`, error.message);
      return [];
    }
  }

  async getCompanyInfo(symbol: string, market: Market): Promise<CompanyInfo> {
    try {
      const formattedSymbol = this.formatSymbol(symbol, market);
      
      const response = await axios.get(this.baseUrl, {
        params: {
          function: 'OVERVIEW',
          symbol: formattedSymbol,
          apikey: this.apiKey,
        },
        timeout: 10000,
      });

      const data = response.data;
      
      if (data['Error Message']) {
        throw new Error(`Alpha Vantage API Error: ${data['Error Message']}`);
      }

      if (data['Note']) {
        throw new Error(`Alpha Vantage API Limit: ${data['Note']}`);
      }

      return {
        symbol: symbol,
        name: data['Name'] || symbol,
        description: data['Description'],
        sector: data['Sector'],
        industry: data['Industry'],
        country: data['Country'],
        website: undefined,
        ceo: undefined,
        employees: parseInt(data['FullTimeEmployees']) || undefined,
        marketCap: parseInt(data['MarketCapitalization']) || undefined,
        peRatio: parseFloat(data['PERatio']) || undefined,
        dividendYield: parseFloat(data['DividendYield']) || undefined,
        beta: parseFloat(data['Beta']) || undefined,
        week52High: parseFloat(data['52WeekHigh']) || undefined,
        week52Low: parseFloat(data['52WeekLow']) || undefined,
      };
    } catch (error: any) {
      console.error(`Failed to fetch company info for ${symbol}:`, error.message);
      throw new Error(`Failed to fetch company info for ${symbol}: ${error.message}`);
    }
  }
}
