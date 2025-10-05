/**
 * 天天基金API数据提供者
 * 使用 tiantian-fund-api npm包
 * 文档: https://github.com/kouchao/TiantianFundApi
 */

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

export class TiantianFundProvider implements IStockDataProvider {
  private api: any = null;

  constructor() {
    // API将在首次使用时异步加载
  }

  /**
   * 动态导入天天基金API
   */
  private async getTiantianApi() {
    if (this.api) {
      return this.api;
    }

    try {
      // 直接导入各个模块
      const stockGet = require('tiantian-fund-api/src/module/stockGet.js');
      const stockKline = require('tiantian-fund-api/src/module/stockKline.js');
      
      this.api = {
        stockGet,
        stockKline
      };
      
      return this.api;
    } catch (error) {
      console.error('Failed to load tiantian-fund-api:', error);
      throw new Error('tiantian-fund-api package not available');
    }
  }

  /**
   * 获取股票市场类型代码
   * 0: 深圳A股, 1: 上海A股, 116: 港股, 105: 美股
   */
  private getMarketType(symbol: string, market: Market): string {
    switch (market) {
      case 'US':
        return '105'; // 美股
      case 'HK':
        return '116'; // 港股
      case 'CN':
        // 根据股票代码判断交易所
        if (symbol.startsWith('6')) {
          return '1'; // 上海证券交易所
        } else if (symbol.startsWith('0') || symbol.startsWith('3')) {
          return '0'; // 深圳证券交易所
        } else {
          return '1'; // 默认上海
        }
      default:
        return '1';
    }
  }

  /**
   * 格式化股票代码用于API调用
   */
  private formatSymbolForApi(symbol: string, market: Market): string {
    switch (market) {
      case 'US':
        return symbol.toUpperCase();
      case 'HK':
        // 港股代码需要去掉前导零但保持5位数
        return symbol.padStart(5, '0');
      case 'CN':
        return symbol;
      default:
        return symbol;
    }
  }

  async getQuote(symbol: string, market: Market): Promise<StockQuote> {
    try {
      const api = await this.getTiantianApi();
      const marketType = this.getMarketType(symbol, market);
      const formattedSymbol = this.formatSymbolForApi(symbol, market);
      
      console.log(`Fetching TiantianFund quote for ${symbol} (${market}), type: ${marketType}, formatted: ${formattedSymbol}`);

      // 使用stockGet API获取股票数据
      const response = await api.stockGet({
        type: marketType,
        code: formattedSymbol
      });

      if (!response || !response.data) {
        throw new Error('No stock data returned from TiantianFund API');
      }

      const data = response.data;
      
      // 解析股票数据 (价格数据通常需要除以100，但美股需要除以1000)
      let price = 0;
      let previousClose = 0;
      let high = 0;
      let low = 0;
      let open = 0;
      
      if (market === 'US') {
        // 美股价格需要除以1000 (或者说是除以100后再除以10)
        price = data.f43 ? data.f43 / 1000 : 0;
        previousClose = data.f60 ? data.f60 / 1000 : 0;
        high = data.f44 ? data.f44 / 1000 : price;
        low = data.f45 ? data.f45 / 1000 : price;
        open = data.f46 ? data.f46 / 1000 : price;
      } else if (market === 'HK') {
        // 港股价格需要除以1000 (类似美股)
        price = data.f43 ? data.f43 / 1000 : 0;
        previousClose = data.f60 ? data.f60 / 1000 : 0;
        high = data.f44 ? data.f44 / 1000 : price;
        low = data.f45 ? data.f45 / 1000 : price;
        open = data.f46 ? data.f46 / 1000 : price;
      } else {
        // A股价格除以100
        price = data.f43 ? data.f43 / 100 : 0;
        previousClose = data.f60 ? data.f60 / 100 : 0;
        high = data.f44 ? data.f44 / 100 : price;
        low = data.f45 ? data.f45 / 100 : price;
        open = data.f46 ? data.f46 / 100 : price;
      }
      
      const volume = data.f47 || 0;
      const change = price - previousClose;
      const changePercent = previousClose > 0 ? (change / previousClose) * 100 : 0;

      const quote: StockQuote = {
        symbol,
        market,
        name: data.f58 || symbol,
        price,
        change,
        changePercent,
        volume,
        marketCap: data.f116 || 0,
        high,
        low,
        open,
        previousClose,
        timestamp: Date.now(),
        currency: this.getCurrency(market),
      };

      console.log(`Successfully fetched TiantianFund quote for ${symbol}:`, {
        price: quote.price,
        change: quote.change,
        name: quote.name
      });

      return quote;
    } catch (error: any) {
      console.error(`Failed to fetch TiantianFund quote for ${symbol}:`, error.message);
      throw new Error(`Failed to fetch quote for ${symbol}: ${error.message}`);
    }
  }

