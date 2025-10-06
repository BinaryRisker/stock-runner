# Stock Runner - Global Stock Analysis AI Agent

A Next.js-based intelligent stock analysis platform with multi-source data aggregation and AI-powered insights for global markets (US, Hong Kong, and China).

## Features

- **Multi-Source Data Aggregation**: Intelligent hybrid data provider with support for 18+ data sources
- **Real-time Stock Quotes**: Live market data from US/HK/CN markets with configurable data source priorities
- **International Support**: Full i18n (Chinese/English) with automatic currency conversion
- **Historical Data & Charts**: Interactive price charts with TradingView lightweight-charts
- **Technical Analysis**: MA, MACD, RSI, Bollinger Bands indicators
- **AI-Powered Assistant**: LangChain-based chat agent for market insights
- **Smart Watchlist**: Database-backed stock tracking with persistence
- **Price Alerts**: Customizable price monitoring and notifications
- **User Settings**: Configurable data sources, refresh intervals, and preferences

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

### Data Sources (Hybrid Multi-Provider System)
**US Market Providers**:
- Yahoo Finance (Free, default)
- Alpha Vantage, Finnhub, IEX Cloud, Polygon, Twelve Data, Quandl

**HK/CN Market Providers**:
- Yahoo Finance (Free, default for HK)
- Netease Finance, Tencent Finance, Sina Finance (CN markets)
- Tushare, AkShare (Professional CN data)
- Tiantian Fund API (CN fund data)

**Smart Provider Selection**: Automatic fallback and load balancing across multiple sources

## Project Structure

