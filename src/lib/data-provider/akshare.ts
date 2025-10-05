/**
 * AkShare Data Provider
 * 基于AkShare Python库的数据接口封装
 * AkShare官网: https://akshare.akfamily.xyz/
 * 
 * 注意：这个实现需要后端Python服务支持，或者使用AkShare的API版本
 */

import { IStockDataProvider } from './index';
import { StockQuote, OHLCData, StockSearchResult, Market, TimeRange, TimeInterval, CompanyInfo } from './types';

export class AkShareProvider implements IStockDataProvider {
  private baseUrl: string;
  private apiKey?: string;

  constructor(baseUrl?: string, apiKey?: string) {
    // 如果没有提供baseUrl或baseUrl无效，则抛出错误以便fallback到其他数据源
    if (!baseUrl || baseUrl.startsWith('/api/akshare')) {
      throw new Error('AkShare需要有效的baseUrl配置，当前使用fallback数据源');
    }
    this.baseUrl = baseUrl;
    this.apiKey = apiKey;
  }

  async getQuote(symbol: string, market: Market): Promise<StockQuote> {
    try {
      const endpoint = this.getQuoteEndpoint(market);
      const params = new URLSearchParams({
        symbol: this.convertSymbol(symbol, market),
        market: market
      });

      if (this.apiKey) {
        params.append('api_key', this.apiKey);
      }

      const response = await fetch(`${this.baseUrl}/${endpoint}?${params}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      if (!response.ok) {
        throw new Error(`AkShare API请求失败: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      
      if (!data || data.error) {
        throw new Error(data?.error || `No data found for ${symbol}`);
      }

      return this.parseQuoteData(data, symbol, market);
    } catch (error) {
      console.error(`AkShare获取${symbol}行情失败:`, error);
      throw new Error(`Failed to fetch quote for ${symbol}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getQuotes(symbols: string[], market: Market): Promise<StockQuote[]> {
    try {
      const promises = symbols.map(symbol => this.getQuote(symbol, market));
      const results = await Promise.allSettled(promises);
      
      return results
        .filter((result): result is PromiseFulfilledResult<StockQuote> => result.status === 'fulfilled')
        .map(result => result.value);
    } catch (error) {
      console.error('AkShare批量获取行情失败:', error);
      return [];
    }
  }

  async getHistoricalData(
    symbol: string,
    market: Market,
    range: TimeRange,
    interval?: TimeInterval
  ): Promise<OHLCData[]> {
    try {
      const endpoint = this.getHistoricalEndpoint(market);
      const requestParams = new URLSearchParams({
        symbol: this.convertSymbol(symbol, market),
        market: market,
        period: this.convertRange(range),
        adjust: 'qfq' // 前复权
      });

      if (this.apiKey) {
        requestParams.append('api_key', this.apiKey);
      }

      const response = await fetch(`${this.baseUrl}/${endpoint}?${requestParams}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      if (!response.ok) {
        throw new Error(`AkShare历史数据请求失败: ${response.status}`);
      }

      const data = await response.json();
      
      if (!data || !Array.isArray(data)) {
        return [];
      }

      return data.map(item => ({
        time: Math.floor(new Date(item.date || item.日期).getTime() / 1000), // Convert to seconds for lightweight-charts
        open: parseFloat(item.open || item.开盘) || 0,
        high: parseFloat(item.high || item.最高) || 0,
        low: parseFloat(item.low || item.最低) || 0,
        close: parseFloat(item.close || item.收盘) || 0,
        volume: parseInt(item.volume || item.成交量) || 0
      }));
    } catch (error) {
      console.error(`AkShare获取${symbol}历史数据失败:`, error);
      return [];
    }
  }

  async search(query: string): Promise<StockSearchResult[]> {
    try {
      const params = new URLSearchParams({
        query: query,
        limit: '20'
      });

      if (this.apiKey) {
        params.append('api_key', this.apiKey);
      }

      const response = await fetch(`${this.baseUrl}/search?${params}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      if (!response.ok) {
        throw new Error(`AkShare搜索请求失败: ${response.status}`);
      }

      const data = await response.json();
      
      if (!data || !Array.isArray(data)) {
        return [];
      }

      return data.map(item => ({
        symbol: item.code || item.代码,
        name: item.name || item.名称,
        exchange: this.getExchangeName(item.market || this.inferMarket(item.code || item.代码)),
        market: item.market || this.inferMarket(item.code || item.代码),
        type: 'stock' as const
      }));
    } catch (error) {
      console.error('AkShare搜索股票失败:', error);
      return [];
    }
  }

  async getCompanyInfo(symbol: string, market: Market): Promise<CompanyInfo> {
    try {
      const params = new URLSearchParams({
        symbol: this.convertSymbol(symbol, market),
        market: market
      });

      if (this.apiKey) {
        params.append('api_key', this.apiKey);
      }

      const response = await fetch(`${this.baseUrl}/company_info?${params}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      if (!response.ok) {
        // Return a basic company info if request fails
        return {
          symbol,
          name: symbol,
          description: '',
          sector: '',
          industry: '',
          country: this.getCountry(market),
          website: '',
          ceo: '',
          employees: undefined,
          marketCap: undefined
        };
      }

      const data = await response.json();
      
      if (!data || data.error) {
        // Return a basic company info if no data is available
        return {
          symbol,
          name: symbol,
          description: '',
          sector: '',
          industry: '',
          country: this.getCountry(market),
          website: '',
          ceo: '',
          employees: undefined,
          marketCap: undefined
        };
      }

      return {
        symbol,
        name: data.name || data.公司名称,
        description: data.description || data.主营业务,
        sector: data.sector || data.所属行业,
        industry: data.industry || data.细分行业,
        country: this.getCountry(market),
        website: data.website || data.公司网址,
        ceo: data.ceo || data.法人代表,
        employees: data.employees ? parseInt(data.employees) : undefined,
        marketCap: data.market_cap ? parseFloat(data.market_cap) : undefined
      };
    } catch (error) {
      console.error(`AkShare获取${symbol}公司信息失败:`, error);
      // Return a basic company info on error
      return {
        symbol,
        name: symbol,
        description: '',
        sector: '',
        industry: '',
        country: this.getCountry(market),
        website: '',
        ceo: '',
        employees: undefined,
        marketCap: undefined
      };
    }
  }

  private getQuoteEndpoint(market: Market): string {
    switch (market) {
      case 'CN': return 'stock_zh_a_spot_em'; // A股实时行情
      case 'HK': return 'stock_hk_spot_em';   // 港股实时行情
      case 'US': return 'stock_us_spot_em';   // 美股实时行情
      default: return 'stock_zh_a_spot_em';
    }
  }

  private getHistoricalEndpoint(market: Market): string {
    switch (market) {
      case 'CN': return 'stock_zh_a_hist';    // A股历史数据
      case 'HK': return 'stock_hk_hist';      // 港股历史数据
      case 'US': return 'stock_us_hist';      // 美股历史数据
      default: return 'stock_zh_a_hist';
    }
  }

  private convertSymbol(symbol: string, market: Market): string {
    switch (market) {
      case 'CN':
        // A股代码处理
        return symbol.padStart(6, '0');
      case 'HK':
        // 港股代码处理，确保5位数字
        return symbol.padStart(5, '0');
      case 'US':
        // 美股代码直接使用
        return symbol.toUpperCase();
      default:
        return symbol;
    }
  }

  private convertRange(range: string): string {
    // AkShare的周期参数转换
    switch (range) {
      case '1d': return 'daily';
      case '5d': return 'daily';
      case '1mo': return 'daily';
      case '3mo': return 'daily';
      case '6mo': return 'daily';
      case '1y': return 'daily';
      case '5y': return 'daily';
      default: return 'daily';
    }
  }

  private parseQuoteData(data: any, symbol: string, market: Market): StockQuote {
    // 根据不同市场解析数据格式
    let price, change, changePercent, volume, high, low, open, previousClose;

    if (market === 'CN') {
      // A股数据格式
      price = parseFloat(data.最新价 || data.current_price) || 0;
      change = parseFloat(data.涨跌额 || data.change) || 0;
      changePercent = parseFloat(data.涨跌幅 || data.change_percent) || 0;
      volume = parseInt(data.成交量 || data.volume) || 0;
      high = parseFloat(data.最高 || data.high) || price;
      low = parseFloat(data.最低 || data.low) || price;
      open = parseFloat(data.今开 || data.open) || price;
      previousClose = parseFloat(data.昨收 || data.pre_close) || price;
    } else if (market === 'HK') {
      // 港股数据格式
      price = parseFloat(data.现价 || data.current_price) || 0;
      change = parseFloat(data.涨跌额 || data.change) || 0;
      changePercent = parseFloat(data.涨跌幅 || data.change_percent) || 0;
      volume = parseInt(data.成交量 || data.volume) || 0;
      high = parseFloat(data.最高 || data.high) || price;
      low = parseFloat(data.最低 || data.low) || price;
      open = parseFloat(data.今开 || data.open) || price;
      previousClose = parseFloat(data.昨收 || data.pre_close) || price;
    } else {
      // 美股数据格式
      price = parseFloat(data.price || data.current_price) || 0;
      change = parseFloat(data.change) || 0;
      changePercent = parseFloat(data.change_percent) || 0;
      volume = parseInt(data.volume) || 0;
      high = parseFloat(data.high) || price;
      low = parseFloat(data.low) || price;
      open = parseFloat(data.open) || price;
      previousClose = parseFloat(data.previous_close || data.pre_close) || price;
    }

    return {
      symbol,
      market,
      name: data.名称 || data.name || symbol,
      price,
      change,
      changePercent,
      volume,
      high,
      low,
      open,
      previousClose,
      marketCap: data.总市值 ? parseFloat(data.总市值) : undefined,
      timestamp: Date.now()
    };
  }

  private inferMarket(symbol: string): Market {
    // 根据股票代码推断市场
    if (/^[0-9]{6}$/.test(symbol)) {
      // 6位数字，A股
      return 'CN';
    } else if (/^[0-9]{5}$/.test(symbol)) {
      // 5位数字，港股
      return 'HK';
    } else {
      // 字母代码，美股
      return 'US';
    }
  }

  private getExchangeName(market: Market): string {
    switch (market) {
      case 'US': return 'NASDAQ/NYSE';
      case 'HK': return 'HKEX';
      case 'CN': return 'SSE/SZSE';
      default: return 'Unknown';
    }
  }

  private getCurrency(market: Market): string {
    switch (market) {
      case 'US': return 'USD';
      case 'HK': return 'HKD';
      case 'CN': return 'CNY';
      default: return 'USD';
    }
  }

  private getTimezone(market: Market): string {
    switch (market) {
      case 'US': return 'America/New_York';
      case 'HK': return 'Asia/Hong_Kong';
      case 'CN': return 'Asia/Shanghai';
      default: return 'UTC';
    }
  }

  private getCountry(market: Market): string {
    switch (market) {
      case 'US': return '美国';
      case 'HK': return '香港';
      case 'CN': return '中国';
      default: return '未知';
    }
  }
}
