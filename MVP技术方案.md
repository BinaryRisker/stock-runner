# 全球股票分析智能体 - MVP 技术方案

## 1. MVP 目标与范围

### 1.1 核心目标
快速验证产品核心价值,在 6 周内交付可用的 MVP 版本,包含:
- 实时股票行情查询(美股/港股/A股)
- 自选股管理
- 基础价格预警
- AI 智能对话分析
- PC Web 端访问

### 1.2 技术原则
- **轻量化**: 使用 SQLite 替代 PostgreSQL,node-cache 替代 Redis
- **单体应用**: Next.js 全栈应用,避免微服务复杂度
- **扩展性**: 通过接口抽象,预留切换到生产级中间件的扩展点
- **快速迭代**: 优先功能实现,后续优化性能

---

## 2. 技术架构

### 2.1 技术栈选型

#### 前端
```yaml
框架: Next.js 15 (App Router)
语言: TypeScript 5.6
UI组件: Shadcn UI + Radix UI
样式: Tailwind CSS 3.4
状态管理: Zustand 5.0
图表: lightweight-charts (TradingView)
请求库: @tanstack/react-query + axios
```

#### 后端 (Next.js API Routes)
```yaml
运行时: Node.js 20 + TypeScript
API: Next.js API Routes (不使用独立 NestJS)
数据库: SQLite3 + Prisma ORM
缓存: node-cache (内存缓存)
数据源: yahoofinance2 (Yahoo Finance API)
定时任务: node-cron
```

#### AI Agent
```yaml
LLM: OpenAI GPT-4o-mini / DeepSeek
框架: LangChain.js + LangGraph
Embedding: 暂不使用 Vector DB,直接对话
Memory: 基于 SQLite 存储对话历史
```

#### 开发工具
```yaml
包管理: pnpm
代码质量: ESLint + Prettier
Git Hooks: Husky + lint-staged
```

---

### 2.2 项目结构

```
stock-runner/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── (routes)/
│   │   │   ├── page.tsx             # 首页 - 自选股列表
│   │   │   ├── stock/
│   │   │   │   └── [symbol]/
│   │   │   │       └── page.tsx     # 股票详情页
│   │   │   ├── chat/
│   │   │   │   └── page.tsx         # AI 对话页
│   │   │   └── settings/
│   │   │       └── page.tsx         # 设置页面
│   │   ├── api/                      # API Routes
│   │   │   ├── stocks/
│   │   │   │   ├── quote/route.ts   # 获取实时行情
│   │   │   │   ├── history/route.ts # 获取历史数据
│   │   │   │   └── search/route.ts  # 搜索股票
│   │   │   ├── watchlist/
│   │   │   │   └── route.ts         # 自选股 CRUD
│   │   │   ├── alerts/
│   │   │   │   └── route.ts         # 预警 CRUD
│   │   │   └── ai/
│   │   │       ├── chat/route.ts    # AI 对话
│   │   │       └── analyze/route.ts # AI 分析股票
│   │   ├── layout.tsx                # 根布局
│   │   └── globals.css               # 全局样式
│   ├── components/                   # React 组件
│   │   ├── ui/                      # Shadcn UI 组件
│   │   ├── stock/
│   │   │   ├── StockChart.tsx       # K线图组件
│   │   │   ├── StockCard.tsx        # 股票卡片
│   │   │   └── StockList.tsx        # 股票列表
│   │   ├── watchlist/
│   │   │   └── WatchlistManager.tsx # 自选股管理
│   │   ├── alert/
│   │   │   └── AlertForm.tsx        # 预警设置表单
│   │   └── chat/
│   │       ├── ChatInterface.tsx    # AI 对话界面
│   │       └── MessageBubble.tsx    # 消息气泡
│   ├── lib/                          # 核心库(扩展点)
│   │   ├── db/                      # 数据库层
│   │   │   ├── index.ts             # 数据库接口定义
│   │   │   ├── sqlite.ts            # SQLite 实现
│   │   │   └── prisma.ts            # Prisma Client
│   │   ├── cache/                   # 缓存层
│   │   │   ├── index.ts             # 缓存接口定义
│   │   │   ├── memory.ts            # node-cache 实现
│   │   │   └── types.ts             # 缓存类型定义
│   │   ├── data-provider/           # 数据源层
│   │   │   ├── index.ts             # 数据源接口定义
│   │   │   ├── yahoo.ts             # Yahoo Finance 实现
│   │   │   └── types.ts             # 股票数据类型
│   │   ├── ai/                      # AI Agent 层
│   │   │   ├── agents/
│   │   │   │   ├── data-analyst.ts  # 数据分析师
│   │   │   │   └── tech-analyst.ts  # 技术分析师
│   │   │   ├── tools/               # LangChain Tools
│   │   │   │   ├── stock-quote.ts
│   │   │   │   └── technical-indicator.ts
│   │   │   ├── prompts/             # Prompt 模板
│   │   │   │   └── templates.ts
│   │   │   └── index.ts             # AI 服务入口
│   │   ├── alerts/                  # 预警引擎
│   │   │   ├── engine.ts            # 预警检查引擎
│   │   │   └── notifier.ts          # 通知发送器
│   │   └── utils/                   # 工具函数
│   │       ├── technical.ts         # 技术指标计算
│   │       └── format.ts            # 数据格式化
│   ├── types/                        # TypeScript 类型
│   │   ├── stock.ts
│   │   ├── alert.ts
│   │   └── ai.ts
│   └── hooks/                        # React Hooks
│       ├── useStockQuote.ts
│       ├── useWatchlist.ts
│       └── useAlerts.ts
├── prisma/
│   ├── schema.prisma                 # Prisma Schema
│   └── migrations/                   # 数据库迁移
├── public/
├── package.json
├── next.config.ts
├── tsconfig.json
├── tailwind.config.ts
└── .env.local                        # 环境变量
```

