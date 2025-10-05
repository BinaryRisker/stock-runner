# Stock Runner - Project Structure

## Overview
This document describes the complete project structure and the purpose of each directory and file.

## Directory Tree

```
stock-runner/
├── .next/                          # Next.js build output (auto-generated)
├── node_modules/                   # Dependencies (auto-generated)
├── prisma/
│   ├── data/                       # SQLite database files
│   │   └── stock-runner.db         # Main database
│   └── schema.prisma               # Database schema definition
├── src/
│   ├── app/                        # Next.js App Router
│   │   ├── api/                    # API Routes (Backend)
│   │   │   ├── stocks/
│   │   │   │   ├── quote/
│   │   │   │   │   └── route.ts    # GET stock quote
│   │   │   │   ├── history/
│   │   │   │   │   └── route.ts    # GET historical data
│   │   │   │   └── search/
│   │   │   │       └── route.ts    # GET search stocks
│   │   │   ├── watchlist/
│   │   │   │   └── route.ts        # CRUD watchlist
│   │   │   ├── alerts/
│   │   │   │   └── route.ts        # CRUD alerts
│   │   │   ├── ai/
│   │   │   │   ├── chat/
│   │   │   │   │   └── route.ts    # POST chat with AI
│   │   │   │   └── analyze/
│   │   │   │       └── route.ts    # POST analyze stock
│   │   │   └── health/
│   │   │       └── route.ts        # GET health check
│   │   └── globals.css             # Global CSS
│   ├── lib/                        # Core Libraries (Abstraction Layers)
│   │   ├── db/                     # Database Abstraction Layer
│   │   │   ├── index.ts            # IDatabaseProvider interface
│   │   │   ├── prisma.ts           # Prisma client singleton
│   │   │   ├── sqlite.ts           # SQLite implementation
│   │   │   └── factory.ts          # Database factory (switch providers)
│   │   ├── cache/                  # Cache Abstraction Layer
│   │   │   ├── index.ts            # ICacheProvider interface
│   │   │   ├── types.ts            # Cache types
│   │   │   ├── memory.ts           # node-cache implementation
│   │   │   └── factory.ts          # Cache factory (Memory/Redis)
│   │   ├── data-provider/          # Stock Data Abstraction Layer
│   │   │   ├── index.ts            # IStockDataProvider interface
│   │   │   ├── types.ts            # Stock data types
│   │   │   ├── yahoo.ts            # Yahoo Finance implementation
│   │   │   └── factory.ts          # Data provider factory
│   │   ├── ai/                     # AI Agent System
│   │   │   ├── agents/
│   │   │   │   ├── tech-analyst.ts # Technical analyst agent
│   │   │   │   └── data-analyst.ts # Data analyst agent
│   │   │   ├── tools/              # LangChain Tools
│   │   │   │   ├── stock-quote.ts  # Stock quote tool
│   │   │   │   └── technical-indicator.ts # Technical analysis tool
│   │   │   ├── prompts/
│   │   │   │   └── templates.ts    # System prompts
│   │   │   └── index.ts            # AI service entry point
│   │   └── utils/                  # Utility Functions
│   │       ├── technical.ts        # Technical indicators (MA, MACD, RSI, BOLL)
│   │       ├── format.ts           # Data formatting helpers
│   │       └── index.ts            # Utils entry point
│   └── types/                      # TypeScript Type Definitions
│       ├── stock.ts                # Stock-related types
│       ├── alert.ts                # Alert-related types
│       └── ai.ts                   # AI-related types
├── .env.local.example              # Environment variables template
├── .env.local                      # Environment variables (create from example)
├── .gitignore                      # Git ignore rules
├── .prettierrc                     # Prettier configuration
├── next.config.ts                  # Next.js configuration
├── package.json                    # Project dependencies & scripts
├── README.md                       # Project documentation
├── setup.sh                        # Linux/Mac setup script
├── setup.bat                       # Windows setup script
├── tailwind.config.js              # Tailwind CSS configuration
└── tsconfig.json                   # TypeScript configuration
```

## Key Concepts

### 1. Abstraction Layers (Extension Points)

The project uses abstraction layers to make it easy to swap implementations:

#### Database Layer (`src/lib/db/`)
- **Interface**: `IDatabaseProvider`
- **MVP**: SQLite via Prisma
- **Production**: PostgreSQL (just change env variable)
- **Factory**: `createDatabase()` creates the right provider

#### Cache Layer (`src/lib/cache/`)
- **Interface**: `ICacheProvider`
- **MVP**: node-cache (in-memory)
- **Production**: Redis (just change env variable)
- **Factory**: `createCache()` creates the right provider

