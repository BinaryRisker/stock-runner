/**
 * IEX Cloud 数据提供商
 * 网站: https://iexcloud.io/
 * 免费额度: 每月50万次API调用
 * 需要注册账号获取API密钥
 * 支持美股实时数据
 */

import axios from 'axios';
import { IStockDataProvider, StockQuote, StockSearchResult, Market, TimeRange, TimeInterval, OHLCData, CompanyInfo } from './index';

export class IEXCloudProvider implements IStockDataProvider {
  private apiKey: string;
  private baseUrl = 'https://cloud.iexapis.com/stable';

  constructor(apiKey: string = 'demo') {
    this.apiKey = apiKey;
  }

  async getQuote(symbol: string, market: Market): Promise<StockQuote> {
    // IEX Cloud 主要支持美股
    if (market !== 'US') {
      throw new Error(`IEX Cloud does not support ${market} market`);
    }

    try {
      console.log(`Fetching IEX Cloud quote for ${symbol}`);
      
      const response = await axios.get(`${this.baseUrl}/stock/${symbol}/quote`, {
        params: {
          token: this.apiKey,
        },
        timeout: 10000,
      });

      const data = response.data;
      
      if (!data) {
        throw new Error('No quote data returned from IEX Cloud');
      }

      const quote: StockQuote = {
        symbol: data.symbol,
        name: data.companyName,
        price: data.latestPrice || 0,
        change: data.change || 0,
        changePercent: (data.changePercent || 0) * 100, // IEX返回小数，转换为百分比
        previousClose: data.previousClose || 0,
        open: data.open || data.latestPrice || 0,
        high: data.high || data.latestPrice || 0,
        low: data.low || data.latestPrice || 0,
        volume: data.volume || 0,
        marketCap: data.marketCap || 0,
        market: 'US',
        timestamp: Date.now(),
      };

      console.log(`Successfully fetched IEX Cloud quote for ${symbol}:`, { price: quote.price, change: quote.change, name: quote.name });
      return quote;
    } catch (error: any) {
      console.error(`Failed to fetch IEX Cloud quote for ${symbol}:`, error.message);
      throw new Error(`Failed to fetch quote for ${symbol}: ${error.message}`);
    }
  }

  async getQuotes(symbols: string[], market: Market): Promise<StockQuote[]> {
    const quotes: StockQuote[] = [];
    
    // IEX Cloud支持批量查询，但免费版有限制，这里使用串行查询
    for (const symbol of symbols) {
      try {
        const quote = await this.getQuote(symbol, market);
        quotes.push(quote);
      } catch (error) {
        console.warn(`Failed to get quote for ${symbol}:`, error);
        // 继续处理其他股票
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
      throw new Error(`IEX Cloud does not support ${market} market`);
    }

    try {
      let iexRange = '1m';
      switch (range) {
        case '1d': iexRange = '1d'; break;
        case '5d': iexRange = '5d'; break;
        case '1mo': iexRange = '1m'; break;
        case '3mo': iexRange = '3m'; break;
        case '6mo': iexRange = '6m'; break;
        case '1y': iexRange = '1y'; break;
        case '5y': iexRange = '5y'; break;
        default: iexRange = '1m';
      }

      const response = await axios.get(`${this.baseUrl}/stock/${symbol}/chart/${iexRange}`, {
        params: {
          token: this.apiKey,
        },
        timeout: 15000,
      });

      const data = response.data;
      if (!Array.isArray(data) || data.length === 0) {
        return [];
      }

      return data.map((item: any) => ({
        time: Math.floor(new Date(item.date).getTime() / 1000),
        open: item.open || item.close || 0,
        high: item.high || item.close || 0,
        low: item.low || item.close || 0,
        close: item.close || 0,
        volume: item.volume || 0,
      }));
    } catch (error: any) {
      console.error(`Failed to fetch IEX Cloud historical data for ${symbol}:`, error.message);
      return [];
    }
  }

  async search(query: string): Promise<StockSearchResult[]> {
    try {
      console.log(`Searching IEX Cloud for: ${query}`);
      
      // IEX Cloud 搜索API
      const response = await axios.get(`${this.baseUrl}/search/${encodeURIComponent(query)}`, {
        params: {
          token: this.apiKey,
        },
        timeout: 10000,
      });

      const data = response.data;
      if (!Array.isArray(data)) {
        return [];
      }

      return data.slice(0, 10).map((item: any) => ({
        symbol: item.symbol,
        name: item.securityName,
        type: item.securityType || 'cs',
        exchange: item.exchange || 'NASDAQ',
      }));
    } catch (error: any) {
      console.error(`Failed to search IEX Cloud for "${query}":`, error.message);
      return [];
    }
  }

  async getCompanyInfo(symbol: string, market: Market): Promise<CompanyInfo> {
    if (market !== 'US') {
      throw new Error(`IEX Cloud does not support ${market} market`);
    }

    try {
      const response = await axios.get(`${this.baseUrl}/stock/${symbol}/company`, {
        params: {
          token: this.apiKey,
        },
        timeout: 10000,
      });

      const data = response.data;
      
      return {
        symbol: data.symbol,
        name: data.companyName,
        description: data.description || '',
        sector: data.sector || '',
        industry: data.industry || '',
        employees: data.employees || 0,
        website: data.website || '',
        ceo: data.CEO || '',
        marketCap: 0, // 需要从quote接口获取
      };
    } catch (error: any) {
      throw new Error(`Failed to get company info for ${symbol}: ${error.message}`);
    }
  }
}
