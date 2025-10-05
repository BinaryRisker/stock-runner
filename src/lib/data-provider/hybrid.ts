/**
 * Hybrid Data Provider
 * 尝试多个数据源，但绝不使用mock数据
 */

import { IStockDataProvider } from './index';
import { YahooFinanceProvider } from './yahoo';
import { AlphaVantageProvider } from './alphavantage';
import { FinnhubProvider } from './finnhub';
import { SinaFinanceProvider } from './sina';
import { TencentStockProvider } from './tencent';
import { NetEaseFinanceProvider } from './netease';
import { ComprehensiveSearchProvider } from './comprehensive-search';
import { IEXCloudProvider } from './iex-cloud';
import { PolygonProvider } from './polygon';
import { TwelveDataProvider } from './twelve-data';
import { AkShareProvider } from './akshare';
import { TushareProvider } from './tushare';
import { TiantianFundProvider } from './tiantian-fund';
import {
  StockQuote,
  OHLCData,
  StockSearchResult,
  CompanyInfo,
  Market,
  TimeRange,
  TimeInterval,
} from './types';

export class HybridDataProvider implements IStockDataProvider {
  private providers: IStockDataProvider[];
  private chineseProviders: IStockDataProvider[];
  private searchProvider: ComprehensiveSearchProvider;

  /**
   * 可选的优先级配置，按市场重排数据源顺序
   */
  constructor(preferences?: { US?: string[]; HK?: string[]; CN?: string[] }) {
    // 创建所有可用的数据提供者实例，安全地处理构造函数错误
    const providerMap: Record<string, IStockDataProvider | null> = {};
    
    // 安全创建AkShare实例
    try {
      providerMap['akshare'] = new AkShareProvider(process.env.AKSHARE_BASE_URL, process.env.AKSHARE_API_KEY);
    } catch (error) {
      console.warn('AkShare数据源不可用:', error instanceof Error ? error.message : error);
      providerMap['akshare'] = null;
    }
    
    // 安全创建Tushare实例
    try {
      providerMap['tushare'] = new TushareProvider(process.env.TUSHARE_API_KEY);
    } catch (error) {
      console.warn('Tushare数据源不可用:', error instanceof Error ? error.message : error);
      providerMap['tushare'] = null;
    }
    
    // 安全创建天天基金实例
    try {
      providerMap['tiantian'] = new TiantianFundProvider();
    } catch (error) {
      console.warn('❌ 天天基金数据源不可用:', error instanceof Error ? error.message : error);
      providerMap['tiantian'] = null;
    }
    
    // 其他数据源（这些不需要特殊配置）
    providerMap['yahoo'] = new YahooFinanceProvider();
    providerMap['sina'] = new SinaFinanceProvider();
    providerMap['tencent'] = new TencentStockProvider();
    providerMap['iexcloud'] = new IEXCloudProvider(process.env.IEX_CLOUD_API_KEY || 'demo');
    providerMap['twelvedata'] = new TwelveDataProvider(process.env.TWELVE_DATA_API_KEY || 'demo');
    providerMap['polygon'] = new PolygonProvider(process.env.POLYGON_API_KEY || 'demo');
    providerMap['finnhub'] = new FinnhubProvider(process.env.FINNHUB_API_KEY || 'demo');
    providerMap['alphavantage'] = new AlphaVantageProvider(process.env.ALPHA_VANTAGE_API_KEY || 'demo');
    providerMap['netease'] = new NetEaseFinanceProvider();

    // 国际股票数据提供者（美股、港股）- 根据preferences排序，过滤掉null值
    // 将天天基金设置为首选数据源
    const usPreferences = preferences?.US || ['tiantian', 'yahoo', 'tushare', 'akshare', 'sina', 'tencent', 'alphavantage', 'iexcloud', 'twelvedata', 'polygon', 'finnhub'];
    this.providers = usPreferences.map(name => providerMap[name]).filter((provider): provider is IStockDataProvider => provider !== null);

    // 中国A股专用数据提供者 - 根据preferences排序，过滤掉null值
    const cnPreferences = preferences?.CN || ['tiantian', 'akshare', 'tushare', 'sina', 'tencent', 'netease'];
    this.chineseProviders = cnPreferences.map(name => providerMap[name]).filter((provider): provider is IStockDataProvider => provider !== null);

    this.searchProvider = new ComprehensiveSearchProvider();
  }

  async getQuote(symbol: string, market: Market): Promise<StockQuote> {
    let lastError: any;
    
    // 根据市场选择合适的数据提供者
    const providersToTry = market === 'CN' ? this.chineseProviders : this.providers;

    // 尝试每个提供者
    for (let i = 0; i < providersToTry.length; i++) {
      const provider = providersToTry[i];
      const providerName = provider.constructor.name;
      
      try {
        console.log(`Trying ${providerName} for ${symbol} (${market})`);
        const quote = await provider.getQuote(symbol, market);
        console.log(`Successfully got quote from ${providerName} for ${symbol}`);
        return quote;
      } catch (error: any) {
        lastError = error;
        console.warn(`${providerName} failed for ${symbol}:`, error.message);
      }
    }

    // 如果所有提供者都失败，抛出错误而不是使用mock数据
    console.error(`All providers failed for ${symbol} (${market}), no fallback available`);
    throw new Error(`Failed to fetch quote for ${symbol}: All data providers failed. Last error: ${lastError?.message}`);
  }

  async getQuotes(symbols: string[], market: Market): Promise<StockQuote[]> {
    // 根据市场分组处理
    if (market === 'CN') {
      // 中国股票可以批量处理
      return this.getChineseQuotes(symbols, market);
    } else {
      // 国际股票串行处理以避免API限制
      return this.getInternationalQuotes(symbols, market);
    }
  }

