# API Documentation

Complete API reference for Stock Runner MVP.

## Base URL
```
Development: http://localhost:3000
Production: https://your-domain.com
```

## Response Format

All API responses follow this structure:

### Success Response
```json
{
  "data": {...},
  "cached": false,
  "timestamp": "2025-10-01T12:00:00.000Z"
}
```

### Error Response
```json
{
  "error": "Error message",
  "status": 400
}
```

---

## System APIs

### Health Check
Check system health and service status.

**Endpoint:** `GET /api/health`

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2025-10-01T12:00:00.000Z",
  "services": {
    "database": true,
    "cache": true,
    "ai": true
  },
  "config": {
    "databaseType": "sqlite",
    "cacheType": "memory",
    "dataProvider": "yahoo",
    "aiEnabled": true
  }
}
```

---

## Stock Data APIs

### Get Stock Quote
Get real-time quote for a single stock.

**Endpoint:** `GET /api/stocks/quote`

**Query Parameters:**
- `symbol` (required): Stock symbol (e.g., AAPL, 0700, 600519)
- `market` (required): Market code (US, HK, CN)

**Example:**
```bash
GET /api/stocks/quote?symbol=AAPL&market=US
```

**Response:**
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

**Cache:** 5 seconds TTL

---

### Get Historical Data
Get historical OHLC price data.

**Endpoint:** `GET /api/stocks/history`

**Query Parameters:**
- `symbol` (required): Stock symbol
- `market` (required): Market code (US, HK, CN)
- `range` (optional): Time range - `1d`, `5d`, `1mo`, `3mo`, `6mo`, `1y`, `5y` (default: `1mo`)
- `interval` (optional): Data interval - `1m`, `5m`, `15m`, `1h`, `1d`, `1wk`, `1mo` (default: `1d`)

**Example:**
```bash
GET /api/stocks/history?symbol=AAPL&market=US&range=1mo&interval=1d
```

**Response:**
```json
{
  "symbol": "AAPL",
  "market": "US",
  "range": "1mo",
  "interval": "1d",
  "data": [
    {
      "time": 1696118400,
      "open": 178.12,
      "high": 179.45,
      "low": 177.23,
      "close": 178.72,
      "volume": 54325678
    }
  ],
  "cached": false
}
```

**Cache:** 5 minutes TTL

---

### Search Stocks
Search for stocks by name or symbol.

**Endpoint:** `GET /api/stocks/search`

**Query Parameters:**
- `q` (required): Search query (company name or symbol)

**Example:**
```bash
GET /api/stocks/search?q=Apple
```

**Response:**
```json
{
  "query": "Apple",
  "results": [
    {
      "symbol": "AAPL",
      "name": "Apple Inc.",
      "type": "EQUITY",
      "exchange": "NASDAQ"
    }
  ],
  "cached": false
}
```

**Cache:** 1 hour TTL

---

## Watchlist APIs

### Get Watchlist
Get all items in user's watchlist with real-time quotes.

**Endpoint:** `GET /api/watchlist`

**Response:**
```json
{
  "items": [
    {
      "id": 1,
      "symbol": "AAPL",
      "market": "US",
      "groupName": "Tech",
      "addedAt": "2025-10-01T12:00:00.000Z",
      "quote": {
        "symbol": "AAPL",
        "price": 178.72,
        "change": 2.15,
        "changePercent": 1.22
      }
    }
  ],
  "total": 1
}
```

---

### Add to Watchlist
Add a stock to watchlist.

**Endpoint:** `POST /api/watchlist`

**Request Body:**
```json
{
  "symbol": "AAPL",
  "market": "US",
  "groupName": "Tech"  // optional
}
```

**Response:**
```json
{
  "item": {
    "id": 1,
    "symbol": "AAPL",
    "market": "US",
    "groupName": "Tech",
    "addedAt": "2025-10-01T12:00:00.000Z",
    "quote": {...}
  }
}
```

**Error Codes:**
- `400`: Missing required fields
- `409`: Stock already in watchlist

---

### Remove from Watchlist
Remove a stock from watchlist.

**Endpoint:** `DELETE /api/watchlist`

**Query Parameters:**
- `id` (required): Watchlist item ID

**Example:**
```bash
DELETE /api/watchlist?id=1
```

**Response:**
```json
{
  "success": true,
  "message": "Removed from watchlist"
}
```

---

## Alert APIs

### Get Alerts
Get all price alerts.

**Endpoint:** `GET /api/alerts`

**Query Parameters:**
- `active` (optional): Filter active alerts only (`true`/`false`)

**Example:**
```bash
GET /api/alerts?active=true
```

**Response:**
```json
{
  "alerts": [
    {
      "id": 1,
      "symbol": "AAPL",
      "market": "US",
      "alertType": "price",
      "condition": "{\"operator\":\">\",\"value\":200}",
      "isActive": true,
      "isTriggered": false,
      "triggeredAt": null,
      "createdAt": "2025-10-01T12:00:00.000Z"
    }
  ],
  "total": 1
}
```

---

### Create Alert
Create a new price alert.

**Endpoint:** `POST /api/alerts`

**Request Body:**
```json
{
  "symbol": "AAPL",
  "market": "US",
  "alertType": "price",  // price, change_percent, technical
  "condition": {
    "operator": ">=",  // >=, <=, >, <, =
    "value": 200
  }
}
```

**Response:**
```json
{
  "alert": {
    "id": 1,
    "symbol": "AAPL",
    "market": "US",
    "alertType": "price",
    "condition": {"operator": ">=", "value": 200},
    "isActive": true,
    "createdAt": "2025-10-01T12:00:00.000Z"
  }
}
```

---

### Update Alert
Update alert status (activate/deactivate).

**Endpoint:** `PATCH /api/alerts`

**Query Parameters:**
- `id` (required): Alert ID

**Request Body:**
```json
{
  "isActive": false
}
```

**Response:**
```json
{
  "alert": {
    "id": 1,
    "isActive": false,
    ...
  }
}
```

---

### Delete Alert
Delete an alert.

**Endpoint:** `DELETE /api/alerts`

**Query Parameters:**
- `id` (required): Alert ID

**Response:**
```json
{
  "success": true,
  "message": "Alert deleted"
}
```

---

## AI APIs

### Chat with AI
Send message to AI assistant.

**Endpoint:** `POST /api/ai/chat`

**Request Body:**
```json
{
  "message": "What is the current price of Apple stock?",
  "context": {  // optional
    "symbol": "AAPL",
    "market": "US"
  }
}
```

**Response:**
```json
{
  "response": "Based on the latest data, Apple (AAPL) is trading at $178.72...",
  "conversationId": 123,
  "timestamp": "2025-10-01T12:00:00.000Z"
}
```

**Error Codes:**
- `400`: Invalid message
- `500`: OpenAI API error
- `503`: AI chat disabled

---

### Get Chat History
Get conversation history.

**Endpoint:** `GET /api/ai/chat`

**Query Parameters:**
- `limit` (optional): Number of messages to retrieve (default: 50)

**Response:**
```json
{
  "history": [
    {
      "id": 1,
      "role": "user",
      "content": "What is the price of AAPL?",
      "createdAt": "2025-10-01T12:00:00.000Z"
    },
    {
      "id": 2,
      "role": "assistant",
      "content": "Apple is trading at $178.72...",
      "createdAt": "2025-10-01T12:00:05.000Z"
    }
  ],
  "total": 2
}
```

---

### Clear Chat History
Clear all chat history.

**Endpoint:** `DELETE /api/ai/chat`

**Response:**
```json
{
  "success": true,
  "message": "Chat history cleared"
}
```

---

### Analyze Stock
Get AI-powered stock analysis.

**Endpoint:** `POST /api/ai/analyze`

**Request Body:**
```json
{
  "symbol": "AAPL",
  "market": "US",
  "analysisType": "technical",  // technical, data, comprehensive
  "compareWith": [  // optional, for comparison
    {"symbol": "MSFT", "market": "US"},
    {"symbol": "GOOGL", "market": "US"}
  ]
}
```

**Response:**
```json
{
  "symbol": "AAPL",
  "market": "US",
  "analysisType": "technical",
  "analysis": "## Technical Analysis for AAPL\n\n**Current Price:** $178.72...",
  "timestamp": "2025-10-01T12:00:00.000Z"
}
```

---

## Market Codes

### US Market (US)
- **Exchanges:** NYSE, NASDAQ
- **Symbol Format:** AAPL, TSLA, MSFT
- **Examples:**
  - Apple: `AAPL`
  - Tesla: `TSLA`
  - Microsoft: `MSFT`

### Hong Kong Market (HK)
- **Exchange:** HKEX
- **Symbol Format:** 4-digit code
- **Examples:**
  - Tencent: `0700`
  - Alibaba: `9988`
  - Meituan: `3690`

### China A-Share Market (CN)
- **Exchanges:** SSE (Shanghai), SZSE (Shenzhen)
- **Symbol Format:** 6-digit code
- **Examples:**
  - Kweichow Moutai: `600519` (SSE)
  - Ping An Bank: `000001` (SZSE)
  - BYD: `002594` (SZSE)

---

## Rate Limiting

Currently no rate limiting is implemented in MVP. For production:

- Stock quotes: 100 requests/minute
- AI chat: 20 requests/minute
- Other endpoints: 200 requests/minute

---

## Error Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 400 | Bad Request - Invalid parameters |
| 404 | Not Found - Resource doesn't exist |
| 409 | Conflict - Resource already exists |
| 500 | Internal Server Error |
| 503 | Service Unavailable - Feature disabled |

---

## Caching Strategy

| Endpoint | TTL | Type |
|----------|-----|------|
| `/api/stocks/quote` | 5 seconds | In-memory |
| `/api/stocks/history` | 5 minutes | In-memory |
| `/api/stocks/search` | 1 hour | In-memory |
| `/api/watchlist` | No cache | Database |
| `/api/alerts` | No cache | Database |
| `/api/ai/chat` | No cache | Database |

---

## Authentication

MVP uses single-user mode (no authentication). For production:

1. Add JWT authentication
2. Use NextAuth.js or similar
3. Add `Authorization: Bearer <token>` header
4. Update all APIs to validate user

---

## Example Code

### JavaScript/Fetch
```javascript
// Get stock quote
const response = await fetch('/api/stocks/quote?symbol=AAPL&market=US');
const data = await response.json();
console.log(data);

// Add to watchlist
const response = await fetch('/api/watchlist', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ symbol: 'AAPL', market: 'US' })
});
const data = await response.json();
```

### Python/Requests
```python
import requests

# Get stock quote
response = requests.get('http://localhost:3000/api/stocks/quote',
    params={'symbol': 'AAPL', 'market': 'US'})
data = response.json()
print(data)

# Chat with AI
response = requests.post('http://localhost:3000/api/ai/chat',
    json={'message': 'Analyze AAPL stock'})
data = response.json()
print(data['response'])
```

### cURL
```bash
# Get quote
curl "http://localhost:3000/api/stocks/quote?symbol=AAPL&market=US"

# Search stocks
curl "http://localhost:3000/api/stocks/search?q=Apple"

# Add to watchlist
curl -X POST http://localhost:3000/api/watchlist \
  -H "Content-Type: application/json" \
  -d '{"symbol":"AAPL","market":"US"}'

# Chat with AI
curl -X POST http://localhost:3000/api/ai/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"What is AAPL price?"}'
```

---

## Changelog

### v1.0.0 (2025-10-01)
- Initial MVP release
- Stock quote, history, search APIs
- Watchlist management
- Alert system
- AI chat and analysis
- Multi-market support (US/HK/CN)
