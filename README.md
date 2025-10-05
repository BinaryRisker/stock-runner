# Stock Runner - Global Stock Analysis AI Agent (MVP)

A Next.js-based stock analysis platform with AI-powered insights for US, Hong Kong, and China markets.

## Features

- Real-time stock quotes (US/HK/CN markets)
- Historical price data and charts
- Technical analysis (MA, MACD, RSI, Bollinger Bands)
- AI-powered chat assistant
- Stock watchlist management
- Price alerts
- Multi-market support

## Tech Stack

### Frontend
- Next.js 15 (App Router)
- TypeScript 5.6
- Tailwind CSS 3.4
- Zustand (State Management)
- TanStack Query (Data Fetching)
- Lightweight Charts (TradingView)

### Backend
- Next.js API Routes
- Prisma ORM
- SQLite (MVP) / PostgreSQL (Production)
- node-cache (MVP) / Redis (Production)

### AI
- LangChain.js + LangGraph
- OpenAI GPT-4o-mini
- Custom AI Agents (Technical Analyst, Data Analyst)

### Data Sources
- Yahoo Finance API (MVP)
- Extensible to Finnhub/AllTick

## Project Structure

```
stock-runner/
├── src/
│   ├── app/                      # Next.js App Router
│   │   ├── api/                  # API Routes
│   │   │   ├── stocks/           # Stock data APIs
│   │   │   ├── watchlist/        # Watchlist CRUD
│   │   │   ├── alerts/           # Alert management
│   │   │   └── ai/               # AI chat & analysis
│   │   └── globals.css
│   ├── lib/                      # Core libraries (Abstraction Layers)
│   │   ├── db/                   # Database layer (SQLite → PostgreSQL)
│   │   ├── cache/                # Cache layer (Memory → Redis)
│   │   ├── data-provider/        # Data source layer (Yahoo → Finnhub)
│   │   ├── ai/                   # AI agents & tools
│   │   └── utils/                # Utilities (technical indicators, formatters)
│   └── types/                    # TypeScript type definitions
├── prisma/
│   └── schema.prisma             # Database schema
└── package.json
```

## Installation

### Prerequisites
- Node.js 20+
- pnpm (recommended) or npm

### Steps

1. **Clone the repository**
```bash
git clone <repository-url>
cd stock-runner
```

2. **Install dependencies**
```bash
pnpm install
# or
npm install
```

3. **Configure environment variables**
```bash
cp .env.local.example .env.local
```

Edit `.env.local` and add your API keys:
```bash
# Database
DATABASE_URL="file:./data/stock-runner.db"

# OpenAI (Required for AI features)
OPENAI_API_KEY="sk-xxx"

# Feature Flags
ENABLE_AI_CHAT="true"
ENABLE_ALERTS="true"
```

4. **Initialize database**
```bash
pnpm db:push
# or
npm run db:push
```

5. **Generate Prisma client**
```bash
pnpm db:generate
# or
npm run db:generate
```

6. **Start development server**
```bash
pnpm dev
# or
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

## Development Commands

```bash
# Development
pnpm dev              # Start dev server
pnpm build            # Build for production
pnpm start            # Start production server
pnpm lint             # Run ESLint