---

## 3. 核心模块设计

### 3.1 数据库层(扩展点)

#### 接口定义 (src/lib/db/index.ts)
```typescript
/**
 * 数据库提供者接口
 * 支持从 SQLite 切换到 PostgreSQL
 */
export interface IDatabaseProvider {
  // 初始化连接
  connect(): Promise<void>;
  disconnect(): Promise<void>;

  // 健康检查
  healthCheck(): Promise<boolean>;

  // 事务支持
  transaction<T>(fn: () => Promise<T>): Promise<T>;
}

/**
 * 数据仓库基类
 */
export interface IRepository<T> {
  findById(id: number): Promise<T | null>;
  findMany(where?: any): Promise<T[]>;
  create(data: Partial<T>): Promise<T>;
  update(id: number, data: Partial<T>): Promise<T>;
  delete(id: number): Promise<void>;
}

// 导出当前实现
export { SQLiteProvider } from './sqlite';
export { createDatabase } from './factory';
```

#### SQLite 实现 (src/lib/db/sqlite.ts)
```typescript
import { PrismaClient } from '@prisma/client';
import { IDatabaseProvider } from './index';

export class SQLiteProvider implements IDatabaseProvider {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient({
      datasources: {
        db: {
          url: 'file:./data/stock-runner.db'
        }
      }
    });
  }

  async connect(): Promise<void> {
    await this.prisma.$connect();
  }

  async disconnect(): Promise<void> {
    await this.prisma.$disconnect();
  }

  async healthCheck(): Promise<boolean> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return true;
    } catch {
      return false;
    }
  }

  async transaction<T>(fn: () => Promise<T>): Promise<T> {
    return this.prisma.$transaction(async () => fn());
  }

  // Prisma Client 访问器
  get client() {
    return this.prisma;
  }
}
```

#### 工厂模式(便于切换)
```typescript
// src/lib/db/factory.ts
import { IDatabaseProvider } from './index';
import { SQLiteProvider } from './sqlite';
// 未来可导入: import { PostgreSQLProvider } from './postgresql';

export function createDatabase(): IDatabaseProvider {
  const dbType = process.env.DATABASE_TYPE || 'sqlite';

  switch (dbType) {
    case 'sqlite':
      return new SQLiteProvider();
    // case 'postgresql':
    //   return new PostgreSQLProvider();
    default:
      throw new Error(`Unsupported database type: ${dbType}`);
  }
}
```

