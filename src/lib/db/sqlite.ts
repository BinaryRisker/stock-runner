/**
 * SQLite Database Provider
 * MVP implementation using Prisma + SQLite
 */

import { PrismaClient } from '@prisma/client';
import { IDatabaseProvider } from './index';
import prisma from './prisma';

export class SQLiteProvider implements IDatabaseProvider {
  private client: PrismaClient;

  constructor() {
    this.client = prisma;
  }

  async connect(): Promise<void> {
    try {
      await this.client.$connect();
      console.log('✅ SQLite database connected');
    } catch (error) {
      console.error('❌ Failed to connect to SQLite:', error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    try {
      await this.client.$disconnect();
      console.log('✅ SQLite database disconnected');
    } catch (error) {
      console.error('❌ Failed to disconnect from SQLite:', error);
      throw error;
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      await this.client.$queryRaw`SELECT 1`;
      return true;
    } catch (error) {
      console.error('❌ SQLite health check failed:', error);
      return false;
    }
  }

  async transaction<T>(fn: () => Promise<T>): Promise<T> {
    return this.client.$transaction(async () => {
      return fn();
    });
  }

  getClient(): PrismaClient {
    return this.client;
  }
}
