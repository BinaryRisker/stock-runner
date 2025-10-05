/**
 * Memory Cache Provider
 * MVP implementation using node-cache
 */

import NodeCache from 'node-cache';
import { ICacheProvider } from './index';
import { CacheStats } from './types';

export class MemoryCacheProvider implements ICacheProvider {
  private cache: NodeCache;

  constructor(defaultTTL: number = 300) {
    this.cache = new NodeCache({
      stdTTL: defaultTTL,        // Default TTL: 5 minutes
      checkperiod: 60,            // Check for expired keys every 60 seconds
      useClones: false,           // Performance optimization
      deleteOnExpire: true,
    });

    console.log(`✅ Memory cache initialized (TTL: ${defaultTTL}s)`);
  }

  async get<T>(key: string): Promise<T | null> {
    const value = this.cache.get<T>(key);
    return value !== undefined ? value : null;
  }

  async set<T>(key: string, value: T, ttl?: number): Promise<void> {
    if (ttl !== undefined) {
      this.cache.set(key, value, ttl);
    } else {
      this.cache.set(key, value);
    }
  }

  async del(key: string): Promise<void> {
    this.cache.del(key);
  }

  async exists(key: string): Promise<boolean> {
    return this.cache.has(key);
  }

  async mget<T>(keys: string[]): Promise<(T | null)[]> {
    return keys.map(key => {
      const value = this.cache.get<T>(key);
      return value !== undefined ? value : null;
    });
  }

  async mset<T>(entries: Array<[string, T, number?]>): Promise<void> {
    entries.forEach(([key, value, ttl]) => {
      this.set(key, value, ttl);
    });
  }

  async flush(): Promise<void> {
    this.cache.flushAll();
  }

  async keys(pattern?: string): Promise<string[]> {
    const allKeys = this.cache.keys();

    if (!pattern) {
      return allKeys;
    }

    // Simple wildcard matching (e.g., "stock:*" => /^stock:.*$/)
    const regex = new RegExp('^' + pattern.replace(/\*/g, '.*') + '$');
    return allKeys.filter(key => regex.test(key));
  }

  async stats(): Promise<CacheStats> {
    const stats = this.cache.getStats();
    return {
      hits: stats.hits,
      misses: stats.misses,
      keys: stats.keys,
    };
  }
}