---

### 3.2 缓存层(扩展点)

#### 接口定义 (src/lib/cache/index.ts)
```typescript
/**
 * 缓存提供者接口
 * 支持从 node-cache 切换到 Redis
 */
export interface ICacheProvider {
  // 基础操作
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T, ttl?: number): Promise<void>;
  del(key: string): Promise<void>;
  exists(key: string): Promise<boolean>;

  // 批量操作
  mget<T>(keys: string[]): Promise<(T | null)[]>;
  mset<T>(entries: Array<[string, T, number?]>): Promise<void>;

  // 清理
  flush(): Promise<void>;

  // 统计
  keys(pattern?: string): Promise<string[]>;
}

export { MemoryCacheProvider } from './memory';
export { createCache } from './factory';
```

#### node-cache 实现 (src/lib/cache/memory.ts)
```typescript
import NodeCache from 'node-cache';
import { ICacheProvider } from './index';

export class MemoryCacheProvider implements ICacheProvider {
  private cache: NodeCache;

  constructor(defaultTTL: number = 300) {
    this.cache = new NodeCache({
      stdTTL: defaultTTL,
      checkperiod: 60,
      useClones: false
    });
  }

  async get<T>(key: string): Promise<T | null> {
    const value = this.cache.get<T>(key);
    return value ?? null;
  }

  async set<T>(key: string, value: T, ttl?: number): Promise<void> {
    if (ttl) {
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
    return keys.map(key => this.cache.get<T>(key) ?? null);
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
    if (!pattern) return allKeys;

    // 简单的通配符匹配
    const regex = new RegExp(pattern.replace('*', '.*'));
    return allKeys.filter(key => regex.test(key));
  }
}
```

#### 工厂模式
```typescript
// src/lib/cache/factory.ts
import { ICacheProvider } from './index';
import { MemoryCacheProvider } from './memory';
// 未来: import { RedisCacheProvider } from './redis';

export function createCache(): ICacheProvider {
  const cacheType = process.env.CACHE_TYPE || 'memory';

  switch (cacheType) {
    case 'memory':
      return new MemoryCacheProvider(300); // 默认 5 分钟 TTL
    // case 'redis':
    //   return new RedisCacheProvider({
    //     host: process.env.REDIS_HOST,
    //     port: parseInt(process.env.REDIS_PORT || '6379')
    //   });
    default:
      throw new Error(`Unsupported cache type: ${cacheType}`);
  }
}
```

---

### 3.3 数据源层(扩展点)

#### 接口定义 (src/lib/data-provider/index.ts)
```typescript
import { StockQuote, OHLCData, StockSearchResult } from './types';

/**
 * 股票数据提供者接口
 * 支持从 Yahoo Finance 切换到 Finnhub/AllTick 等
 */
export interface IStockDataProvider {
  // 实时行情
  getQuote(symbol: string, market: 'US' | 'HK' | 'CN'): Promise<StockQuote>;

  // 批量行情
  getQuotes(symbols: string[], market: 'US' | 'HK' | 'CN'): Promise<StockQuote[]>;

  // 历史数据
  getHistoricalData(
    symbol: string,
    market: 'US' | 'HK' | 'CN',
    range: '1d' | '5d' | '1mo' | '3mo' | '6mo' | '1y' | '5y',
    interval?: '1m' | '5m' | '15m' | '1h' | '1d' | '1wk' | '1mo'
  ): Promise<OHLCData[]>;

  // 搜索股票
  search(query: string): Promise<StockSearchResult[]>;

  // 公司基本信息
  getCompanyInfo(symbol: string, market: 'US' | 'HK' | 'CN'): Promise<any>;
}

export { YahooFinanceProvider } from './yahoo';
export { createStockDataProvider } from './factory';
```

