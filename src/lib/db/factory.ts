/**
 * Database Factory
 * Creates database provider based on environment configuration
 * Supports switching from SQLite to PostgreSQL
 */

import { IDatabaseProvider } from './index';
import { SQLiteProvider } from './sqlite';
// Future: import { PostgreSQLProvider } from './postgresql';

/**
 * Create database provider instance
 * Switch between SQLite (MVP) and PostgreSQL (Production) via env variable
 */
export function createDatabase(): IDatabaseProvider {
  const dbType = process.env.DATABASE_TYPE || 'sqlite';

  switch (dbType) {
    case 'sqlite':
      return new SQLiteProvider();

    // Uncomment when migrating to PostgreSQL:
    // case 'postgresql':
    //   return new PostgreSQLProvider();

    default:
      throw new Error(`Unsupported database type: ${dbType}`);
  }
}

// Singleton instance
let dbInstance: IDatabaseProvider | null = null;

/**
 * Get or create database instance
 */
export function getDatabase(): IDatabaseProvider {
  if (!dbInstance) {
    dbInstance = createDatabase();
  }
  return dbInstance;
}
