/**
 * Tushare Data Provider
 * 提供A股、港股、美股数据的专业财经数据接口
 * 官网: https://tushare.pro/
 */

import { IStockDataProvider } from './index';
import { StockQuote, OHLCData, StockSearchResult, Market, TimeRange, TimeInterval, CompanyInfo } from './types';

export class TushareProvider implements IStockDataProvider {
  private apiKey: string;
  private baseUrl = 'http://api.tushare.pro';

  constructor(apiKey?: string) {
    // 如果没有提供有效的API key，则抛出错误以便fallback到其他数据源
    if (!apiKey || apiKey === 'demo' || apiKey.length < 10) {
      throw new Error('Tushare需要有效的API token，当前使用fallback数据源');
    }
    this.apiKey = apiKey;
  }

  async getQuote(symbol: string, market: Market): Promise<StockQuote> {
    try {
      // 转换股票代码格式 (Tushare格式: 000001.SZ, 600000.SH, 00700.HK)
      const tsCode = this.convertToTushareCode(symbol, market);
      
      const requestData = {
        api_name: 'daily_basic',
        token: this.apiKey,
        params: {
          ts_code: tsCode,
          trade_date: this.getTodayDate()
        },
        fields: 'ts_code,trade_date,close,turnover_rate,volume_ratio,pe,pb,ps,pcf,market_cap,circ_mv'
      };

      // 获取基础行情数据
      const basicResponse = await this.makeRequest(requestData);
      
      // 获取实时价格数据
      const priceData = {
        api_name: 'pro_bar',
        token: this.apiKey,
        params: {
          ts_code: tsCode,
          asset: market === 'CN' ? 'E' : market === 'HK' ? 'H' : 'US',
          freq: 'D',
          start_date: this.getYesterdayDate(),
          end_date: this.getTodayDate()
        }
      };

      const priceResponse = await this.makeRequest(priceData);
      
      if (!priceResponse.data || !priceResponse.data.items || priceResponse.data.items.length === 0) {
        throw new Error(`No data found for ${symbol}`);
      }

      const latestData = priceResponse.data.items[0];
      const basicData = basicResponse.data?.items?.[0] || {};

      const price = parseFloat(latestData[2]) || 0; // close price
      const previousClose = parseFloat(latestData[3]) || price; // pre_close
      const change = price - previousClose;
      const changePercent = previousClose !== 0 ? (change / previousClose) * 100 : 0;

      return {
        symbol,
        market,
        name: await this.getStockName(symbol, market),
        price,
        change,
        changePercent,
        volume: parseInt(latestData[9]) || 0, // vol
        high: parseFloat(latestData[4]) || price, // high
        low: parseFloat(latestData[5]) || price, // low
        open: parseFloat(latestData[1]) || price, // open
        previousClose,
        marketCap: basicData.market_cap ? parseFloat(basicData.market_cap) * 10000 : undefined, // 转换为实际市值
        timestamp: Date.now()
      };
    } catch (error) {
      console.error(`Tushare获取${symbol}行情失败:`, error);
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
      console.error('Tushare批量获取行情失败:', error);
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
      const tsCode = this.convertToTushareCode(symbol, market);
      const { startDate, endDate } = this.getDateRange(range);

      const requestData = {
        api_name: 'pro_bar',
        token: this.apiKey,
        params: {
          ts_code: tsCode,
          asset: market === 'CN' ? 'E' : market === 'HK' ? 'H' : 'US',
          freq: this.convertInterval(interval || '1d'),
          start_date: startDate,
          end_date: endDate
        }
      };

      const response = await this.makeRequest(requestData);
      
      if (!response.data || !response.data.items) {
        return [];
      }

      return response.data.items.map((item: any[]) => ({
        timestamp: new Date(item[1]).getTime(), // trade_date
        open: parseFloat(item[2]) || 0,
        high: parseFloat(item[3]) || 0,
        low: parseFloat(item[4]) || 0,
        close: parseFloat(item[5]) || 0,
        volume: parseInt(item[9]) || 0
      })).reverse(); // Tushare返回的数据是倒序的，需要反转
    } catch (error) {
      console.error(`Tushare获取${symbol}历史数据失败:`, error);
      return [];
    }
  }

  async search(query: string): Promise<StockSearchResult[]> {
    try {
      // Tushare的股票基础信息查询
      const requestData = {
        api_name: 'stock_basic',
        token: this.apiKey,
        params: {
          exchange: '', // 查询所有交易所
          list_status: 'L', // 只查询上市的股票
          fields: 'ts_code,symbol,name,area,industry,market,list_date'
        }
      };

      const response = await this.makeRequest(requestData);
      
      if (!response.data || !response.data.items) {
        return [];
      }

      const results = response.data.items
        .filter((item: any[]) => {
          const symbol = item[1];
          const name = item[2];
          const tsCode = item[0];
          
          return symbol.toLowerCase().includes(query.toLowerCase()) || 
                 name.includes(query) ||
                 tsCode.toLowerCase().includes(query.toLowerCase());
        })
        .slice(0, 20) // 限制结果数量
        .map((item: any[]) => {
          const tsCode = item[0];
          const symbol = item[1];
          const name = item[2];
          const market = this.getMarketFromTsCode(tsCode);
          
          return {
            symbol,
            name,
            exchange: this.getExchangeName(market),
            market,
            type: 'stock' as const
          };
        });

      return results;
    } catch (error) {
      console.error('Tushare搜索股票失败:', error);
      return [];
    }
  }