# Database
pnpm db:push          # Push schema changes (no migration)
pnpm db:migrate       # Create migration
pnpm db:studio        # Open Prisma Studio
pnpm db:generate      # Generate Prisma Client
```

## API Endpoints

### Stock Data
- `GET /api/stocks/quote?symbol=AAPL&market=US` - Real-time quote
- `GET /api/stocks/history?symbol=AAPL&market=US&range=1mo` - Historical data
- `GET /api/stocks/search?q=Apple` - Search stocks

### Watchlist
- `GET /api/watchlist` - Get watchlist
- `POST /api/watchlist` - Add stock
- `DELETE /api/watchlist?id=123` - Remove stock

### Alerts
- `GET /api/alerts` - Get all alerts
- `POST /api/alerts` - Create alert
- `DELETE /api/alerts?id=123` - Delete alert
- `PATCH /api/alerts?id=123` - Update alert

### AI
- `POST /api/ai/chat` - Chat with AI assistant
- `GET /api/ai/chat` - Get chat history
- `POST /api/ai/analyze` - Analyze stock

## Abstraction Layers (Extension Points)

### Database Layer
**MVP**: SQLite via Prisma
**Production**: Switch to PostgreSQL

```typescript
// Change DATABASE_TYPE in .env.local
DATABASE_TYPE="postgresql"
DATABASE_URL="postgresql://user:pass@localhost:5432/stockrunner"
```

### Cache Layer
**MVP**: node-cache (in-memory)
**Production**: Switch to Redis

```typescript
// Change CACHE_TYPE in .env.local
CACHE_TYPE="redis"
REDIS_HOST="localhost"
REDIS_PORT="6379"
```

### Data Provider Layer
**MVP**: Yahoo Finance
**Production**: Switch to Finnhub/AllTick

```typescript
// Change STOCK_DATA_PROVIDER in .env.local
STOCK_DATA_PROVIDER="finnhub"
FINNHUB_API_KEY="xxx"
```

## Architecture Highlights

### 1. Clean Abstraction
All core services (Database, Cache, Data Provider) are abstracted behind interfaces, making it easy to swap implementations without code changes.

### 2. Factory Pattern
Uses factory functions to create instances based on environment configuration:
- `createDatabase()` - Database provider
- `createCache()` - Cache provider
- `createStockDataProvider()` - Data source provider

### 3. AI Agent System
Modular AI agents built with LangChain:
- **Technical Analyst**: Technical analysis and trading signals
- **Data Analyst**: Data comparison and insights
- **Chat Agent**: General conversational interface

### 4. Caching Strategy
- Stock quotes: 5 seconds TTL
- Historical data: 5 minutes TTL
- Search results: 1 hour TTL

## Migration Guide

### SQLite → PostgreSQL

1. Install PostgreSQL and create database
2. Update `.env.local`:
```bash
DATABASE_TYPE="postgresql"
DATABASE_URL="postgresql://..."
```
3. Update `prisma/schema.prisma`:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```
4. Run migration:
```bash
pnpm db:migrate
```

### node-cache → Redis

1. Install and start Redis
2. Update `.env.local`:
```bash
CACHE_TYPE="redis"
REDIS_HOST="localhost"
REDIS_PORT="6379"
```
3. Implement `RedisCacheProvider` (template provided in codebase)

## Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `DATABASE_URL` | Database connection string | `file:./data/stock-runner.db` | Yes |
| `DATABASE_TYPE` | Database type | `sqlite` | No |
| `CACHE_TYPE` | Cache type | `memory` | No |
| `OPENAI_API_KEY` | OpenAI API key | - | Yes (for AI) |
| `OPENAI_MODEL` | OpenAI model | `gpt-4o-mini` | No |
| `STOCK_DATA_PROVIDER` | Data provider | `yahoo` | No |
| `ENABLE_AI_CHAT` | Enable AI chat | `true` | No |
| `ENABLE_ALERTS` | Enable alerts | `true` | No |

## Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Import project in Vercel
3. Configure environment variables
4. **Important**: Switch to PostgreSQL (Vercel doesn't support SQLite persistence)

### Docker

```bash
# Build image
docker build -t stock-runner .

# Run container
docker run -p 3000:3000 \
  -e DATABASE_URL="..." \
  -e OPENAI_API_KEY="..." \
  stock-runner
```

## Troubleshooting

### Database Issues
```bash
# Reset database
rm prisma/data/stock-runner.db
pnpm db:push
```

### Prisma Client Issues
```bash
# Regenerate client
pnpm db:generate
```

### Build Errors
```bash
# Clear Next.js cache
rm -rf .next
pnpm build
```

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## License

MIT

## Roadmap

- [ ] User authentication
- [ ] Portfolio tracking
- [ ] Advanced charting
- [ ] News integration
- [ ] Mobile app (React Native)
- [ ] Real-time WebSocket updates
- [ ] Social features

## Support

For issues and questions, please open a GitHub issue.

---

**Built with Next.js and AI** | **Stock data for educational purposes only**