```
stock-runner/
├── src/
│   ├── app/                      # Next.js App Router
│   │   ├── api/                  # API Routes
│   │   │   ├── stocks/           # Stock data (quote, history, search)
│   │   │   ├── watchlist/        # Watchlist CRUD
│   │   │   ├── alerts/           # Alert management
│   │   │   ├── settings/         # User settings & preferences
│   │   │   ├── exchange-rates/   # Currency conversion
│   │   │   └── ai/               # AI chat & analysis
│   │   ├── components/           # React components
│   │   └── globals.css
│   ├── lib/                      # Core libraries (Abstraction Layers)
│   │   ├── db/                   # Database layer (SQLite → PostgreSQL)
│   │   ├── cache/                # Cache layer (Memory → Redis)
│   │   ├── data-provider/        # Data source layer (18+ providers)
│   │   │   ├── hybrid.ts         # Intelligent multi-source aggregator
│   │   │   ├── yahoo.ts          # Yahoo Finance
│   │   │   ├── akshare.ts        # AkShare (CN markets)
│   │   │   ├── tiantian-fund.ts  # Tiantian Fund API
│   │   │   └── ...               # 15+ other providers
│   │   ├── ai/                   # AI agents & tools
│   │   └── utils/                # Utilities (technical indicators, formatters)
│   ├── components/               # UI components
│   │   ├── i18n-provider.tsx     # Internationalization
│   │   ├── stock/                # Stock-related components
│   │   └── ui/                   # Base UI components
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
DATABASE_TYPE="sqlite"

# OpenAI (Required for AI features)
OPENAI_API_KEY="sk-xxx"
OPENAI_MODEL="gpt-4o-mini"

# Stock Data Provider (Default: hybrid)
STOCK_DATA_PROVIDER="hybrid"  # Options: hybrid, yahoo, finnhub, alphavantage, etc.

# Optional: API keys for premium data sources
# FINNHUB_API_KEY="xxx"
# ALPHA_VANTAGE_API_KEY="xxx"
# IEX_CLOUD_API_KEY="xxx"
# POLYGON_API_KEY="xxx"
# TWELVE_DATA_API_KEY="xxx"
# QUANDL_API_KEY="xxx"
# TUSHARE_API_KEY="xxx"
# AKSHARE_BASE_URL="http://localhost:8080"
# AKSHARE_API_KEY="xxx"

# Feature Flags
ENABLE_AI_CHAT="true"
ENABLE_ALERTS="true"
ENABLE_TECH_ANALYSIS="true"

# Default User (MVP: Single user mode)
DEFAULT_USER_ID="1"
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
- `GET /api/watchlist` - Get user's watchlist
- `POST /api/watchlist` - Add stock to watchlist
- `DELETE /api/watchlist?id=123` - Remove stock from watchlist

### Settings
- `GET /api/settings` - Get user settings
- `POST /api/settings` - Update user settings (data sources, preferences, selected stocks)

### Exchange Rates
- `GET /api/exchange-rates?from=USD&to=CNY&amount=100` - Currency conversion

### Alerts
- `GET /api/alerts` - Get all alerts
- `POST /api/alerts` - Create price alert
- `DELETE /api/alerts?id=123` - Delete alert
- `PATCH /api/alerts?id=123` - Update alert

### AI
- `POST /api/ai/chat` - Chat with AI assistant
- `GET /api/ai/chat` - Get chat history
- `POST /api/ai/analyze` - Analyze stock with AI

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
**Current**: Hybrid multi-source provider (default)
**Switch Providers**: Configure via environment variable

```typescript
// .env.local - Choose your provider strategy
STOCK_DATA_PROVIDER="hybrid"  // Intelligent multi-source (default)
// Or use single provider:
// STOCK_DATA_PROVIDER="yahoo"
// STOCK_DATA_PROVIDER="finnhub"
// STOCK_DATA_PROVIDER="alphavantage"
// STOCK_DATA_PROVIDER="tushare"
// STOCK_DATA_PROVIDER="akshare"
```

**Available Providers**:
- **Hybrid** (Default): Smart routing across multiple sources with automatic fallback
- **Free**: Yahoo Finance, Netease, Sina, Tencent, Tiantian Fund
- **Premium**: Finnhub, Alpha Vantage, IEX Cloud, Polygon, Twelve Data, Quandl
- **CN Markets**: Tushare, AkShare (Professional Chinese market data)

**User-Configurable Priorities**: Users can set data source preferences per market in settings UI

## Architecture Highlights

### 1. Hybrid Multi-Source Data System
Intelligent data provider that automatically selects the best source based on:
- Market type (US/HK/CN)
- User-configured priorities
- Provider availability and rate limits
- Automatic fallback on failures

### 2. Clean Abstraction
All core services (Database, Cache, Data Provider) are abstracted behind interfaces, making it easy to swap implementations without code changes.

### 3. Factory Pattern
Uses factory functions to create instances based on environment configuration:
- `createDatabase()` - Database provider
- `createCache()` - Cache provider
- `createStockDataProvider(preferences?)` - Data source provider with optional user preferences

### 4. Internationalization (i18n)
- Full Chinese/English language support
- Automatic currency conversion (USD ↔ CNY ↔ HKD)
- User preference persistence
- Real-time exchange rate API integration

### 5. AI Agent System
Modular AI agents built with LangChain:
- **Technical Analyst**: Technical analysis and trading signals
- **Data Analyst**: Data comparison and insights
- **Chat Agent**: General conversational interface

### 6. Caching Strategy
- Stock quotes: 5 seconds TTL
- Historical data: 5 minutes TTL
- Search results: 1 hour TTL
- Exchange rates: 1 hour TTL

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
| `STOCK_DATA_PROVIDER` | Data provider | `hybrid` | No |
| `FINNHUB_API_KEY` | Finnhub API key | - | No |
| `ALPHA_VANTAGE_API_KEY` | Alpha Vantage API key | - | No |
| `IEX_CLOUD_API_KEY` | IEX Cloud API key | - | No |
| `POLYGON_API_KEY` | Polygon.io API key | - | No |
| `TWELVE_DATA_API_KEY` | Twelve Data API key | - | No |
| `QUANDL_API_KEY` | Quandl API key | - | No |
| `TUSHARE_API_KEY` | Tushare API key | - | No |
| `AKSHARE_BASE_URL` | AkShare server URL | - | No |
| `AKSHARE_API_KEY` | AkShare API key | - | No |
| `ENABLE_AI_CHAT` | Enable AI chat | `true` | No |
| `ENABLE_ALERTS` | Enable alerts | `true` | No |
| `ENABLE_TECH_ANALYSIS` | Enable technical analysis | `true` | No |
| `DEFAULT_USER_ID` | Default user ID (MVP) | `1` | No |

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

### Completed ✅
- [x] Multi-source hybrid data provider
- [x] Internationalization (i18n) support
- [x] Currency conversion system
- [x] User settings & preferences
- [x] Database-backed watchlist
- [x] Real-time stock quotes (US/HK/CN)
- [x] AI-powered chat assistant
- [x] Technical analysis indicators

### In Progress 🚧
- [ ] Advanced charting features
- [ ] Price alert system improvements
- [ ] Historical data caching optimization

### Planned 📋
- [ ] User authentication & multi-user support
- [ ] Portfolio tracking & performance analytics
- [ ] News integration & sentiment analysis
- [ ] Mobile app (React Native)
- [ ] Real-time WebSocket updates
- [ ] Social features & community insights
- [ ] Advanced AI agents (Sentiment Analyst, Portfolio Optimizer)

## Support

For issues and questions, please open a GitHub issue.

---

**Built with Next.js 15 and AI** | **Multi-source data aggregation** | **Stock data for educational purposes only**