#### Yahoo Finance 实现 (src/lib/data-provider/yahoo.ts)
```typescript
import yahooFinance from 'yahoofinance2';
import { IStockDataProvider } from './index';
import { StockQuote, OHLCData, StockSearchResult } from './types';

export class YahooFinanceProvider implements IStockDataProvider {

  // 符号格式转换
  private formatSymbol(symbol: string, market: 'US' | 'HK' | 'CN'): string {
    switch (market) {
      case 'US':
        return symbol; // AAPL
      case 'HK':
        return `${symbol}.HK`; // 0700.HK
      case 'CN':
        // A股需要后缀 .SS (上交所) 或 .SZ (深交所)
        return symbol.startsWith('6') ? `${symbol}.SS` : `${symbol}.SZ`;
      default:
        return symbol;
    }
  }

  async getQuote(symbol: string, market: 'US' | 'HK' | 'CN'): Promise<StockQuote> {
    const formattedSymbol = this.formatSymbol(symbol, market);

    const result = await yahooFinance.quote(formattedSymbol);

    return {
      symbol: symbol,
      market: market,
      name: result.longName || result.shortName || symbol,
      price: result.regularMarketPrice || 0,
      change: result.regularMarketChange || 0,
      changePercent: result.regularMarketChangePercent || 0,
      volume: result.regularMarketVolume || 0,
      marketCap: result.marketCap || 0,
      high: result.regularMarketDayHigh || 0,
      low: result.regularMarketDayLow || 0,
      open: result.regularMarketOpen || 0,
      previousClose: result.regularMarketPreviousClose || 0,
      timestamp: Date.now()
    };
  }

  async getQuotes(symbols: string[], market: 'US' | 'HK' | 'CN'): Promise<StockQuote[]> {
    const promises = symbols.map(symbol => this.getQuote(symbol, market));
    return Promise.all(promises);
  }

  async getHistoricalData(
    symbol: string,
    market: 'US' | 'HK' | 'CN',
    range: '1d' | '5d' | '1mo' | '3mo' | '6mo' | '1y' | '5y',
    interval: '1m' | '5m' | '15m' | '1h' | '1d' | '1wk' | '1mo' = '1d'
  ): Promise<OHLCData[]> {
    const formattedSymbol = this.formatSymbol(symbol, market);

    const result = await yahooFinance.chart(formattedSymbol, {
      period1: this.getPeriod1(range),
      interval: interval
    });

    return result.quotes.map(quote => ({
      time: quote.date.getTime() / 1000, // Unix timestamp in seconds
      open: quote.open || 0,
      high: quote.high || 0,
      low: quote.low || 0,
      close: quote.close || 0,
      volume: quote.volume || 0
    }));
  }

  async search(query: string): Promise<StockSearchResult[]> {
    const results = await yahooFinance.search(query);

    return results.quotes.slice(0, 10).map(quote => ({
      symbol: quote.symbol,
      name: quote.longname || quote.shortname || quote.symbol,
      type: quote.quoteType || 'EQUITY',
      exchange: quote.exchange || ''
    }));
  }

  async getCompanyInfo(symbol: string, market: 'US' | 'HK' | 'CN'): Promise<any> {
    const formattedSymbol = this.formatSymbol(symbol, market);
    return yahooFinance.quoteSummary(formattedSymbol, {
      modules: ['summaryProfile', 'financialData', 'defaultKeyStatistics']
    });
  }

  private getPeriod1(range: string): string {
    const now = new Date();
    switch (range) {
      case '1d': return new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString();
      case '5d': return new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString();
      case '1mo': return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
      case '3mo': return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000).toISOString();
      case '6mo': return new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000).toISOString();
      case '1y': return new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000).toISOString();
      case '5y': return new Date(now.getTime() - 5 * 365 * 24 * 60 * 60 * 1000).toISOString();
      default: return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
    }
  }
}
```

---

### 3.4 AI Agent 层