  async getCompanyInfo(symbol: string, market: Market): Promise<CompanyInfo> {
    try {
      const tsCode = this.convertToTushareCode(symbol, market);
      
      const requestData = {
        api_name: 'stock_company',
        token: this.apiKey,
        params: {
          ts_code: tsCode,
          fields: 'ts_code,chairman,manager,secretary,reg_capital,setup_date,province,city,introduction,website,email,office,employees,main_business,business_scope'
        }
      };

      const response = await this.makeRequest(requestData);
      
      if (!response.data || !response.data.items || response.data.items.length === 0) {
        // Return a basic company info if no data is available
        return {
          symbol,
          name: await this.getStockName(symbol, market),
          description: '',
          sector: '',
          industry: '',
          country: market === 'CN' ? '中国' : market === 'HK' ? '香港' : '美国',
          website: '',
          ceo: '',
          employees: undefined
        };
      }

      const data = response.data.items[0];
      
      return {
        symbol,
        name: await this.getStockName(symbol, market),
        description: data[10], // introduction
        sector: data[13], // main_business
        industry: data[13], // main_business
        country: market === 'CN' ? '中国' : market === 'HK' ? '香港' : '美国',
        website: data[11], // website
        ceo: data[1], // chairman
        employees: data[9] ? parseInt(data[9]) : undefined // employees
      };
    } catch (error) {
      console.error(`Tushare获取${symbol}公司信息失败:`, error);
      // Return a basic company info on error
      return {
        symbol,
        name: symbol,
        description: '',
        sector: '',
        industry: '',
        country: market === 'CN' ? '中国' : market === 'HK' ? '香港' : '美国',
        website: '',
        ceo: '',
        employees: undefined
      };
    }
  }

  private async makeRequest(data: any): Promise<any> {
    const response = await fetch(this.baseUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data)
    });

    if (!response.ok) {
      throw new Error(`Tushare API请求失败: ${response.status} ${response.statusText}`);
    }

    const result = await response.json();
    
    if (result.code !== 0) {
      throw new Error(`Tushare API错误: ${result.msg}`);
    }

    return result;
  }

  private convertToTushareCode(symbol: string, market: Market): string {
    switch (market) {
      case 'CN':
        // A股代码转换
        if (symbol.startsWith('6')) {
          return `${symbol}.SH`; // 上交所
        } else if (symbol.startsWith('0') || symbol.startsWith('3')) {
          return `${symbol}.SZ`; // 深交所
        } else {
          return `${symbol}.SH`; // 默认上交所
        }
      case 'HK':
        // 港股代码转换，确保5位数字
        const hkCode = symbol.padStart(5, '0');
        return `${hkCode}.HK`;
      case 'US':
        // 美股直接使用股票代码
        return symbol;
      default:
        return symbol;
    }
  }

  private getMarketFromTsCode(tsCode: string): Market {
    if (tsCode.endsWith('.SH') || tsCode.endsWith('.SZ')) {
      return 'CN';
    } else if (tsCode.endsWith('.HK')) {
      return 'HK';
    } else {
      return 'US';
    }
  }

  private async getStockName(symbol: string, market: Market): Promise<string> {
    // 这里可以实现股票名称缓存或查询逻辑
    // 简化实现，返回symbol
    return symbol;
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

  private getTodayDate(): string {
    return new Date().toISOString().slice(0, 10).replace(/-/g, '');
  }

  private getYesterdayDate(): string {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    return yesterday.toISOString().slice(0, 10).replace(/-/g, '');
  }

  private getDateRange(range: string): { startDate: string; endDate: string } {
    const endDate = new Date();
    const startDate = new Date();

    switch (range) {
      case '1d':
        startDate.setDate(endDate.getDate() - 1);
        break;
      case '5d':
        startDate.setDate(endDate.getDate() - 5);
        break;
      case '1mo':
        startDate.setMonth(endDate.getMonth() - 1);
        break;
      case '3mo':
        startDate.setMonth(endDate.getMonth() - 3);
        break;
      case '6mo':
        startDate.setMonth(endDate.getMonth() - 6);
        break;
      case '1y':
        startDate.setFullYear(endDate.getFullYear() - 1);
        break;
      case '5y':
        startDate.setFullYear(endDate.getFullYear() - 5);
        break;
      default:
        startDate.setMonth(endDate.getMonth() - 1);
    }

    return {
      startDate: startDate.toISOString().slice(0, 10).replace(/-/g, ''),
      endDate: endDate.toISOString().slice(0, 10).replace(/-/g, '')
    };
  }

  private convertInterval(interval: string): string {
    switch (interval) {
      case '1m': return '1min';
      case '5m': return '5min';
      case '15m': return '15min';
      case '1h': return '60min';
      case '1d': return 'D';
      case '1wk': return 'W';
      case '1mo': return 'M';
      default: return 'D';
    }
  }
}