  async getQuotes(symbols: string[], market: Market): Promise<StockQuote[]> {
    // 天天基金API需要单个查询，使用并发处理
    const promises = symbols.map(symbol => 
      this.getQuote(symbol, market).catch(error => {
        console.error(`Failed to fetch quote for ${symbol}:`, error);
        return null;
      })
    );

    const results = await Promise.all(promises);
    return results.filter((quote): quote is StockQuote => quote !== null);
  }

  async getHistoricalData(
    symbol: string,
    market: Market,
    range: TimeRange,
    interval: TimeInterval = '1d'
  ): Promise<OHLCData[]> {
    try {
      const api = await this.getTiantianApi();
      const marketType = this.getMarketType(symbol, market);
      const formattedSymbol = this.formatSymbolForApi(symbol, market);
      const { klt, lmt } = this.convertIntervalAndRange(interval, range);

      console.log(`Fetching TiantianFund historical data for ${symbol}, klt: ${klt}, lmt: ${lmt}`);

      // 使用stockKline API获取K线数据
      const response = await api.stockKline({
        type: marketType,
        code: formattedSymbol,
        klt,
        lmt,
        fqt: 1 // 前复权
      });

      if (!response || !response.data || !response.data.klines) {
        return [];
      }

      // 解析K线数据
      const klines = response.data.klines;
      return klines.map((kline: string) => {
        const parts = kline.split(',');
        const timestamp = new Date(parts[0]).getTime() / 1000; // Unix timestamp in seconds
        
        return {
          time: timestamp,
          open: parseFloat(parts[1]),
          close: parseFloat(parts[2]),
          high: parseFloat(parts[3]),
          low: parseFloat(parts[4]),
          volume: parseInt(parts[5]) || 0,
        };
      });
    } catch (error: any) {
      console.error(`Failed to fetch TiantianFund historical data for ${symbol}:`, error.message);
      return [];
    }
  }

  async search(query: string): Promise<StockSearchResult[]> {
    try {
      console.log(`Searching TiantianFund for: ${query}`);

      // 天天基金API主要用于基金，股票搜索功能有限
      // 这里返回空数组，让其他数据源处理搜索
      return [];
    } catch (error: any) {
      console.error(`Failed to search TiantianFund for "${query}":`, error.message);
      return [];
    }
  }

  async getCompanyInfo(symbol: string, market: Market): Promise<CompanyInfo> {
    try {
      const quote = await this.getQuote(symbol, market);
      
      // 天天基金API的公司信息有限，主要从股票数据中提取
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
      console.error(`Failed to get TiantianFund company info for ${symbol}:`, error.message);
      throw new Error(`Failed to get company info for ${symbol}: ${error.message}`);
    }
  }

  private convertIntervalAndRange(interval: TimeInterval, range: TimeRange): { klt: number; lmt: number } {
    // K线类型: 1-日线, 2-周线, 3-月线, 5-5分钟, 15-15分钟, 30-30分钟, 60-60分钟
    let klt = 1; // 默认日线
    switch (interval) {
      case '1m': klt = 1; break;
      case '5m': klt = 5; break;
      case '15m': klt = 15; break;
      case '1h': klt = 60; break;
      case '1d': klt = 1; break;
      case '1wk': klt = 2; break;
      case '1mo': klt = 3; break;
      default: klt = 1;
    }

    // 数据条数限制
    let lmt = 100;
    switch (range) {
      case '1d': lmt = 1; break;
      case '5d': lmt = 5; break;
      case '1mo': lmt = 30; break;
      case '3mo': lmt = 90; break;
      case '6mo': lmt = 180; break;
      case '1y': lmt = 365; break;
      case '5y': lmt = 1825; break;
      default: lmt = 100;
    }

    return { klt, lmt };
  }

  private getCurrency(market: Market): string {
    switch (market) {
      case 'US': return 'USD';
      case 'HK': return 'HKD';
      case 'CN': return 'CNY';
      default: return 'USD';
    }
  }
}
