/**
 * Cache Provider Interface
 * Abstraction layer to support switching from node-cache to Redis
 */

import { CacheStats } from './types';

/**
 * Cache Provider Interface
 * Supports migration from node-cache (MVP) to Redis (Production)
 */
export interface ICacheProvider {
  /**
   * Get value by key
   */
  get<T>(key: string): Promise<T | null>;

  /**
   * Set value with optional TTL
   */
  set<T>(key: string, value: T, ttl?: number): Promise<void>;

  /**
   * Delete key
   */
  del(key: string): Promise<void>;

  /**
   * Check if key exists
   */
  exists(key: string): Promise<boolean>;

  /**
   * Get multiple values
   */
  mget<T>(keys: string[]): Promise<(T | null)[]>;

  /**
   * Set multiple values
   */
  mset<T>(entries: Array<[string, T, number?]>): Promise<void>;

  /**
   * Clear all cache
   */
  flush(): Promise<void>;

  /**
   * Get all keys matching pattern
   */
  keys(pattern?: string): Promise<string[]>;

  /**
   * Get cache statistics
   */
  stats(): Promise<CacheStats>;
}

// Export implementations
export { MemoryCacheProvider } from './memory';
export { createCache } from './factory';
export type { CacheStats } from './types';
