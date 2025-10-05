# Quick Start Guide

## Prerequisites
- Node.js 20+
- OpenAI API Key (for AI features)

## Installation

### Option 1: Automated Setup (Recommended)

**Windows:**
```bash
.\setup.bat
```

**Linux/Mac:**
```bash
chmod +x setup.sh
./setup.sh
```

### Option 2: Manual Setup

```bash
# 1. Install dependencies
npm install
# or
pnpm install

# 2. Create environment file
cp .env.local.example .env.local

# 3. Edit .env.local and add your OpenAI API key
# Required:
OPENAI_API_KEY="sk-xxx"

# 4. Generate Prisma client
npm run db:generate

# 5. Initialize database
npm run db:push

# 6. Start development server
npm run dev
```

## Verify Installation

### 1. Check Health
```bash
curl http://localhost:3000/api/health
```

Expected response:
```json
{
  "status": "healthy",
  "services": {
    "database": true,
    "cache": true,
    "ai": true
  }
}
```

### 2. Test Stock Quote API
```bash
curl "http://localhost:3000/api/stocks/quote?symbol=AAPL&market=US"
```

### 3. Test Stock Search
```bash
curl "http://localhost:3000/api/stocks/search?q=Apple"
```

### 4. Test AI Chat (requires OpenAI API key)
```bash
curl -X POST http://localhost:3000/api/ai/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "What is the current price of Apple stock?"}'
```

## Common Commands

```bash
# Development
npm run dev              # Start dev server (http://localhost:3000)
npm run build            # Build for production
npm run start            # Start production server

# Database
npm run db:push          # Push schema changes (no migration)
npm run db:migrate       # Create migration
npm run db:studio        # Open Prisma Studio UI
npm run db:generate      # Generate Prisma Client

# Code Quality
npm run lint             # Run ESLint
```

## API Endpoints

### Stock Data
- `GET /api/stocks/quote?symbol=AAPL&market=US` - Real-time quote
- `GET /api/stocks/history?symbol=AAPL&market=US&range=1mo` - Historical data
- `GET /api/stocks/search?q=Apple` - Search stocks

### Watchlist
- `GET /api/watchlist` - Get all watchlist items
- `POST /api/watchlist` - Add stock to watchlist
  ```json
  {"symbol": "AAPL", "market": "US", "groupName": "Tech"}
  ```
- `DELETE /api/watchlist?id=123` - Remove from watchlist

### Alerts
- `GET /api/alerts` - Get all alerts
- `POST /api/alerts` - Create alert
  ```json
  {
    "symbol": "AAPL",
    "market": "US",
    "alertType": "price",
    "condition": {"operator": ">=", "value": 200}
  }
  ```
- `DELETE /api/alerts?id=123` - Delete alert
- `PATCH /api/alerts?id=123` - Update alert
  ```json
  {"isActive": false}
  ```

### AI
- `POST /api/ai/chat` - Chat with AI
  ```json
  {"message": "Analyze TSLA stock"}
  ```
- `GET /api/ai/chat?limit=50` - Get chat history
- `DELETE /api/ai/chat` - Clear chat history
- `POST /api/ai/analyze` - Analyze stock
  ```json
  {
    "symbol": "AAPL",
    "market": "US",
    "analysisType": "technical"
  }
  ```

### System
- `GET /api/health` - Health check

## Market Support

### US Market
- Symbols: `AAPL`, `TSLA`, `MSFT`, etc.
- Exchange: NYSE, NASDAQ

### Hong Kong Market
- Symbols: `0700` (Tencent), `9988` (Alibaba)
- API format: `0700.HK`, `9988.HK`

### China A-Share Market
- Symbols: `600519` (Moutai), `000001` (Pingan Bank)
- API format: `600519.SS` (Shanghai), `000001.SZ` (Shenzhen)

## Example Usage

### Get Apple Stock Quote
```bash
curl "http://localhost:3000/api/stocks/quote?symbol=AAPL&market=US"
```

Response:
```json
{
  "symbol": "AAPL",
  "market": "US",
  "name": "Apple Inc.",
  "price": 178.72,
  "change": 2.15,
  "changePercent": 1.22,
  "volume": 54325678,
  "marketCap": 2856789123456,
  "high": 179.23,
  "low": 176.45,
  "open": 177.12,
  "previousClose": 176.57,
  "timestamp": 1696176234567,
  "cached": false
}
```

### Add to Watchlist
```bash
curl -X POST http://localhost:3000/api/watchlist \
  -H "Content-Type: application/json" \
  -d '{"symbol": "AAPL", "market": "US"}'
```

### Create Price Alert
```bash
curl -X POST http://localhost:3000/api/alerts \
  -H "Content-Type: application/json" \
  -d '{
    "symbol": "AAPL",
    "market": "US",
    "alertType": "price",
    "condition": {"operator": ">=", "value": 200}
  }'
```

### Ask AI About Stock
```bash
curl -X POST http://localhost:3000/api/ai/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "What is the technical analysis for TSLA?"}'
```

## Troubleshooting

### Issue: Database Locked
```bash
rm prisma/data/stock-runner.db
npm run db:push
```

### Issue: Prisma Client Out of Sync
```bash
npm run db:generate
```

### Issue: API Returns 500 Error
Check logs in terminal for detailed error messages

### Issue: AI Features Not Working
1. Verify `OPENAI_API_KEY` is set in `.env.local`
2. Check API key is valid
3. Verify `ENABLE_AI_CHAT="true"` in `.env.local`

### Issue: Stock Data Not Loading
1. Check internet connection
2. Verify Yahoo Finance is accessible
3. Try different stock symbol

## Next Steps

1. **Explore API**: Test all endpoints with curl or Postman
2. **Try AI Chat**: Ask questions about stocks
3. **Build Frontend**: Create UI components (not included in MVP)
4. **Add Features**: Extend with new AI agents or data providers
5. **Deploy**: Deploy to Vercel or other platforms

## Resources

- [Full Documentation](./README.md)
- [Project Structure](./PROJECT_STRUCTURE.md)
- [MVP Technical Specification](./MVP技术方案.md)
- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [LangChain Documentation](https://js.langchain.com/docs)

## Support

For issues and questions:
1. Check [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md) for architecture details
2. Review error logs in terminal
3. Open GitHub issue

---

Happy coding! 🚀