#### 技术分析师 Agent (src/lib/ai/agents/tech-analyst.ts)
```typescript
import { ChatOpenAI } from '@langchain/openai';
import { createReactAgent } from '@langchain/langgraph/prebuilt';
import { StockQuoteTool, TechnicalIndicatorTool } from '../tools';
import { TECHNICAL_ANALYST_PROMPT } from '../prompts/templates';

export async function createTechnicalAnalystAgent() {
  const llm = new ChatOpenAI({
    modelName: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    temperature: 0.3,
    apiKey: process.env.OPENAI_API_KEY
  });

  const tools = [
    new StockQuoteTool(),
    new TechnicalIndicatorTool()
  ];

  return createReactAgent({
    llm,
    tools,
    systemMessage: TECHNICAL_ANALYST_PROMPT
  });
}

export async function analyzeTechnical(symbol: string, market: string) {
  const agent = await createTechnicalAnalystAgent();

  const result = await agent.invoke({
    input: `请分析 ${market} 市场的 ${symbol} 股票技术面`
  });

  return result.output;
}
```

---

## 4. Prisma Schema 设计

```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

// 用户表
model User {
  id        Int      @id @default(autoincrement())
  email     String   @unique
  name      String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  watchlists Watchlist[]
  alerts     Alert[]
  chatHistories ChatHistory[]
}

// 自选股表
model Watchlist {
  id          Int      @id @default(autoincrement())
  userId      Int
  symbol      String
  market      String   // US, HK, CN
  groupName   String?  // 分组名称
  addedAt     DateTime @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([userId, symbol, market])
  @@index([userId])
}

// 预警表
model Alert {
  id          Int      @id @default(autoincrement())
  userId      Int
  symbol      String
  market      String
  alertType   String   // price, change_percent, technical
  condition   String   // JSON string: {"operator": ">=", "value": 150}
  isActive    Boolean  @default(true)
  triggeredAt DateTime?
  createdAt   DateTime @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, isActive])
}

// AI 对话历史
model ChatHistory {
  id        Int      @id @default(autoincrement())
  userId    Int
  role      String   // user, assistant, system
  content   String
  metadata  String?  // JSON string for additional data
  createdAt DateTime @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, createdAt])
}

// 股票基础信息缓存
model StockInfo {
  id          Int      @id @default(autoincrement())
  symbol      String
  market      String
  name        String
  exchange    String?
  sector      String?
  industry    String?
  description String?
  updatedAt   DateTime @updatedAt

  @@unique([symbol, market])
  @@index([symbol])
}
```

---

## 5. 环境变量配置

```bash
# .env.local

# Database
DATABASE_URL="file:./data/stock-runner.db"
DATABASE_TYPE="sqlite"  # 切换时改为 postgresql

# Cache
CACHE_TYPE="memory"  # 切换时改为 redis
# REDIS_HOST="localhost"
# REDIS_PORT="6379"

# OpenAI
OPENAI_API_KEY="sk-xxx"
OPENAI_MODEL="gpt-4o-mini"

# Alternative: DeepSeek
# DEEPSEEK_API_KEY="sk-xxx"
# DEEPSEEK_BASE_URL="https://api.deepseek.com"

# Stock Data Provider
STOCK_DATA_PROVIDER="yahoo"  # 切换时改为 finnhub
# FINNHUB_API_KEY="xxx"

# Application
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Feature Flags
ENABLE_AI_CHAT="true"
ENABLE_ALERTS="true"
```

---

## 6. API 路由设计

### 6.1 股票行情 API

#### GET /api/stocks/quote
```typescript
// src/app/api/stocks/quote/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createStockDataProvider } from '@/lib/data-provider';
import { createCache } from '@/lib/cache';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const symbol = searchParams.get('symbol');
  const market = (searchParams.get('market') || 'US') as 'US' | 'HK' | 'CN';

  if (!symbol) {
    return NextResponse.json({ error: 'Symbol is required' }, { status: 400 });
  }

  try {
    const cache = createCache();
    const cacheKey = `quote:${market}:${symbol}`;

    // 先查缓存
    const cached = await cache.get(cacheKey);
    if (cached) {
      return NextResponse.json(cached);
    }

    // 从数据源获取
    const provider = createStockDataProvider();
    const quote = await provider.getQuote(symbol, market);

    // 缓存 5 秒
    await cache.set(cacheKey, quote, 5);

    return NextResponse.json(quote);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
```

---

## 7. 部署方案

### 7.1 本地开发
```bash
# 安装依赖
pnpm install

# 初始化数据库
pnpm prisma migrate dev --name init

# 启动开发服务器
pnpm dev
```

