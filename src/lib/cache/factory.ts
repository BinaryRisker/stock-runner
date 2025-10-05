/**
 * Cache Factory
 * Creates cache provider based on environment configuration
 * Supports switching from node-cache to Redis
 */

import { ICacheProvider } from './index';
import { MemoryCacheProvider } from './memory';
// Future: import { RedisCacheProvider } from './redis';

/**
 * Create cache provider instance
 * Switch between Memory (MVP) and Redis (Production) via env variable
 */
export function createCache(): ICacheProvider {
  const cacheType = process.env.CACHE_TYPE || 'memory';
  const defaultTTL = parseInt(process.env.CACHE_TTL || '300', 10);

  switch (cacheType) {
    case 'memory':
      return new MemoryCacheProvider(defaultTTL);

    // Uncomment when migrating to Redis:
    // case 'redis':
    //   return new RedisCacheProvider({
    //     host: process.env.REDIS_HOST || 'localhost',
    //     port: parseInt(process.env.REDIS_PORT || '6379', 10),
    //     password: process.env.REDIS_PASSWORD,
    //     db: parseInt(process.env.REDIS_DB || '0', 10),
    //   });

    default:
      throw new Error(`Unsupported cache type: ${cacheType}`);
  }
}

// Singleton instance
let cacheInstance: ICacheProvider | null = null;

/**
 * Get or create cache instance
 */
export function getCache(): ICacheProvider {
  if (!cacheInstance) {
    cacheInstance = createCache();
  }
  return cacheInstance;
}
