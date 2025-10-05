/**
 * Stock Quote API Route
 * GET /api/stocks/quote?symbol=AAPL&market=US
 */

import { NextRequest, NextResponse } from 'next/server';
import { getStockDataProvider } from '@/lib/data-provider/factory';
import { getCache } from '@/lib/cache/factory';
import { Market } from '@/types/stock';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const symbol = searchParams.get('symbol');
    const market = (searchParams.get('market') || 'US') as Market;

    if (!symbol) {
      return NextResponse.json(
        { error: 'Symbol parameter is required' },
        { status: 400 }
      );
    }

    if (!['US', 'HK', 'CN'].includes(market)) {
      return NextResponse.json(
        { error: 'Market must be US, HK, or CN' },
        { status: 400 }
      );
    }

    const cache = getCache();
    const cacheKey = `quote:${market}:${symbol}`;

    // Check cache first
    const cached = await cache.get(cacheKey);
    if (cached) {
      return NextResponse.json({
        ...cached,
        cached: true,
      });
    }

    // 基于设置中的数据源优先级动态选择提供者
    let preferences: { US?: string[]; HK?: string[]; CN?: string[] } | undefined;
    try {
      const raw = request.headers.get('x-stockrunner-preference');
      if (raw) {
        const pref = JSON.parse(raw);
        preferences = {
          US: pref?.US || pref?.intl,
          HK: pref?.HK || pref?.intl,
          CN: pref?.CN || pref?.cn
        };
      }
    } catch {}

    // Fetch from data provider
    const provider = getStockDataProvider(preferences);
    const quote = await provider.getQuote(symbol, market);

    // Cache for 5 seconds (real-time data)
    await cache.set(cacheKey, quote, 5);

    return NextResponse.json({
      ...quote,
      cached: false,
    });
  } catch (error: any) {
    console.error('Error fetching stock quote:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch stock quote' },
      { status: 500 }
    );
  }
}
