/**
 * Polygon.io 数据提供商
 * 网站: https://polygon.io/
 * 免费额度: 每分钟5次API调用
 * 需要注册账号获取API密钥
 * 支持美股、加密货币、外汇数据
 */

import axios from 'axios';
import { IStockDataProvider, StockQuote, StockSearchResult, Market, TimeRange, TimeInterval, OHLCData, CompanyInfo } from './index';

export class PolygonProvider implements IStockDataProvider {
  private apiKey: string;
  private baseUrl = 'https://api.polygon.io';

  constructor(apiKey: string = 'demo') {
    this.apiKey = apiKey;
  }

  async getQuote(symbol: string, market: Market): Promise<StockQuote> {
    // Polygon 主要支持美股
    if (market !== 'US') {
      throw new Error(`Polygon does not support ${market} market`);
    }

    try {
      console.log(`Fetching Polygon quote for ${symbol}`);
      
      // 获取最新价格
      const response = await axios.get(`${this.baseUrl}/v2/aggs/ticker/${symbol}/prev`, {
        params: {
          adjusted: 'true',
          apikey: this.apiKey,
        },
        timeout: 10000,
      });

      const data = response.data;
      
      if (!data.results || data.results.length === 0) {
        throw new Error('No quote data returned from Polygon');
      }

      const result = data.results[0];
      const change = result.c - result.o; // close - open
      const changePercent = (change / result.o) * 100;

      const quote: StockQuote = {
        symbol: symbol.toUpperCase(),
        name: symbol, // Polygon不直接提供公司名称，需要额外调用
        price: result.c || 0,
        change: change || 0,
        changePercent: changePercent || 0,
        previousClose: result.c || 0,
        open: result.o || 0,
        high: result.h || 0,
        low: result.l || 0,
        volume: result.v || 0,
        marketCap: 0,
        market: 'US',
        timestamp: Date.now(),
      };

      console.log(`Successfully fetched Polygon quote for ${symbol}:`, { price: quote.price, change: quote.change });
      return quote;
    } catch (error: any) {
      console.error(`Failed to fetch Polygon quote for ${symbol}:`, error.message);
      throw new Error(`Failed to fetch quote for ${symbol}: ${error.message}`);
    }
  }

  async getQuotes(symbols: string[], market: Market): Promise<StockQuote[]> {
    const quotes: StockQuote[] = [];
    
    // Polygon免费版限制较严，使用串行查询
    for (const symbol of symbols) {
      try {
        const quote = await this.getQuote(symbol, market);
        quotes.push(quote);
        // 添加延迟以避免超过API限制
        await new Promise(resolve => setTimeout(resolve, 200));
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
      throw new Error(`Polygon does not support ${market} market`);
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

      const from = startDate.toISOString().split('T')[0];
      const to = endDate.toISOString().split('T')[0];

      const response = await axios.get(`${this.baseUrl}/v2/aggs/ticker/${symbol}/range/1/day/${from}/${to}`, {
        params: {
          adjusted: 'true',
          sort: 'asc',
          apikey: this.apiKey,
        },
        timeout: 15000,
      });

      const data = response.data;
      if (!data.results || !Array.isArray(data.results)) {
        return [];
      }

      return data.results.map((item: any) => ({
        time: Math.floor((typeof item.t === 'number' ? item.t : new Date(item.t).getTime()) / 1000),
        open: item.o || 0,
        high: item.h || 0,
        low: item.l || 0,
        close: item.c || 0,
        volume: item.v || 0,
      }));
    } catch (error: any) {
      console.error(`Failed to fetch Polygon historical data for ${symbol}:`, error.message);
      return [];
    }
  }

  async search(query: string): Promise<StockSearchResult[]> {
    try {
      console.log(`Searching Polygon for: ${query}`);
      
      // Polygon的股票代码搜索
      const response = await axios.get(`${this.baseUrl}/v3/reference/tickers`, {
        params: {
          search: query,
          market: 'stocks',
          active: 'true',
          limit: 10,
          apikey: this.apiKey,
        },
        timeout: 10000,
      });

      const data = response.data;
      if (!data.results || !Array.isArray(data.results)) {
        return [];
      }

      return data.results.map((item: any) => ({
        symbol: item.ticker,
        name: item.name,
        type: item.type || 'CS',
        exchange: item.primary_exchange || 'NASDAQ',
      }));
    } catch (error: any) {
      console.error(`Failed to search Polygon for "${query}":`, error.message);
      return [];
    }
  }

  async getCompanyInfo(symbol: string, market: Market): Promise<CompanyInfo> {
    if (market !== 'US') {
      throw new Error(`Polygon does not support ${market} market`);
    }

    try {
      const response = await axios.get(`${this.baseUrl}/v3/reference/tickers/${symbol}`, {
        params: {
          apikey: this.apiKey,
        },
        timeout: 10000,
      });

      const data = response.data.results;
      
      return {
        symbol: data.ticker,
        name: data.name,
        description: data.description || '',
        sector: data.sic_description || '',
        industry: '',
        employees: 0,
        website: data.homepage_url || '',
        ceo: '',
        marketCap: data.market_cap || 0,
      };
    } catch (error: any) {
      throw new Error(`Failed to get company info for ${symbol}: ${error.message}`);
    }
  }
}