  private async getChineseQuotes(symbols: string[], market: Market): Promise<StockQuote[]> {
    let lastError: any;

    // 尝试每个中国股票数据提供者
    for (const provider of this.chineseProviders) {
      const providerName = provider.constructor.name;
      
      try {
        console.log(`Trying ${providerName} for ${symbols.length} Chinese stocks`);
        const quotes = await provider.getQuotes(symbols, market);
        
        if (quotes.length > 0) {
          console.log(`Successfully got ${quotes.length} quotes from ${providerName}`);
          return quotes;
        }
      } catch (error: any) {
        lastError = error;
        console.warn(`${providerName} failed for Chinese stocks:`, error.message);
      }
    }

    // 如果批量获取失败，尝试单个获取
    const results: StockQuote[] = [];
    const errors: string[] = [];
    
    for (const symbol of symbols) {
      try {
        const quote = await this.getQuote(symbol, market);
        results.push(quote);
      } catch (error: any) {
        const errorMsg = `Failed to fetch quote for ${symbol}: ${error.message}`;
        console.error(errorMsg);
        errors.push(errorMsg);
      }
    }
    
    if (results.length === 0) {
      throw new Error(`Failed to fetch any Chinese quotes. Errors: ${errors.join('; ')}`);
    }
    
    return results;
  }

  private async getInternationalQuotes(symbols: string[], market: Market): Promise<StockQuote[]> {
    // 串行获取每个股票的报价以避免API限制
    const results: StockQuote[] = [];
    const errors: string[] = [];
    
    for (let i = 0; i < symbols.length; i++) {
      const symbol = symbols[i];
      try {
        const quote = await this.getQuote(symbol, market);
        results.push(quote);
        
        // 在请求之间添加短暂延迟
        if (i < symbols.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      } catch (error: any) {
        const errorMsg = `Failed to fetch quote for ${symbol}: ${error.message}`;
        console.error(errorMsg);
        errors.push(errorMsg);
        // 继续处理其他股票，但不添加任何数据
      }
    }
    
    // 如果没有任何成功的结果，抛出错误
    if (results.length === 0) {
      throw new Error(`Failed to fetch any quotes. Errors: ${errors.join('; ')}`);
    }
    
    return results;
  }

  async getHistoricalData(
    symbol: string,
    market: Market,
    range: TimeRange,
    interval: TimeInterval = '1d'
  ): Promise<OHLCData[]> {
    let lastError: any;
    const providersToTry = market === 'CN' ? this.chineseProviders : this.providers;

    // 尝试每个提供者
    for (const provider of providersToTry) {
      const providerName = provider.constructor.name;
      
      try {
        console.log(`Trying ${providerName} for historical data of ${symbol}`);
        const data = await provider.getHistoricalData(symbol, market, range, interval);
        console.log(`Successfully got historical data from ${providerName} for ${symbol}`);
        return data;
      } catch (error: any) {
        lastError = error;
        console.warn(`${providerName} failed for historical data of ${symbol}:`, error.message);
      }
    }

    // 如果所有提供者都失败，抛出错误
    console.error(`All providers failed for historical data of ${symbol}, no fallback available`);
    throw new Error(`Failed to fetch historical data for ${symbol}: All data providers failed. Last error: ${lastError?.message}`);
  }

  async search(query: string): Promise<StockSearchResult[]> {
    try {
      console.log(`Using comprehensive search for: ${query}`);
      
      // 优先使用综合搜索提供者
      const results = await this.searchProvider.search(query);
      
      if (results.length > 0) {
        console.log(`Successfully got ${results.length} search results from comprehensive search for: ${query}`);
        return results;
      }
      
      console.log(`Comprehensive search returned no results, trying individual providers for: ${query}`);
      
      // 如果综合搜索没有结果，尝试各个提供者
      const allProviders = [...this.providers, ...this.chineseProviders];
      let lastError: any;

      for (const provider of allProviders) {
        const providerName = provider.constructor.name;
        
        try {
          console.log(`Trying ${providerName} for search: ${query}`);
          const providerResults = await provider.search(query);
          
          if (providerResults.length > 0) {
            console.log(`Successfully got search results from ${providerName} for: ${query}`);
            return providerResults;
          } else {
            console.log(`${providerName} returned no results for: ${query}`);
          }
        } catch (error: any) {
          lastError = error;
          console.warn(`${providerName} failed for search "${query}":`, error.message);
        }
      }

      // 如果所有提供者都失败或没有结果，返回空数组
      console.log(`All providers failed or returned no results for search "${query}"`);
      return [];
    } catch (error: any) {
      console.error(`Search failed for "${query}":`, error.message);
      return [];
    }
  }

  async getCompanyInfo(symbol: string, market: Market): Promise<CompanyInfo> {
    let lastError: any;
    const providersToTry = market === 'CN' ? this.chineseProviders : this.providers;

    // 尝试每个提供者
    for (const provider of providersToTry) {
      const providerName = provider.constructor.name;
      
      try {
        console.log(`Trying ${providerName} for company info of ${symbol}`);
        const info = await provider.getCompanyInfo(symbol, market);
        console.log(`Successfully got company info from ${providerName} for ${symbol}`);
        return info;
      } catch (error: any) {
        lastError = error;
        console.warn(`${providerName} failed for company info of ${symbol}:`, error.message);
      }
    }

    // 如果所有提供者都失败，抛出错误
    console.error(`All providers failed for company info of ${symbol}, no fallback available`);
    throw new Error(`Failed to fetch company info for ${symbol}: All data providers failed. Last error: ${lastError?.message}`);
  }
}
