/**
 * 网易财经数据提供者
 * 免费API，无需密钥
 * 专门针对中国A股市场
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

export class NetEaseFinanceProvider implements IStockDataProvider {
  private baseUrl = 'https://api.money.126.net/data/feed/';

  /**
   * 格式化股票代码
   * A股: 0600519 (上海), 1000858 (深圳)
   */
  private formatSymbol(symbol: string, market: Market): string {
    if (market !== 'CN') {
      throw new Error('NetEase Finance only supports Chinese stocks');
    }

    // 根据股票代码判断交易所
    if (symbol.startsWith('6')) {
      return `0${symbol}`; // 上海证券交易所
    } else if (symbol.startsWith('0') || symbol.startsWith('3')) {
      return `1${symbol}`; // 深圳证券交易所
    } else {
      return `0${symbol}`; // 默认上海
    }
  }

  /**
   * 解析网易财经返回的数据
   */
  private parseQuoteData(data: any, symbol: string, market: Market): StockQuote | null {
    try {
      const key = this.formatSymbol(symbol, market);
      const stockData = data[key];
      
      if (!stockData) return null;

      const name = stockData.name || '';
      const price = parseFloat(stockData.price) || 0;
      const change = parseFloat(stockData.change) || 0;
      const changePercent = parseFloat(stockData.percent) || 0;
      const high = parseFloat(stockData.high) || 0;
      const low = parseFloat(stockData.low) || 0;
      const open = parseFloat(stockData.open) || 0;
      const previousClose = parseFloat(stockData.yestclose) || 0;
      const volume = parseInt(stockData.volume) || 0;
      const turnover = parseFloat(stockData.turnover) || 0;

      return {
        symbol,
        market,
        name,
        price,
        change,
        changePercent,
        volume,
        marketCap: turnover, // 使用成交额作为市值的近似值
        high,
        low,
        open,
        previousClose,
        timestamp: Date.now(),
      };
    } catch (error) {
      console.error('Error parsing NetEase quote data:', error);
      return null;
    }
  }

  async getQuote(symbol: string, market: Market): Promise<StockQuote> {
    try {
      if (market !== 'CN') {
        throw new Error('NetEase Finance only supports Chinese stocks');
      }

      const formattedSymbol = this.formatSymbol(symbol, market);
      console.log(`Fetching NetEase quote for ${formattedSymbol}`);

      const response = await axios.get(`${this.baseUrl}${formattedSymbol},money.api`, {
        timeout: 10000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'Referer': 'https://money.163.com/',
        },
      });

      // 网易返回的是JSONP格式，需要解析
      let jsonData;
      try {
        const jsonStr = response.data.replace(/^_ntes_quote_callback\(/, '').replace(/\);?$/, '');
        jsonData = JSON.parse(jsonStr);
      } catch (parseError) {
        // 如果不是JSONP格式，直接解析JSON
        jsonData = response.data;
      }

      const quote = this.parseQuoteData(jsonData, symbol, market);
      if (!quote) {
        throw new Error('No quote data returned');
      }

      console.log(`Successfully fetched NetEase quote for ${symbol}:`, {
        price: quote.price,
        change: quote.change,
        name: quote.name
      });

      return quote;
    } catch (error: any) {
      console.error(`Failed to fetch NetEase quote for ${symbol}:`, error.message);
      throw new Error(`Failed to fetch quote for ${symbol}: ${error.message}`);
    }
  }

  async getQuotes(symbols: string[], market: Market): Promise<StockQuote[]> {
    try {
      if (market !== 'CN') {
        throw new Error('NetEase Finance only supports Chinese stocks');
      }

      // 网易API支持批量查询
      const formattedSymbols = symbols.map(s => this.formatSymbol(s, market));
      const url = `${this.baseUrl}${formattedSymbols.join(',')},money.api`;
      
      console.log(`Fetching NetEase quotes for ${symbols.length} symbols`);

      const response = await axios.get(url, {
        timeout: 15000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'Referer': 'https://money.163.com/',
        },
      });

      // 解析JSONP响应
      let jsonData;
      try {
        const jsonStr = response.data.replace(/^_ntes_quote_callback\(/, '').replace(/\);?$/, '');
        jsonData = JSON.parse(jsonStr);
      } catch (parseError) {
        jsonData = response.data;
      }

      const results: StockQuote[] = [];
      
      symbols.forEach((symbol) => {
        const quote = this.parseQuoteData(jsonData, symbol, market);
        if (quote) {
          results.push(quote);
        }
      });

      console.log(`Successfully fetched ${results.length}/${symbols.length} NetEase quotes`);
      return results;
    } catch (error: any) {
      console.error('Failed to fetch NetEase quotes:', error.message);
      throw new Error(`Failed to fetch quotes: ${error.message}`);
    }
  }

  async getHistoricalData(
    symbol: string,
    market: Market,
    range: TimeRange,
    interval: TimeInterval = '1d'
  ): Promise<OHLCData[]> {
    // 网易财经的历史数据API较为复杂，这里返回空数组
    console.log(`Historical data not implemented for NetEase provider: ${symbol}`);
    return [];
  }

  async search(query: string): Promise<StockSearchResult[]> {
    // 网易财经没有直接的搜索API，返回空数组
    console.log(`Search not implemented for NetEase provider: ${query}`);
    return [];
  }

  async getCompanyInfo(symbol: string, market: Market): Promise<CompanyInfo> {
    // 从股票报价中提取基本信息
    try {
      const quote = await this.getQuote(symbol, market);
      return {
        symbol,
        name: quote.name,
        description: '',
        sector: '',
        industry: '',
        employees: 0,
        website: '',
        ceo: '',
        marketCap: quote.marketCap,
      };
    } catch (error: any) {
      throw new Error(`Failed to get company info for ${symbol}: ${error.message}`);
    }
  }
}
