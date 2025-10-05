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

    // Fetch from data provider
    const provider = getStockDataProvider();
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
