/**
 * Stock History API Route
 * GET /api/stocks/history?symbol=AAPL&market=US&range=1mo&interval=1d
 */

import { NextRequest, NextResponse } from 'next/server';
import { getStockDataProvider } from '@/lib/data-provider/factory';
import { getCache } from '@/lib/cache/factory';
import { Market, TimeRange, TimeInterval } from '@/lib/data-provider/types';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const symbol = searchParams.get('symbol');
    const market = (searchParams.get('market') || 'US') as Market;
    const range = (searchParams.get('range') || '1mo') as TimeRange;
    const interval = (searchParams.get('interval') || '1d') as TimeInterval;

    if (!symbol) {
      return NextResponse.json(
        { error: 'Symbol parameter is required' },
        { status: 400 }
      );
    }

    const cache = getCache();
    const cacheKey = `history:${market}:${symbol}:${range}:${interval}`;

    // Check cache (longer TTL for historical data)
    const cached = await cache.get(cacheKey);
    if (cached) {
      return NextResponse.json({
        symbol,
        market,
        range,
        interval,
        data: cached,
        cached: true,
      });
    }

    // Fetch from data provider
    const provider = getStockDataProvider();
    const data = await provider.getHistoricalData(symbol, market, range, interval);

    // Cache for 5 minutes (historical data doesn't change frequently)
    await cache.set(cacheKey, data, 300);

    return NextResponse.json({
      symbol,
      market,
      range,
      interval,
      data,
      cached: false,
    });
  } catch (error: any) {
    console.error('Error fetching stock history:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch stock history' },
      { status: 500 }
    );
  }
}
