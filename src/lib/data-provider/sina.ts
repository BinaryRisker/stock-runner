/**
 * 新浪财经数据提供者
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

export class SinaFinanceProvider implements IStockDataProvider {
  private baseUrl = 'https://hq.sinajs.cn/list=';

  /**
   * 格式化股票代码
   * A股: sh600519 (上海), sz000858 (深圳)
   * 港股: hk00700
   * 美股: gb_aapl
   */
  private formatSymbol(symbol: string, market: Market): string {
    switch (market) {
      case 'US':
        return `gb_${symbol.toLowerCase()}`;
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
   * 解析新浪财经返回的数据
   */
  private parseQuoteData(data: string, symbol: string, market: Market): StockQuote | null {
    try {
      // 新浪财经返回格式: var hq_str_sh600519="贵州茅台,2069.00,2088.00,2069.00,2100.00,2050.00,2069.00,2070.00,1234567,2556789012,..."
      const match = data.match(/"([^"]+)"/);
      if (!match) return null;

      const fields = match[1].split(',');
      if (fields.length < 10) return null;

      const name = fields[0];
      const open = parseFloat(fields[1]) || 0;
      const previousClose = parseFloat(fields[2]) || 0;
      const price = parseFloat(fields[3]) || 0;
      const high = parseFloat(fields[4]) || 0;
      const low = parseFloat(fields[5]) || 0;
      const volume = parseInt(fields[8]) || 0;
      const turnover = parseFloat(fields[9]) || 0;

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
        marketCap: 0, // 新浪API不直接提供市值
        high,
        low,
        open,
        previousClose,
        timestamp: Date.now(),
        currency: market === 'US' ? 'USD' : market === 'HK' ? 'HKD' : 'CNY',
      };
    } catch (error) {
      console.error('Error parsing Sina quote data:', error);
      return null;
    }
  }

  async getQuote(symbol: string, market: Market): Promise<StockQuote> {
    try {
      const formattedSymbol = this.formatSymbol(symbol, market);
      console.log(`Fetching Sina quote for ${formattedSymbol}`);

      const response = await axios.get(`${this.baseUrl}${formattedSymbol}`, {
        timeout: 10000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'Referer': 'https://finance.sina.com.cn/',
        },
        responseType: 'arraybuffer', // 获取原始字节数据
      });

      // 将GBK编码的数据转换为UTF-8
      const decodedData = iconv.decode(Buffer.from(response.data), 'gbk');

      const quote = this.parseQuoteData(decodedData, symbol, market);
      if (!quote) {
        throw new Error('No quote data returned');
      }

      console.log(`Successfully fetched Sina quote for ${symbol}:`, {
        price: quote.price,
        change: quote.change,
        name: quote.name
      });

      return quote;
    } catch (error: any) {
      console.error(`Failed to fetch Sina quote for ${symbol}:`, error.message);
      throw new Error(`Failed to fetch quote for ${symbol}: ${error.message}`);
    }
  }

  async getQuotes(symbols: string[], market: Market): Promise<StockQuote[]> {
    try {
      // 新浪API支持批量查询
      const formattedSymbols = symbols.map(s => this.formatSymbol(s, market));
      const url = `${this.baseUrl}${formattedSymbols.join(',')}`;
      
      console.log(`Fetching Sina quotes for ${symbols.length} symbols`);

      const response = await axios.get(url, {
        timeout: 15000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'Referer': 'https://finance.sina.com.cn/',
        },
        responseType: 'arraybuffer', // 获取原始字节数据
      });

      // 将GBK编码的数据转换为UTF-8
      const decodedData = iconv.decode(Buffer.from(response.data), 'gbk');

      const results: StockQuote[] = [];
      const lines = decodedData.split('\n');
      
      symbols.forEach((symbol, index) => {
        if (lines[index]) {
          const quote = this.parseQuoteData(lines[index], symbol, market);
          if (quote) {
            results.push(quote);
          }
        }
      });

      console.log(`Successfully fetched ${results.length}/${symbols.length} Sina quotes`);
      return results;
    } catch (error: any) {
      console.error('Failed to fetch Sina quotes:', error.message);
      throw new Error(`Failed to fetch quotes: ${error.message}`);
    }
  }

  async getHistoricalData(
    symbol: string,
    market: Market,
    range: TimeRange,
    interval: TimeInterval = '1d'
  ): Promise<OHLCData[]> {
    // 新浪财经的历史数据API较为复杂，这里返回空数组
    // 可以后续集成其他专门的历史数据API
    console.log(`Historical data not implemented for Sina provider: ${symbol}`);
    return [];
  }

  async search(query: string): Promise<StockSearchResult[]> {
    try {
      // 新浪财经搜索建议API
      const searchUrl = `https://suggest3.sinajs.cn/suggest/type=11,12,13,14,15&key=${encodeURIComponent(query)}&name=suggestdata`;
      
      const response = await axios.get(searchUrl, {
        timeout: 5000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'Referer': 'https://finance.sina.com.cn/'
        }
      });

      // 解析JSONP响应
      const jsonpData = response.data;
      const match = jsonpData.match(/suggestdata="([^"]+)"/);
      
      if (!match || !match[1]) {
        return [];
      }

      const data = match[1];
      const items = data.split(';').filter((item: string) => item.trim());
      
      const results: StockSearchResult[] = [];
      
      for (const item of items.slice(0, 10) as string[]) {
        const parts = item.split(',');
        if (parts.length >= 6) {
          const symbol = parts[3];
          const name = parts[4];
          const market = parts[5];
          
          // 确定交易所
          let exchange = '';
          if (symbol.startsWith('sh') || symbol.startsWith('sz')) {
            exchange = symbol.startsWith('sh') ? 'SSE' : 'SZSE';
          } else if (market.includes('港股')) {
            exchange = 'HKEX';
          } else if (market.includes('美股')) {
            exchange = 'NASDAQ';
          }
          
          results.push({
            symbol: symbol.replace(/^(sh|sz)/, ''),
            name: name,
            type: 'EQUITY',
            exchange: exchange
          });
        }
      }
      
      return results;
    } catch (error: any) {
      console.error(`Failed to search Sina for "${query}":`, error.message);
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
