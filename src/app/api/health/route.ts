/**
 * Health Check API Route
 * GET /api/health - Check system health
 */

import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db/factory';
import { getCache } from '@/lib/cache/factory';

export async function GET(request: NextRequest) {
  try {
    const health = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      services: {
        database: false,
        cache: false,
        ai: false,
      },
      config: {
        databaseType: process.env.DATABASE_TYPE || 'sqlite',
        cacheType: process.env.CACHE_TYPE || 'memory',
        dataProvider: process.env.STOCK_DATA_PROVIDER || 'yahoo',
        aiEnabled: process.env.ENABLE_AI_CHAT === 'true',
      },
    };

    // Check database
    try {
      const db = getDatabase();
      health.services.database = await db.healthCheck();
    } catch (error) {
      console.error('Database health check failed:', error);
      health.services.database = false;
    }

    // Check cache
    try {
      const cache = getCache();
      await cache.set('health:check', 'ok', 10);
      const value = await cache.get('health:check');
      health.services.cache = value === 'ok';
      await cache.del('health:check');
    } catch (error) {
      console.error('Cache health check failed:', error);
      health.services.cache = false;
    }

    // Check AI
    health.services.ai = !!(process.env.OPENAI_API_KEY && process.env.ENABLE_AI_CHAT === 'true');

    // Overall status
    const allHealthy = Object.values(health.services).every(s => s === true);
    health.status = allHealthy ? 'healthy' : 'degraded';

    return NextResponse.json(health, {
      status: allHealthy ? 200 : 503,
    });
  } catch (error: any) {
    console.error('Health check error:', error);
    return NextResponse.json(
      {
        status: 'unhealthy',
        error: error.message,
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}
