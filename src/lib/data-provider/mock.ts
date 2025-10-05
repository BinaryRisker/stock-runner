/**
 * Mock Stock Data Provider
 * 模拟股票数据提供者，用于演示和开发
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

// 模拟股票数据
const mockStockData: Record<string, any> = {
  'AAPL': {
    name: '苹果公司',
    basePrice: 150.25,
    sector: '科技',
    description: '苹果公司是一家美国跨国技术公司...'
  },
  'TSLA': {
    name: '特斯拉',
    basePrice: 245.67,
    sector: '汽车',
    description: '特斯拉是一家美国电动汽车和清洁能源公司...'
  },
  'MSFT': {
    name: '微软公司',
    basePrice: 378.85,
    sector: '科技',
    description: '微软公司是一家美国跨国技术公司...'
  },
  'GOOGL': {
    name: '谷歌',
    basePrice: 134.12,
    sector: '科技',
    description: 'Alphabet Inc.是谷歌的母公司...'
  },
  '00700': {
    name: '腾讯控股',
    basePrice: 320.50,
    sector: '科技',
    description: '腾讯控股有限公司是中国最大的互联网公司之一...'
  },
  '09988': {
    name: '阿里巴巴',
    basePrice: 78.25,
    sector: '电商',
    description: '阿里巴巴集团是中国最大的电子商务公司...'
  },
  '600519': {
    name: '贵州茅台',
    basePrice: 1680.00,
    sector: '消费',
    description: '贵州茅台酒股份有限公司是中国著名的白酒生产企业...'
  },
  '000858': {
    name: '五粮液',
    basePrice: 128.50,
    sector: '消费',
    description: '宜宾五粮液股份有限公司是中国著名的白酒生产企业...'
  }
};

export class MockStockDataProvider implements IStockDataProvider {
  
  /**
   * 生成随机价格变化
   */
  private generateRandomChange(basePrice: number): { price: number; change: number; changePercent: number } {
    // 生成 -5% 到 +5% 的随机变化
    const changePercent = (Math.random() - 0.5) * 10;
    const change = basePrice * (changePercent / 100);
    const price = basePrice + change;
    
    return {
      price: Math.round(price * 100) / 100,
      change: Math.round(change * 100) / 100,
      changePercent: Math.round(changePercent * 100) / 100
    };
  }

  /**
   * 生成随机成交量
   */
  private generateRandomVolume(): number {
    return Math.floor(Math.random() * 100000000) + 1000000; // 100万到1亿
  }

  async getQuote(symbol: string, market: Market): Promise<StockQuote> {
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, Math.random() * 500 + 100));

    const stockInfo = mockStockData[symbol];
    if (!stockInfo) {
      throw new Error(`Stock ${symbol} not found in mock data`);
    }

    const { price, change, changePercent } = this.generateRandomChange(stockInfo.basePrice);
    const volume = this.generateRandomVolume();

    // 计算其他价格数据
    const previousClose = price - change;
    const dayRange = price * 0.05; // 5% 的日内波动范围
    const high = price + Math.random() * dayRange;
    const low = price - Math.random() * dayRange;
    const open = previousClose + (Math.random() - 0.5) * dayRange;

    return {
      symbol,
      market,
      name: stockInfo.name,
      price,
      change,
      changePercent,
      volume,
      marketCap: price * 1000000000, // 模拟市值
      high: Math.round(high * 100) / 100,
      low: Math.round(low * 100) / 100,
      open: Math.round(open * 100) / 100,
      previousClose: Math.round(previousClose * 100) / 100,
      timestamp: Date.now(),
    };
  }

  async getQuotes(symbols: string[], market: Market): Promise<StockQuote[]> {
    const promises = symbols.map(symbol => this.getQuote(symbol, market));
    return Promise.all(promises);
  }

  async getHistoricalData(
    symbol: string,
    market: Market,
    range: TimeRange,
    interval: TimeInterval = '1d'
  ): Promise<OHLCData[]> {
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, Math.random() * 300 + 100));

    const stockInfo = mockStockData[symbol];
    if (!stockInfo) {
      throw new Error(`Stock ${symbol} not found in mock data`);
    }

    // 根据时间范围计算数据点数量
    let dataPoints = 30;
    switch (range) {
      case '1d': dataPoints = 24; break;
      case '5d': dataPoints = 5; break;
      case '1mo': dataPoints = 30; break;
      case '3mo': dataPoints = 90; break;
      case '6mo': dataPoints = 180; break;
      case '1y': dataPoints = 365; break;
      case '5y': dataPoints = 1825; break;
    }

    const data: OHLCData[] = [];
    let currentPrice = stockInfo.basePrice;
    const now = Date.now();
    const msPerPoint = range === '1d' ? 60 * 60 * 1000 : 24 * 60 * 60 * 1000; // 1小时或1天

    for (let i = dataPoints - 1; i >= 0; i--) {
      // 生成随机价格变化
      const changePercent = (Math.random() - 0.5) * 4; // -2% 到 +2%
      const change = currentPrice * (changePercent / 100);
      currentPrice = Math.max(currentPrice + change, stockInfo.basePrice * 0.5); // 不低于基价的50%

      const dayRange = currentPrice * 0.03;
      const open = currentPrice + (Math.random() - 0.5) * dayRange;
      const close = currentPrice;
      const high = Math.max(open, close) + Math.random() * dayRange;
      const low = Math.min(open, close) - Math.random() * dayRange;
      const volume = this.generateRandomVolume();

      data.push({
        time: Math.floor((now - i * msPerPoint) / 1000), // Unix timestamp in seconds
        open: Math.round(open * 100) / 100,
        high: Math.round(high * 100) / 100,
        low: Math.round(low * 100) / 100,
        close: Math.round(close * 100) / 100,
        volume,
      });
    }

    return data.reverse(); // 按时间正序排列
  }

  async search(query: string): Promise<StockSearchResult[]> {
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, Math.random() * 200 + 50));

    const results: StockSearchResult[] = [];
    
    // 在模拟数据中搜索
    Object.entries(mockStockData).forEach(([symbol, info]) => {
      if (
        symbol.toLowerCase().includes(query.toLowerCase()) ||
        info.name.toLowerCase().includes(query.toLowerCase())
      ) {
        results.push({
          symbol,
          name: info.name,
          type: 'EQUITY',
          exchange: symbol.length <= 4 ? 'NASDAQ' : symbol.startsWith('00') || symbol.startsWith('09') ? 'HKEX' : 'SSE'
        });
      }
    });

    // 如果没有找到，返回一些通用结果
    if (results.length === 0 && query.length > 0) {
      results.push(
        {
          symbol: 'DEMO1',
          name: `演示股票 ${query}`,
          type: 'EQUITY',
          exchange: 'DEMO'
        },
        {
          symbol: 'DEMO2', 
          name: `测试公司 ${query}`,
          type: 'EQUITY',
          exchange: 'DEMO'
        }
      );
    }

    return results.slice(0, 10);
  }

  async getCompanyInfo(symbol: string, market: Market): Promise<CompanyInfo> {
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, Math.random() * 300 + 100));

    const stockInfo = mockStockData[symbol];
    if (!stockInfo) {
      throw new Error(`Stock ${symbol} not found in mock data`);
    }

    const quote = await this.getQuote(symbol, market);

    return {
      symbol,
      name: stockInfo.name,
      description: stockInfo.description,
      sector: stockInfo.sector,
      industry: stockInfo.sector,
      country: market === 'US' ? '美国' : market === 'HK' ? '香港' : '中国',
      website: `https://www.${symbol.toLowerCase()}.com`,
      ceo: '演示CEO',
      employees: Math.floor(Math.random() * 100000) + 1000,
      marketCap: quote.marketCap,
      peRatio: Math.round((Math.random() * 30 + 10) * 100) / 100,
      dividendYield: Math.round((Math.random() * 5) * 100) / 100,
      beta: Math.round((Math.random() * 2 + 0.5) * 100) / 100,
      week52High: quote.price * (1 + Math.random() * 0.3),
      week52Low: quote.price * (1 - Math.random() * 0.3),
    };
  }
}
