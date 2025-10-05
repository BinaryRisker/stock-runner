/**
 * Database Provider Interface
 * Abstraction layer to support switching from SQLite to PostgreSQL
 */

/**
 * Database Provider Interface
 * Supports migration from SQLite to PostgreSQL without code changes
 */
export interface IDatabaseProvider {
  /**
   * Connect to the database
   */
  connect(): Promise<void>;

  /**
   * Disconnect from the database
   */
  disconnect(): Promise<void>;

  /**
   * Check database health
   */
  healthCheck(): Promise<boolean>;

  /**
   * Execute a transaction
   */
  transaction<T>(fn: () => Promise<T>): Promise<T>;

  /**
   * Get the underlying database client
   * For Prisma, this returns PrismaClient
   */
  getClient(): any;
}

/**
 * Generic Repository Interface
 * Base interface for data access operations
 */
export interface IRepository<T> {
  findById(id: number): Promise<T | null>;
  findMany(where?: any): Promise<T[]>;
  create(data: Partial<T>): Promise<T>;
  update(id: number, data: Partial<T>): Promise<T>;
  delete(id: number): Promise<void>;
}

// Export implementations
export { SQLiteProvider } from './sqlite';
export { createDatabase } from './factory';