#### Data Provider Layer (`src/lib/data-provider/`)
- **Interface**: `IStockDataProvider`
- **MVP**: Yahoo Finance API
- **Production**: Finnhub/AllTick (just change env variable)
- **Factory**: `createStockDataProvider()` creates the right provider

### 2. API Routes Structure

All API routes follow RESTful conventions:

- `GET /api/stocks/quote` - Read resource
- `POST /api/watchlist` - Create resource
- `DELETE /api/watchlist?id=123` - Delete resource
- `PATCH /api/alerts?id=123` - Update resource

### 3. AI Agent System

Built with LangChain.js and LangGraph:

- **Tools**: LangChain tools for fetching stock data
- **Agents**: Specialized agents (Technical Analyst, Data Analyst)
- **Prompts**: System prompts that define agent behavior
- **Memory**: Chat history stored in SQLite

### 4. Type Safety

TypeScript types are centralized in `src/types/`:

- `stock.ts`: StockQuote, OHLCData, Market, etc.
- `alert.ts`: Alert, AlertType, etc.
- `ai.ts`: ChatMessage, AnalysisRequest, etc.

## Configuration Files

### Environment Variables (`.env.local`)
```bash
DATABASE_URL="file:./data/stock-runner.db"
DATABASE_TYPE="sqlite"
CACHE_TYPE="memory"
OPENAI_API_KEY="sk-xxx"
STOCK_DATA_PROVIDER="yahoo"
ENABLE_AI_CHAT="true"
```

### Next.js (`next.config.ts`)
- Webpack configuration
- Experimental features
- Image optimization settings

### Prisma (`prisma/schema.prisma`)
- Database schema
- Models: User, Watchlist, Alert, ChatHistory, StockInfo
- Indexes for performance

### Tailwind CSS (`tailwind.config.js`)
- Design system
- Custom colors, fonts
- Component variants

### TypeScript (`tsconfig.json`)
- Strict mode enabled
- Path aliases (`@/*` → `src/*`)
- Module resolution

## Data Flow

### Stock Quote Request
```
User Request
  ↓
GET /api/stocks/quote?symbol=AAPL&market=US
  ↓
Check Cache (node-cache)
  ↓ (if miss)
Fetch from Yahoo Finance
  ↓
Cache Result (5s TTL)
  ↓
Return to User
```

### AI Chat Request
```
User Message
  ↓
POST /api/ai/chat
  ↓
Save to Database (ChatHistory)
  ↓
Create AI Agent (LangChain)
  ↓
Agent Uses Tools (Stock Quote, Technical Indicators)
  ↓
Generate Response
  ↓
Save Response to Database
  ↓
Return to User
```

## Extension Guide

### Adding a New Data Provider

1. Create `src/lib/data-provider/finnhub.ts`
2. Implement `IStockDataProvider` interface
3. Update `factory.ts` to include new provider
4. Set `STOCK_DATA_PROVIDER=finnhub` in `.env.local`

### Adding a New AI Agent

1. Create `src/lib/ai/agents/fundamental-analyst.ts`
2. Define tools and prompts
3. Export from `src/lib/ai/index.ts`
4. Use in API routes

### Switching to PostgreSQL

1. Update `prisma/schema.prisma`: `provider = "postgresql"`
2. Update `.env.local`: `DATABASE_TYPE="postgresql"`
3. Set `DATABASE_URL` to PostgreSQL connection string
4. Run `pnpm db:migrate`

### Switching to Redis

1. Implement `src/lib/cache/redis.ts` with `ICacheProvider`
2. Update `factory.ts` to include Redis
3. Update `.env.local`: `CACHE_TYPE="redis"`
4. Start Redis server

## Development Workflow

1. **Feature Development**: Create files in `src/app/` or `src/lib/`
2. **Database Changes**: Update `prisma/schema.prisma`, run `pnpm db:push`
3. **Type Updates**: Update files in `src/types/`
4. **Testing**: Use `/api/health` to verify services
5. **Build**: Run `pnpm build` before deployment

## Best Practices

1. **Always use factories**: `getDatabase()`, `getCache()`, `getStockDataProvider()`
2. **Type everything**: Use TypeScript types for all data
3. **Error handling**: Always catch and log errors
4. **Caching**: Use appropriate TTL for different data types
5. **Logging**: Use `console.log` for debugging, remove in production

## Troubleshooting

### Database Locked
```bash
rm prisma/data/stock-runner.db
pnpm db:push
```

### Prisma Client Out of Sync
```bash
pnpm db:generate
```

### Cache Issues
Restart dev server (cache is in-memory)

### Build Errors
```bash
rm -rf .next
pnpm build
```
