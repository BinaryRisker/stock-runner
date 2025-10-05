/**
 * Quandl (现在的 Nasdaq Data Link) 数据提供商
 * 网站: https://data.nasdaq.com/
 * 免费额度: 每天50次API调用
 * 需要注册账号获取API密钥
 * 提供高质量的金融和经济数据
 */

import axios from 'axios';
import { IStockDataProvider, StockQuote, StockSearchResult, Market, TimeRange, TimeInterval, OHLCData, CompanyInfo } from './index';

export class QuandlProvider implements IStockDataProvider {
  private apiKey: string;
  private baseUrl = 'https://data.nasdaq.com/api/v3';

  constructor(apiKey: string = 'demo') {
    this.apiKey = apiKey;
  }

  async getQuote(symbol: string, market: Market): Promise<StockQuote> {
    // Quandl主要提供历史数据，实时报价支持有限
    if (market !== 'US') {
      throw new Error(`Quandl does not support ${market} market for real-time quotes`);
    }

    try {
      console.log(`Fetching Quandl quote for ${symbol}`);
      
      // 使用EOD (End of Day) 数据作为报价
      const response = await axios.get(`${this.baseUrl}/datasets/WIKI/${symbol}.json`, {
        params: {
          rows: 1,
          api_key: this.apiKey,
        },
        timeout: 10000,
      });

      const data = response.data.dataset;
      
      if (!data || !data.data || data.data.length === 0) {
        throw new Error('No quote data returned from Quandl');
      }

      const latestData = data.data[0];
      const [date, open, high, low, close, volume] = latestData;

      const quote: StockQuote = {
        symbol: symbol.toUpperCase(),
        name: data.name || symbol,
        price: close || 0,
        change: 0, // Quandl不直接提供变化值
        changePercent: 0,
        previousClose: close || 0,
        open: open || 0,
        high: high || 0,
        low: low || 0,
        volume: volume || 0,
        marketCap: 0,
        market: 'US',
        timestamp: Date.now(),
      };

      console.log(`Successfully fetched Quandl quote for ${symbol}:`, { price: quote.price, name: quote.name });
      return quote;
    } catch (error: any) {
      console.error(`Failed to fetch Quandl quote for ${symbol}:`, error.message);
      throw new Error(`Failed to fetch quote for ${symbol}: ${error.message}`);
    }
  }

  async getQuotes(symbols: string[], market: Market): Promise<StockQuote[]> {
    const quotes: StockQuote[] = [];
    
    // Quandl API调用限制严格，使用串行查询并添加延迟
    for (const symbol of symbols) {
      try {
        const quote = await this.getQuote(symbol, market);
        quotes.push(quote);
        // 添加延迟以避免超过每日限制
        await new Promise(resolve => setTimeout(resolve, 1000));
      } catch (error) {
        console.warn(`Failed to get quote for ${symbol}:`, error);
      }
    }
    
    return quotes;
  }

  async getHistoricalData(
    symbol: string,
    market: Market,
    range: TimeRange,
    interval: TimeInterval = '1d'
  ): Promise<OHLCData[]> {
    if (market !== 'US') {
      throw new Error(`Quandl does not support ${market} market`);
    }

    try {
      const endDate = new Date();
      const startDate = new Date();
      
      // 计算开始日期
      switch (range) {
        case '1d': startDate.setDate(endDate.getDate() - 1); break;
        case '5d': startDate.setDate(endDate.getDate() - 5); break;
        case '1mo': startDate.setMonth(endDate.getMonth() - 1); break;
        case '3mo': startDate.setMonth(endDate.getMonth() - 3); break;
        case '6mo': startDate.setMonth(endDate.getMonth() - 6); break;
        case '1y': startDate.setFullYear(endDate.getFullYear() - 1); break;
        case '5y': startDate.setFullYear(endDate.getFullYear() - 5); break;
        default: startDate.setMonth(endDate.getMonth() - 1);
      }

      const response = await axios.get(`${this.baseUrl}/datasets/WIKI/${symbol}.json`, {
        params: {
          start_date: startDate.toISOString().split('T')[0],
          end_date: endDate.toISOString().split('T')[0],
          api_key: this.apiKey,
        },
        timeout: 15000,
      });

      const data = response.data.dataset;
      if (!data || !data.data || !Array.isArray(data.data)) {
        return [];
      }

      return data.data.map((item: any[]) => ({
        time: Math.floor(new Date(item[0]).getTime() / 1000),
        open: item[1] || 0,
        high: item[2] || 0,
        low: item[3] || 0,
        close: item[4] || 0,
        volume: item[5] || 0,
      })).reverse(); // Quandl返回的是倒序
    } catch (error: any) {
      console.error(`Failed to fetch Quandl historical data for ${symbol}:`, error.message);
      return [];
    }
  }

  async search(query: string): Promise<StockSearchResult[]> {
    try {
      console.log(`Searching Quandl for: ${query}`);
      
      // Quandl的搜索功能
      const response = await axios.get(`${this.baseUrl}/datasets.json`, {
        params: {
          query: query,
          database_code: 'WIKI',
          per_page: 10,
          api_key: this.apiKey,
        },
        timeout: 10000,
      });

      const data = response.data;
      if (!data.datasets || !Array.isArray(data.datasets)) {
        return [];
      }

      return data.datasets.map((item: any) => {
        const symbol = item.dataset_code;
        return {
          symbol: symbol,
          name: item.name,
          type: 'Common Stock',
          exchange: 'NASDAQ',
        };
      });
    } catch (error: any) {
      console.error(`Failed to search Quandl for "${query}":`, error.message);
      return [];
    }
  }

  async getCompanyInfo(symbol: string, market: Market): Promise<CompanyInfo> {
    if (market !== 'US') {
      throw new Error(`Quandl does not support ${market} market`);
    }

    try {
      const response = await axios.get(`${this.baseUrl}/datasets/WIKI/${symbol}.json`, {
        params: {
          rows: 1,
          api_key: this.apiKey,
        },
        timeout: 10000,
      });

      const data = response.data.dataset;
      
      return {
        symbol: symbol,
        name: data.name || symbol,
        description: data.description || '',
        sector: '',
        industry: '',
        employees: 0,
        website: '',
        ceo: '',
        marketCap: 0,
      };
    } catch (error: any) {
      throw new Error(`Failed to get company info for ${symbol}: ${error.message}`);
    }
  }
}
