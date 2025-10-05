/**
 * Twelve Data 数据提供商
 * 网站: https://twelvedata.com/
 * 免费额度: 每天800次API调用
 * 需要注册账号获取API密钥
 * 支持全球股票、外汇、加密货币数据
 */

import axios from 'axios';
import { IStockDataProvider, StockQuote, StockSearchResult, Market, TimeRange, TimeInterval, OHLCData, CompanyInfo } from './index';

export class TwelveDataProvider implements IStockDataProvider {
  private apiKey: string;
  private baseUrl = 'https://api.twelvedata.com';

  constructor(apiKey: string = 'demo') {
    this.apiKey = apiKey;
  }

  private getExchangeCode(market: Market): string {
    switch (market) {
      case 'US': return 'NASDAQ,NYSE';
      case 'HK': return 'HKEX';
      case 'CN': return 'SSE,SZSE';
      default: return 'NASDAQ';
    }
  }

  async getQuote(symbol: string, market: Market): Promise<StockQuote> {
    try {
      console.log(`Fetching Twelve Data quote for ${symbol}`);
      
      const exchange = this.getExchangeCode(market);
      
      const response = await axios.get(`${this.baseUrl}/quote`, {
        params: {
          symbol: symbol,
          exchange: exchange,
          apikey: this.apiKey,
        },
        timeout: 10000,
      });

      const data = response.data;
      
      if (data.status === 'error') {
        throw new Error(data.message || 'API error');
      }

      const price = parseFloat(data.close) || 0;
      const previousClose = parseFloat(data.previous_close) || price;
      const change = price - previousClose;
      const changePercent = previousClose > 0 ? (change / previousClose) * 100 : 0;

      const quote: StockQuote = {
        symbol: data.symbol || symbol,
        name: data.name || symbol,
        price: price,
        change: change,
        changePercent: changePercent,
        previousClose: previousClose,
        open: parseFloat(data.open) || price,
        high: parseFloat(data.high) || price,
        low: parseFloat(data.low) || price,
        volume: parseInt(data.volume) || 0,
        marketCap: 0,
        market: market,
        timestamp: Date.now(),
      };

      console.log(`Successfully fetched Twelve Data quote for ${symbol}:`, { price: quote.price, change: quote.change, name: quote.name });
      return quote;
    } catch (error: any) {
      console.error(`Failed to fetch Twelve Data quote for ${symbol}:`, error.message);
      throw new Error(`Failed to fetch quote for ${symbol}: ${error.message}`);
    }
  }

  async getQuotes(symbols: string[], market: Market): Promise<StockQuote[]> {
    const quotes: StockQuote[] = [];
    
    // Twelve Data支持批量查询，但这里使用串行查询以保持一致性
    for (const symbol of symbols) {
      try {
        const quote = await this.getQuote(symbol, market);
        quotes.push(quote);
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
    try {
      const exchange = this.getExchangeCode(market);
      
      let twelveInterval = '1day';
      switch (interval) {
        case '1m': twelveInterval = '1min'; break;
        case '5m': twelveInterval = '5min'; break;
        case '15m': twelveInterval = '15min'; break;
        case '1h': twelveInterval = '1h'; break;
        case '1d': twelveInterval = '1day'; break;
        case '1wk': twelveInterval = '1week'; break;
        case '1mo': twelveInterval = '1month'; break;
        default: twelveInterval = '1day';
      }

      const response = await axios.get(`${this.baseUrl}/time_series`, {
        params: {
          symbol: symbol,
          exchange: exchange,
          interval: twelveInterval,
          outputsize: 5000,
          apikey: this.apiKey,
        },
        timeout: 15000,
      });

      const data = response.data;
      
      if (data.status === 'error') {
        throw new Error(data.message || 'API error');
      }

      if (!data.values || !Array.isArray(data.values)) {
        return [];
      }

      return data.values.map((item: any) => ({
        time: Math.floor(new Date(item.datetime).getTime() / 1000),
        open: parseFloat(item.open) || 0,
        high: parseFloat(item.high) || 0,
        low: parseFloat(item.low) || 0,
        close: parseFloat(item.close) || 0,
        volume: parseInt(item.volume) || 0,
      })).reverse(); // Twelve Data返回的是倒序，需要反转
    } catch (error: any) {
      console.error(`Failed to fetch Twelve Data historical data for ${symbol}:`, error.message);
      return [];
    }
  }

  async search(query: string): Promise<StockSearchResult[]> {
    try {
      console.log(`Searching Twelve Data for: ${query}`);
      
      const response = await axios.get(`${this.baseUrl}/symbol_search`, {
        params: {
          symbol: query,
          apikey: this.apiKey,
        },
        timeout: 10000,
      });

      const data = response.data;
      
      if (data.status === 'error') {
        throw new Error(data.message || 'API error');
      }

      if (!data.data || !Array.isArray(data.data)) {
        return [];
      }

      return data.data.slice(0, 10).map((item: any) => ({
        symbol: item.symbol,
        name: item.instrument_name,
        type: item.instrument_type || 'Common Stock',
        exchange: item.exchange,
      }));
    } catch (error: any) {
      console.error(`Failed to search Twelve Data for "${query}":`, error.message);
      return [];
    }
  }

  async getCompanyInfo(symbol: string, market: Market): Promise<CompanyInfo> {
    try {
      const exchange = this.getExchangeCode(market);
      
      const response = await axios.get(`${this.baseUrl}/profile`, {
        params: {
          symbol: symbol,
          exchange: exchange,
          apikey: this.apiKey,
        },
        timeout: 10000,
      });

      const data = response.data;
      
      if (data.status === 'error') {
        throw new Error(data.message || 'API error');
      }

      return {
        symbol: data.symbol,
        name: data.name,
        description: data.description || '',
        sector: data.sector || '',
        industry: data.industry || '',
        employees: parseInt(data.employees) || 0,
        website: data.website || '',
        ceo: data.ceo || '',
        marketCap: parseInt(data.market_cap) || 0,
      };
    } catch (error: any) {
      throw new Error(`Failed to get company info for ${symbol}: ${error.message}`);
    }
  }
}
