/**
 * Stock Data Provider Factory
 * Creates data provider based on environment configuration
 * Supports multiple data sources with different capabilities
 */

import { IStockDataProvider } from './index';
import { YahooFinanceProvider } from './yahoo';
import { AlphaVantageProvider } from './alphavantage';
import { FinnhubProvider } from './finnhub';
import { HybridDataProvider } from './hybrid';
import { IEXCloudProvider } from './iex-cloud';
import { PolygonProvider } from './polygon';
import { TwelveDataProvider } from './twelve-data';
import { QuandlProvider } from './quandl';
import { TushareProvider } from './tushare';
import { AkShareProvider } from './akshare';
import { TiantianFundProvider } from './tiantian-fund';

/**
 * Create stock data provider instance
 * Switch between providers via env variable
 */
export function createStockDataProvider(preferences?: { US?: string[]; HK?: string[]; CN?: string[] }): IStockDataProvider {
  const providerType = process.env.STOCK_DATA_PROVIDER || 'hybrid'; // 默认使用混合提供者

  switch (providerType) {
    case 'yahoo':
      return new YahooFinanceProvider();
    
    case 'alphavantage':
      return new AlphaVantageProvider(process.env.ALPHA_VANTAGE_API_KEY || 'demo');
    
    case 'finnhub':
      return new FinnhubProvider(process.env.FINNHUB_API_KEY || 'demo');
    
    case 'iexcloud':
      return new IEXCloudProvider(process.env.IEX_CLOUD_API_KEY || 'demo');
    
    case 'polygon':
      return new PolygonProvider(process.env.POLYGON_API_KEY || 'demo');
    
    case 'twelvedata':
      return new TwelveDataProvider(process.env.TWELVE_DATA_API_KEY || 'demo');
    
    case 'quandl':
      return new QuandlProvider(process.env.QUANDL_API_KEY || 'demo');
    
    case 'tushare':
      return new TushareProvider(process.env.TUSHARE_API_KEY || 'demo');
    
    case 'akshare':
      return new AkShareProvider(process.env.AKSHARE_BASE_URL, process.env.AKSHARE_API_KEY);
    
    case 'tiantian':
    case 'tiantianfund':
      return new TiantianFundProvider();
    
    case 'hybrid':
      return new HybridDataProvider(preferences);
    
    default:
      console.warn(`Unsupported stock data provider: ${providerType}, falling back to hybrid provider`);
      return new HybridDataProvider();
  }
}

// Singleton instance
let providerInstance: IStockDataProvider | null = null;

/**
 * Get or create data provider instance
 */
export function getStockDataProvider(preferences?: { US?: string[]; HK?: string[]; CN?: string[] }): IStockDataProvider {
  // 如果传入了偏好，则返回一个新的带偏好的实例，避免污染全局单例
  if (preferences) {
    return createStockDataProvider(preferences);
  }
  if (!providerInstance) {
    providerInstance = createStockDataProvider();
  }
  return providerInstance;
}
