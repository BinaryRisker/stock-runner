/**
 * 综合股票搜索提供商
 * 集成多个免费搜索API，提供更好的搜索结果
 */

import axios from 'axios';
import { StockSearchResult } from '@/types/stock';

export class ComprehensiveSearchProvider {
  
  /**
   * 使用雪球API搜索股票
   */
  private async searchXueqiu(query: string): Promise<StockSearchResult[]> {
    try {
      const response = await axios.get(`https://xueqiu.com/stock/search.json`, {
        params: {
          code: query,
          size: 10,
          key: query,
          market: 'CN,US,HK'
        },
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'Referer': 'https://xueqiu.com/'
        },
        timeout: 5000
      });

      const stocks = response.data?.stocks || [];
      return stocks.map((stock: any) => ({
        symbol: stock.code,
        name: stock.name,
        type: 'EQUITY',
        exchange: this.getExchangeFromCode(stock.code)
      }));
    } catch (error) {
      console.error('Xueqiu search failed:', error);
      return [];
    }
  }

  /**
   * 使用东方财富API搜索股票
   */
  private async searchEastMoney(query: string): Promise<StockSearchResult[]> {
    try {
      const response = await axios.get(`https://searchapi.eastmoney.com/api/suggest/get`, {
        params: {
          input: query,
          type: '14',
          token: 'D43BF722C8E33BDC906FB84D85E326E8',
          count: 10
        },
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'Referer': 'https://www.eastmoney.com/'
        },
        timeout: 5000
      });

      const data = response.data?.QuotationCodeTable?.Data || [];
      return data.map((item: any) => ({
        symbol: item.Code,
        name: item.Name,
        type: 'EQUITY',
        exchange: this.getExchangeFromCode(item.Code)
      }));
    } catch (error) {
      console.error('EastMoney search failed:', error);
      return [];
    }
  }

  /**
   * 使用同花顺API搜索股票
   */
  private async searchTonghuashun(query: string): Promise<StockSearchResult[]> {
    try {
      const response = await axios.get(`https://searchapi.10jqka.com.cn/stocksearch/search`, {
        params: {
          tid: 'stockpick',
          qs: 'ta_baidu_pc',
          w: query,
          limit: 10
        },
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'Referer': 'https://www.10jqka.com.cn/'
        },
        timeout: 5000
      });

      const data = response.data?.data || [];
      return data.map((item: any) => ({
        symbol: item.code,
        name: item.name,
        type: 'EQUITY',
        exchange: this.getExchangeFromCode(item.code)
      }));
    } catch (error) {
      console.error('Tonghuashun search failed:', error);
      return [];
    }
  }

  /**
   * 使用Yahoo Finance搜索（作为备用）
   */
  private async searchYahooFinance(query: string): Promise<StockSearchResult[]> {
    try {
      const response = await axios.get(`https://query1.finance.yahoo.com/v1/finance/search`, {
        params: {
          q: query,
          quotesCount: 10,
          newsCount: 0
        },
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        },
        timeout: 5000
      });

      const quotes = response.data?.quotes || [];
      return quotes.map((quote: any) => ({
        symbol: quote.symbol,
        name: quote.longname || quote.shortname || quote.symbol,
        type: quote.quoteType || 'EQUITY',
        exchange: quote.exchange || ''
      }));
    } catch (error) {
      console.error('Yahoo Finance search failed:', error);
      return [];
    }
  }

  /**
   * 根据股票代码判断交易所
   */
  private getExchangeFromCode(code: string): string {
    if (!code) return '';
    
    // 美股
    if (/^[A-Z]{1,5}$/.test(code)) {
      return 'NASDAQ';
    }
    
    // A股
    if (/^(00|30)\d{4}$/.test(code)) {
      return 'SZSE'; // 深交所
    }
    if (/^(60|68|90)\d{4}$/.test(code)) {
      return 'SSE'; // 上交所
    }
    
    // 港股
    if (/^0\d{4}$/.test(code) || /^\d{5}$/.test(code)) {
      return 'HKEX';
    }
    
    // 带交易所前缀的代码
    if (code.includes('.')) {
      const suffix = code.split('.')[1];
      switch (suffix) {
        case 'HK': return 'HKEX';
        case 'SS': return 'SSE';
        case 'SZ': return 'SZSE';
        default: return 'NASDAQ';
      }
    }
    
    return '';
  }

  /**
   * 综合搜索方法
   */
  async search(query: string): Promise<StockSearchResult[]> {
    const searchMethods = [
      () => this.searchEastMoney(query),
      () => this.searchTonghuashun(query),
      () => this.searchXueqiu(query),
      () => this.searchYahooFinance(query)
    ];

    const allResults: StockSearchResult[] = [];
    const seenSymbols = new Set<string>();

    // 并行搜索所有数据源
    const promises = searchMethods.map(method => 
      method().catch(error => {
        console.warn('Search method failed:', error);
        return [];
      })
    );

    const results = await Promise.all(promises);
    
    // 合并结果，去重
    for (const resultSet of results) {
      for (const result of resultSet) {
        const key = `${result.symbol}-${result.exchange}`;
        if (!seenSymbols.has(key) && result.symbol && result.name) {
          seenSymbols.add(key);
          allResults.push(result);
        }
      }
    }

    // 按相关性排序（简单的字符串匹配）
    return allResults
      .sort((a, b) => {
        const aScore = this.getRelevanceScore(query, a);
        const bScore = this.getRelevanceScore(query, b);
        return bScore - aScore;
      })
      .slice(0, 10);
  }

  /**
   * 计算搜索结果的相关性得分
   */
  private getRelevanceScore(query: string, result: StockSearchResult): number {
    const queryLower = query.toLowerCase();
    const symbolLower = result.symbol.toLowerCase();
    const nameLower = result.name.toLowerCase();
    
    let score = 0;
    
    // 完全匹配股票代码得分最高
    if (symbolLower === queryLower) {
      score += 100;
    } else if (symbolLower.includes(queryLower)) {
      score += 50;
    }
    
    // 公司名称匹配
    if (nameLower.includes(queryLower)) {
      score += 30;
    }
    
    // 开头匹配加分
    if (symbolLower.startsWith(queryLower)) {
      score += 20;
    }
    if (nameLower.startsWith(queryLower)) {
      score += 15;
    }
    
    return score;
  }
}

