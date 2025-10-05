/**
 * Stock Search API Route
 * GET /api/stocks/search?q=Apple
 */

import { NextRequest, NextResponse } from 'next/server';
import { getStockDataProvider } from '@/lib/data-provider/factory';
import { getCache } from '@/lib/cache/factory';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');

    if (!query || query.trim().length === 0) {
      return NextResponse.json(
        { error: 'Query parameter (q) is required' },
        { status: 400 }
      );
    }

    const cache = getCache();
    const cacheKey = `search:${query.toLowerCase()}`;

    // Check cache
    const cached = await cache.get(cacheKey);
    if (cached) {
      return NextResponse.json({
        query,
        results: cached,
        cached: true,
      });
    }

    // Search via provider
    const provider = getStockDataProvider();
    const results = await provider.search(query);

    // Cache for 1 hour
    await cache.set(cacheKey, results, 3600);

    return NextResponse.json({
      query,
      results,
      cached: false,
    });
  } catch (error: any) {
    console.error('Error searching stocks:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to search stocks' },
      { status: 500 }
    );
  }
}
