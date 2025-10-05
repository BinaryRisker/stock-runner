/**
 * 腾讯股票数据提供者
 * 免费API，无需密钥
 * 支持A股、港股、美股
 */

import axios from 'axios';
import * as iconv from 'iconv-lite';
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

export class TencentStockProvider implements IStockDataProvider {
  private baseUrl = 'https://qt.gtimg.cn/q=';

  /**
   * 格式化股票代码
   * A股: sh600519 (上海), sz000858 (深圳)
   * 港股: hk00700
   * 美股: us.aapl
   */
  private formatSymbol(symbol: string, market: Market): string {
    switch (market) {
      case 'US':
        return `us.${symbol.toLowerCase()}`;
      case 'HK':
        return `hk${symbol.padStart(5, '0')}`;
      case 'CN':
        // 根据股票代码判断交易所
        if (symbol.startsWith('6')) {
          return `sh${symbol}`; // 上海证券交易所
        } else if (symbol.startsWith('0') || symbol.startsWith('3')) {
          return `sz${symbol}`; // 深圳证券交易所
        } else {
          return `sh${symbol}`; // 默认上海
        }
      default:
        return symbol;
    }
  }

  /**
   * 解析腾讯股票返回的数据
   */
  private parseQuoteData(data: string, symbol: string, market: Market): StockQuote | null {
    try {
      // 腾讯股票返回格式: v_sh600519="51~贵州茅台~600519~2069.00~2088.00~2050.00~1234567~567890~2556789012~2.34~..."
      const match = data.match(/"([^"]+)"/);
      if (!match) return null;

      const fields = match[1].split('~');
      if (fields.length < 10) return null;

      const name = fields[1];
      const price = parseFloat(fields[3]) || 0;
      const previousClose = parseFloat(fields[4]) || 0;
      const open = parseFloat(fields[5]) || 0;
      const volume = parseInt(fields[6]) || 0;
      const turnover = parseFloat(fields[37]) || 0; // 成交额
      const high = parseFloat(fields[33]) || 0; // 最高价
      const low = parseFloat(fields[34]) || 0; // 最低价

      const change = price - previousClose;
      const changePercent = previousClose > 0 ? (change / previousClose) * 100 : 0;

      return {
        symbol,
        market,
        name,
        price,
        change,
        changePercent,
        volume,
        marketCap: 0, // 腾讯API不直接提供市值
        high: high || price,
        low: low || price,
        open: open || price,
        previousClose,
        timestamp: Date.now(),
        currency: market === 'US' ? 'USD' : market === 'HK' ? 'HKD' : 'CNY',
      };
    } catch (error) {
      console.error('Error parsing Tencent quote data:', error);
      return null;
    }
  }

  async getQuote(symbol: string, market: Market): Promise<StockQuote> {
    try {
      const formattedSymbol = this.formatSymbol(symbol, market);
      console.log(`Fetching Tencent quote for ${formattedSymbol}`);

      const response = await axios.get(`${this.baseUrl}${formattedSymbol}`, {
        timeout: 10000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'Referer': 'https://stockapp.finance.qq.com/',
        },
        responseType: 'arraybuffer', // 获取原始字节数据
      });

      // 将GBK编码的数据转换为UTF-8
      const decodedData = iconv.decode(Buffer.from(response.data), 'gbk');

      const quote = this.parseQuoteData(decodedData, symbol, market);
      if (!quote) {
        throw new Error('No quote data returned');
      }

      console.log(`Successfully fetched Tencent quote for ${symbol}:`, {
        price: quote.price,
        change: quote.change,
        name: quote.name
      });

      return quote;
    } catch (error: any) {
      console.error(`Failed to fetch Tencent quote for ${symbol}:`, error.message);
      throw new Error(`Failed to fetch quote for ${symbol}: ${error.message}`);
    }
  }

  async getQuotes(symbols: string[], market: Market): Promise<StockQuote[]> {
    try {
      // 腾讯API支持批量查询
      const formattedSymbols = symbols.map(s => this.formatSymbol(s, market));
      const url = `${this.baseUrl}${formattedSymbols.join(',')}`;
      
      console.log(`Fetching Tencent quotes for ${symbols.length} symbols`);

      const response = await axios.get(url, {
        timeout: 15000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'Referer': 'https://stockapp.finance.qq.com/',
        },
        responseType: 'arraybuffer', // 获取原始字节数据
      });

      // 将GBK编码的数据转换为UTF-8
      const decodedData = iconv.decode(Buffer.from(response.data), 'gbk');

      const results: StockQuote[] = [];
      const lines = decodedData.split(';');
      
      symbols.forEach((symbol, index) => {
        if (lines[index]) {
          const quote = this.parseQuoteData(lines[index], symbol, market);
          if (quote) {
            results.push(quote);
          }
        }
      });

      console.log(`Successfully fetched ${results.length}/${symbols.length} Tencent quotes`);
      return results;
    } catch (error: any) {
      console.error('Failed to fetch Tencent quotes:', error.message);
      throw new Error(`Failed to fetch quotes: ${error.message}`);
    }
  }

  async getHistoricalData(
    symbol: string,
    market: Market,
    range: TimeRange,
    interval: TimeInterval = '1d'
  ): Promise<OHLCData[]> {
    // 腾讯的历史数据API较为复杂，这里返回空数组
    console.log(`Historical data not implemented for Tencent provider: ${symbol}`);
    return [];
  }

  async search(query: string): Promise<StockSearchResult[]> {
    try {
      // 腾讯股票搜索API
      const searchUrl = `https://smartbox.gtimg.cn/s3/?q=${encodeURIComponent(query)}&t=all&c=1`;
      
      const response = await axios.get(searchUrl, {
        timeout: 5000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'Referer': 'https://gu.qq.com/'
        }
      });

      const data = response.data;
      if (!data || !data.data) {
        return [];
      }

      const results: StockSearchResult[] = [];
      
      for (const item of data.data.slice(0, 10)) {
        if (item.type === 'stock') {
          // 解析股票代码和市场
          const code = item.code;
          let symbol = code;
          let exchange = '';
          
          if (code.startsWith('sh') || code.startsWith('sz')) {
            symbol = code.substring(2);
            exchange = code.startsWith('sh') ? 'SSE' : 'SZSE';
          } else if (code.startsWith('hk')) {
            symbol = code.substring(2);
            exchange = 'HKEX';
          } else if (code.includes('.')) {
            const parts = code.split('.');
            symbol = parts[0];
            exchange = parts[1] === 'HK' ? 'HKEX' : 'NASDAQ';
          }
          
          results.push({
            symbol: symbol,
            name: item.name,
            type: 'EQUITY',
            exchange: exchange
          });
        }
      }
      
      return results;
    } catch (error: any) {
      console.error(`Failed to search Tencent for "${query}":`, error.message);
      return [];
    }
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
