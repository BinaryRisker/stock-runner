/**
 * Cache Types
 * Type definitions for cache operations
 */

export interface CacheOptions {
  ttl?: number;  // Time to live in seconds
}

export interface CacheStats {
  hits: number;
  misses: number;
  keys: number;
}