### 7.2 生产部署 (Vercel)
```bash
# 配置环境变量(在 Vercel Dashboard)
DATABASE_URL="file:/tmp/stock-runner.db"  # 注意: Vercel 无持久化存储
OPENAI_API_KEY="sk-xxx"

# 部署
vercel --prod
```

**注意**: Vercel 的 Serverless 环境对 SQLite 支持有限,生产环境建议切换到:
- Vercel Postgres (托管 PostgreSQL)
- PlanetScale (MySQL)
- Supabase (PostgreSQL)

---

## 8. 迁移到生产环境

### 8.1 切换到 PostgreSQL

1. **更新 Prisma Schema**
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

2. **创建 PostgreSQL Provider**
```typescript
// src/lib/db/postgresql.ts
import { PrismaClient } from '@prisma/client';
import { IDatabaseProvider } from './index';

export class PostgreSQLProvider implements IDatabaseProvider {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient({
      datasources: {
        db: {
          url: process.env.DATABASE_URL
        }
      },
      log: ['error', 'warn']
    });
  }

  // 实现接口方法...
}
```

3. **更新工厂函数**
```typescript
// src/lib/db/factory.ts
import { PostgreSQLProvider } from './postgresql';

export function createDatabase(): IDatabaseProvider {
  const dbType = process.env.DATABASE_TYPE || 'sqlite';

  switch (dbType) {
    case 'postgresql':
      return new PostgreSQLProvider();
    case 'sqlite':
      return new SQLiteProvider();
    default:
      throw new Error(`Unsupported database type: ${dbType}`);
  }
}
```

4. **更新环境变量**
```bash
DATABASE_TYPE="postgresql"
DATABASE_URL="postgresql://user:pass@localhost:5432/stock_runner"
```

### 8.2 切换到 Redis

1. **安装 Redis 依赖**
```bash
pnpm add ioredis
```

2. **创建 Redis Provider**
```typescript
// src/lib/cache/redis.ts
import Redis from 'ioredis';
import { ICacheProvider } from './index';

export class RedisCacheProvider implements ICacheProvider {
  private client: Redis;

  constructor(options?: RedisOptions) {
    this.client = new Redis(options);
  }

  async get<T>(key: string): Promise<T | null> {
    const value = await this.client.get(key);
    return value ? JSON.parse(value) : null;
  }

  async set<T>(key: string, value: T, ttl?: number): Promise<void> {
    const serialized = JSON.stringify(value);
    if (ttl) {
      await this.client.setex(key, ttl, serialized);
    } else {
      await this.client.set(key, serialized);
    }
  }

  // 其他方法实现...
}
```

3. **更新环境变量**
```bash
CACHE_TYPE="redis"
REDIS_HOST="localhost"
REDIS_PORT="6379"
```

---

## 9. 开发规范

### 9.1 代码风格
- 使用 ESLint + Prettier 统一代码格式
- 使用 TypeScript strict 模式
- 组件使用 PascalCase,文件名使用 kebab-case
- 函数名使用 camelCase

### 9.2 Git 提交规范
```
feat: 新功能
fix: 修复 bug
docs: 文档更新
style: 代码格式调整
refactor: 重构
test: 测试相关
chore: 构建/工具相关
```

### 9.3 分支策略
- `main`: 生产环境分支
- `develop`: 开发分支
- `feature/*`: 功能分支
- `hotfix/*`: 紧急修复分支

---

## 10. 下一步工作

1. ✅ 创建 Next.js 项目脚手架
2. ⬜ 配置 Prisma + SQLite
3. ⬜ 实现数据库/缓存/数据源抽象层
4. ⬜ 集成 Yahoo Finance API
5. ⬜ 开发股票行情 API
6. ⬜ 开发自选股功能
7. ⬜ 集成 LangChain 实现 AI 对话
8. ⬜ 开发前端页面
9. ⬜ 实现预警系统
10. ⬜ 部署到 Vercel

---

**文档版本**: v1.0
**创建日期**: 2025-10-01
**作者**: 技术团队
