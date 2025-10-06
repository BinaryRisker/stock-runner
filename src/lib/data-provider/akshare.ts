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
  // 简单的内存缓存，避免频繁请求大列表端点
  private cache: Map<string, { expiresAt: number; data: any }>; // key: url

  constructor(baseUrl?: string, apiKey?: string) {
    // 如果没有提供baseUrl或baseUrl无效，则抛出错误以便fallback到其他数据源
    if (!baseUrl || baseUrl.startsWith('/api/akshare')) {
      throw new Error('AkShare requires a valid baseUrl; falling back to other providers');
    }
    this.baseUrl = baseUrl;
    this.apiKey = apiKey;
    this.cache = new Map();
  }

  async getQuote(symbol: string, market: Market): Promise<StockQuote> {
    try {
      const list = await this.fetchSpotList(market).catch(() => []);
      const formatted = this.convertSymbol(symbol, market);
      const row = this.findRowBySymbol(list, formatted);
      if (row) {
        return this.parseSpotRow(row, symbol, market);
      }
      // 现货不可用时，回退到最近两个历史点估算
      const hist = await this.getHistoricalData(symbol, market, '1mo');
      if (hist && hist.length > 0) {
        const last = hist[hist.length - 1];
        const prev = hist[hist.length - 2] || last;
        const price = last.close;
        const previousClose = prev.close;
        const change = price - previousClose;
        const changePercent = previousClose ? (change / previousClose) * 100 : 0;
        return {
          symbol,
          market,
          name: symbol,
          price,
          change,
          changePercent,
          volume: last.volume || 0,
          high: last.high || price,
          low: last.low || price,
          open: last.open || price,
          previousClose,
          marketCap: undefined,
          timestamp: Date.now(),
        };
      }
      throw new Error(`No data found for ${symbol}`);
    } catch (error) {
      console.error(`AkShare failed to get quote for ${symbol}:`, error);
      throw new Error(`Failed to fetch quote for ${symbol}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getQuotes(symbols: string[], market: Market): Promise<StockQuote[]> {
    try {
      if (!symbols || symbols.length === 0) return [];
      // 批量走一次列表端点，再本地筛选
      const list = await this.fetchSpotList(market);
      const quoteMap: Record<string, StockQuote> = {};
      for (const row of list) {
        const rawCode = (row.code || row.代码 || '').toString();
        const inferred = this.inferMarket(rawCode);
        if (inferred !== market) continue;
        const normalized = this.convertSymbol(rawCode, market);
        if (symbols.includes(normalized)) {
          const originalSymbol = symbols.find(s => this.convertSymbol(s, market) === normalized) || normalized;
          quoteMap[normalized] = this.parseSpotRow(row, originalSymbol, market);
        }
      }
      return symbols
        .map(s => this.convertSymbol(s, market))
        .filter(s => !!quoteMap[s])
        .map(s => quoteMap[s]);
    } catch (error) {
      console.error('AkShare failed to get quotes:', error);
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
      const histCandidates = this.getHistoricalFnCandidates(market);
      const params = new URLSearchParams({
        symbol: this.convertSymbol(symbol, market),
        period: this.convertRange(range),
        adjust: 'qfq'
      });
      // 根据range补充start_date，格式YYYYMMDD
      const start = this.computeStartDate(range);
      if (start) params.append('start_date', start);
      if (this.apiKey) params.append('api_key', this.apiKey);

      const payload = await this.fetchPublicWithFallback(histCandidates, params.toString());
      const rows: any[] = Array.isArray(payload) ? payload : (payload?.data && Array.isArray(payload.data) ? payload.data : []);
      if (!rows || rows.length === 0) return [];
      return rows.map(item => ({
        time: Math.floor(new Date(item.date || item.日期).getTime() / 1000),
        open: this.toNumber(item.open ?? item.开盘),
        high: this.toNumber(item.high ?? item.最高),
        low: this.toNumber(item.low ?? item.最低),
        close: this.toNumber(item.close ?? item.收盘),
        volume: this.toNumber(item.volume ?? item.成交量, true),
      }));
    } catch (error) {
      console.error(`AkShare failed to get historical data for ${symbol}:`, error);
      return [];
    }
  }

  async search(query: string): Promise<StockSearchResult[]> {
    try {
      const q = (query || '').trim().toLowerCase();
      if (!q) return [];
      // 先尝试各市场现货列表（若后端未开放，将快速失败）
      const marketsToSearch: Market[] = this.pickMarketsByQuery(q);
      const listsPromises = marketsToSearch.map(m => this.fetchSpotList(m).catch(() => []));
      const lists = await Promise.all(listsPromises);
      const combined: any[] = lists.flat();

      // CN 字典回退（沪/深）
      let cnDict: any[] = [];
      try {
        const cnDictFns = ['stock_info_sz_name_code', 'stock_info_sh_name_code'];
        for (const fn of cnDictFns) {
          const data = await this.fetchPublicWithFallback([fn]).catch(() => null);
          if (data) {
            const arr = Array.isArray(data) ? data : (Array.isArray(data?.data) ? data.data : []);
            if (Array.isArray(arr)) cnDict.push(...arr);
          }
        }
      } catch {}

      const pool = [...combined, ...cnDict];
      const results: StockSearchResult[] = [];
      for (const item of pool) {
        const code = (item.code || item.代码 || item['证券代码'] || '').toString();
        const name = (item.name || item.名称 || item['证券简称'] || '').toString();
        if (!code && !name) continue;
        const market = code ? this.inferMarket(code) : (name ? 'CN' : 'US');
        const codeLc = code.toLowerCase();
        const nameLc = name.toLowerCase();
        if ((code && codeLc.includes(q)) || (name && nameLc.includes(q))) {
          results.push({
            symbol: code || name,
            name: name || code || q,
            type: 'stock',
            exchange: this.getExchangeName(market),
          });
        }
        if (results.length >= 20) break;
      }
      return results.slice(0, 20);
    } catch (error) {
      console.error('AkShare search failed:', error);
      return [];
    }
  }

  async getCompanyInfo(symbol: string, market: Market): Promise<CompanyInfo> {
    try {
      // 优先从spot列表中取名称等基础信息，保证最小可用
      const list = await this.fetchSpotList(market);
      const formatted = this.convertSymbol(symbol, market);
      const row = this.findRowBySymbol(list, formatted);
      const name = (row?.name || row?.名称 || symbol) as string;
      return {
        symbol,
        name,
        description: '',
        sector: '',
        industry: '',
        country: this.getCountry(market),
        website: '',
        ceo: '',
        employees: undefined,
        marketCap: row?.总市值 ? this.toNumber(row.总市值) : undefined,
      };
    } catch (error) {
      console.error(`AkShare failed to get company info for ${symbol}:`, error);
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

  // 现货与历史的函数候选（按市场）
  private getSpotFnCandidates(market: Market): string[] {
    switch (market) {
      case 'CN': return ['stock_zh_a_spot_em', 'stock_zh_a_spot'];
      case 'HK': return ['stock_hk_spot_em', 'stock_hk_spot', 'stock_hk_main_board_spot_em'];
      case 'US': return ['stock_us_spot_em', 'stock_us_spot_sina', 'stock_us_spot'];
      default: return ['stock_zh_a_spot_em'];
    }
  }

  private getHistoricalFnCandidates(market: Market): string[] {
    switch (market) {
      case 'CN': return ['stock_zh_a_hist'];
      case 'HK': return ['stock_hk_hist', 'stock_hk_hist_em', 'stock_hk_hist_sina'];
      case 'US': return ['stock_us_hist', 'stock_us_hist_em', 'stock_us_hist_sina'];
      default: return ['stock_zh_a_hist'];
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
    // AkShare 历史数据常见周期映射（REST桥接通常接受 daily/week/month）
    switch (range) {
      case '1d':
      case '5d':
      case '1mo':
      case '3mo':
      case '6mo':
      case '1y':
      case '5y':
        return 'daily';
      default:
        return 'daily';
    }
  }

  // 根据 TimeRange 生成起始日期（YYYYMMDD），尽量覆盖常见区间
  private computeStartDate(range: TimeRange): string | null {
    const now = new Date();
    let days = 30;
    switch (range) {
      case '1d': days = 1; break;
      case '5d': days = 5; break;
      case '1mo': days = 30; break;
      case '3mo': days = 90; break;
      case '6mo': days = 180; break;
      case '1y': days = 365; break;
      case '5y': days = 5 * 365; break;
      default: days = 30; break;
    }
    const start = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
    const yyyy = start.getFullYear();
    const mm = String(start.getMonth() + 1).padStart(2, '0');
    const dd = String(start.getDate()).padStart(2, '0');
    return `${yyyy}${mm}${dd}`;
  }

  private parseSpotRow(row: any, symbol: string, market: Market): StockQuote {
    // 针对AkShare常见现货列表字段进行解析
    const price = this.toNumber(row.最新价 ?? row.现价 ?? row.current_price ?? row.price);
    const change = this.toNumber(row.涨跌额 ?? row.change);
    const changePercent = this.toNumber(row.涨跌幅 ?? row.change_percent);
    const volume = this.toNumber(row.成交量 ?? row.volume, true);
    const high = this.toNumber(row.最高 ?? row.high, false, price);
    const low = this.toNumber(row.最低 ?? row.low, false, price);
    const open = this.toNumber(row.今开 ?? row.open, false, price);
    const previousClose = this.toNumber(row.昨收 ?? row.pre_close ?? row.previous_close, false, price);

    return {
      symbol,
      market,
      name: (row.名称 ?? row.name ?? symbol) as string,
      price,
      change,
      changePercent,
      volume,
      high,
      low,
      open,
      previousClose,
      marketCap: row.总市值 ? this.toNumber(row.总市值) : undefined,
      timestamp: Date.now(),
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

  // ===== 私有工具方法 =====
  // 将未知类型转为数字
  private toNumber(value: any, integerOnly: boolean = false, fallback: number = 0): number {
    if (value === null || value === undefined || value === '') return fallback;
    const n = Number(value);
    if (Number.isNaN(n)) return fallback;
    return integerOnly ? Math.trunc(n) : n;
  }

  // 选择应搜索的市场，用于search优化
  private pickMarketsByQuery(q: string): Market[] {
    if (/^[0-9]+$/.test(q)) {
      // 纯数字：优先CN/HK
      return ['CN', 'HK'];
    }
    if (/^[a-z]+$/.test(q)) {
      // 纯字母：优先US
      return ['US'];
    }
    return ['CN', 'HK', 'US'];
  }

  // 生成 /api/public/{fn}?query 的URL
  private buildPublicUrl(fnName: string, query?: string): string {
    const base = this.baseUrl.replace(/\/+$/, '');
    const fn = fnName.replace(/^\/+/, '');
    return query && query.length > 0 ? `${base}/api/public/${fn}?${query}` : `${base}/api/public/${fn}`;
  }

  // 统一fetch JSON，带缓存
  private async fetchJson(url: string, ttlMs: number = 15_000): Promise<any> {
    const now = Date.now();
    const cached = this.cache.get(url);
    if (cached && cached.expiresAt > now) {
      return cached.data;
    }

    const resp = await fetch(url, { method: 'GET', headers: { 'Content-Type': 'application/json' } });
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status}`);
    }
    const data = await resp.json();
    this.cache.set(url, { expiresAt: now + ttlMs, data });
    return data;
  }

  // 通过函数候选依次请求 /api/public/{fn}
  private async fetchPublicWithFallback(fnCandidates: string[], query?: string, ttlMs: number = 10_000): Promise<any> {
    const errors: string[] = [];
    for (const fn of fnCandidates) {
      const url = this.buildPublicUrl(fn, query);
      try {
        return await this.fetchJson(url, ttlMs);
      } catch (e: any) {
        errors.push(`${fn}: ${e?.message || e}`);
      }
    }
    throw new Error(`All candidates failed: ${errors.join(' | ')}`);
  }

  // 拉取现货列表，带短期缓存
  private async fetchSpotList(market: Market): Promise<any[]> {
    const fns = this.getSpotFnCandidates(market);
    const payload = await this.fetchPublicWithFallback(fns, undefined, 5_000);
    const list: any[] = Array.isArray(payload) ? payload : (payload?.data && Array.isArray(payload.data) ? payload.data : []);
    return list;
  }

  private findRowBySymbol(list: any[], symbol: string): any | null {
    const normalized = symbol.toString();
    for (const item of list) {
      const code = (item.code || item.代码 || '').toString();
      if (!code) continue;
      const normItem = this.convertSymbol(code, this.inferMarket(code));
      if (normItem === normalized) return item;
    }
    return null;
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
      case 'US': return 'United States';
      case 'HK': return 'Hong Kong';
      case 'CN': return 'China';
      default: return 'Unknown';
    }
  }
}
