/**
 * Exchange Rate Service
 * 汇率服务 - 支持多个免费API源
 */

export interface ExchangeRates {
  [currency: string]: number;
}

export interface ExchangeRateProvider {
  name: string;
  getRates(baseCurrency?: string): Promise<ExchangeRates>;
}

// ExchangeRate-API (免费，无需API密钥)
export class ExchangeRateAPIProvider implements ExchangeRateProvider {
  name = 'ExchangeRate-API';
  private baseUrl = 'https://api.exchangerate-api.com/v4/latest';

  async getRates(baseCurrency = 'USD'): Promise<ExchangeRates> {
    const url = `${this.baseUrl}/${baseCurrency}`;
    
    const response = await fetch(url, {
      next: { revalidate: 86400 } // 缓存24小时
    });
    
    if (!response.ok) {
      throw new Error(`Failed to fetch rates from ${this.name}`);
    }
    
    const data = await response.json();
    return data.rates || {};
  }
}

// Fixer.io (需要API密钥，但有免费额度)
export class FixerProvider implements ExchangeRateProvider {
  name = 'Fixer.io';
  private baseUrl = 'http://data.fixer.io/api/latest';
  private apiKey: string;

  constructor(apiKey: string = process.env.FIXER_API_KEY || '') {
    this.apiKey = apiKey;
  }

  async getRates(baseCurrency = 'USD'): Promise<ExchangeRates> {
    if (!this.apiKey) {
      throw new Error('Fixer.io API key required');
    }

    const response = await fetch(`${this.baseUrl}?access_key=${this.apiKey}&base=${baseCurrency}`, {
      next: { revalidate: 86400 }
    });
    
    if (!response.ok) {
      throw new Error(`Failed to fetch rates from ${this.name}`);
    }
    
    const data = await response.json();
    if (!data.success) {
      throw new Error(data.error?.info || 'Fixer API error');
    }
    
    return data.rates || {};
  }
}

// 汇率服务主类
export class ExchangeRateService {
  private providers: ExchangeRateProvider[];
  private cache: Map<string, { rates: ExchangeRates; timestamp: number }> = new Map();
  private cacheExpiry = 24 * 60 * 60 * 1000; // 24小时

  constructor() {
    this.providers = [
      new ExchangeRateAPIProvider(),
      new FixerProvider(),
    ];
  }

  async getRates(baseCurrency = 'USD'): Promise<ExchangeRates> {
    const cacheKey = baseCurrency;
    const cached = this.cache.get(cacheKey);
    
    // 检查缓存
    if (cached && Date.now() - cached.timestamp < this.cacheExpiry) {
      console.log(`🔄 Using cached exchange rates for ${baseCurrency} (cached ${Math.round((Date.now() - cached.timestamp) / 1000 / 60)} minutes ago)`);
      return cached.rates;
    }

    console.log(`🌐 Fetching fresh exchange rates for ${baseCurrency}... (cache ${cached ? 'expired' : 'empty'})`);

    // 尝试各个提供商
    let lastError: any;
    for (const provider of this.providers) {
      try {
        console.log(`Trying exchange rate provider: ${provider.name}`);
        const rates = await provider.getRates(baseCurrency);
        
        // 缓存结果
        this.cache.set(cacheKey, {
          rates,
          timestamp: Date.now()
        });
        
        console.log(`✅ Successfully got rates from ${provider.name} - cached for 24 hours`);
        return rates;
      } catch (error: any) {
        console.warn(`${provider.name} failed:`, error.message);
        lastError = error;
      }
    }

    // 如果所有提供商都失败，返回缓存（即使过期）或抛出错误
    if (cached) {
      console.warn('⚠️ Using expired exchange rate cache due to API failures');
      return cached.rates;
    }

    throw new Error(`All exchange rate providers failed. Last error: ${lastError?.message}`);
  }

  // 转换金额
  async convertAmount(
    amount: number,
    fromCurrency: string,
    toCurrency: string
  ): Promise<number> {
    if (fromCurrency === toCurrency) {
      return amount;
    }

    const rates = await this.getRates('USD'); // 以USD为基准
    
    // 先转换为USD，再转换为目标货币
    let usdAmount = amount;
    if (fromCurrency !== 'USD') {
      const fromRate = rates[fromCurrency];
      if (!fromRate) {
        throw new Error(`Exchange rate not found for ${fromCurrency}`);
      }
      usdAmount = amount / fromRate;
    }

    if (toCurrency === 'USD') {
      return usdAmount;
    }

    const toRate = rates[toCurrency];
    if (!toRate) {
      throw new Error(`Exchange rate not found for ${toCurrency}`);
    }

    return usdAmount * toRate;
  }

  // 获取货币符号
  getCurrencySymbol(currency: string): string {
    const symbols: Record<string, string> = {
      USD: '$',
      CNY: '¥',
      HKD: 'HK$',
      EUR: '€',
      GBP: '£',
      JPY: '¥',
      KRW: '₩',
      SGD: 'S$',
      AUD: 'A$',
      CAD: 'C$',
    };
    return symbols[currency] || currency;
  }

  // 格式化金额
  formatAmount(amount: number, currency: string, locale = 'en-US'): string {
    try {
      return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(amount);
    } catch {
      // 如果Intl格式化失败，使用简单格式
      const symbol = this.getCurrencySymbol(currency);
      return `${symbol}${amount.toFixed(2)}`;
    }
  }
}

// 单例实例
export const exchangeRateService = new ExchangeRateService();
