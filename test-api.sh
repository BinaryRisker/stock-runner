#!/bin/bash

# API Testing Script for Stock Runner
# Tests all API endpoints to ensure they work correctly

BASE_URL="${1:-http://localhost:3000}"

echo "======================================="
echo "Stock Runner API Test Suite"
echo "======================================="
echo "Base URL: $BASE_URL"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test counter
PASSED=0
FAILED=0

# Function to test API endpoint
test_endpoint() {
    local name=$1
    local url=$2
    local method=${3:-GET}
    local data=$4

    echo -n "Testing: $name... "

    if [ -z "$data" ]; then
        response=$(curl -s -w "\n%{http_code}" -X $method "$BASE_URL$url")
    else
        response=$(curl -s -w "\n%{http_code}" -X $method "$BASE_URL$url" \
            -H "Content-Type: application/json" \
            -d "$data")
    fi

    http_code=$(echo "$response" | tail -n 1)
    body=$(echo "$response" | head -n -1)

    if [ "$http_code" -ge 200 ] && [ "$http_code" -lt 300 ]; then
        echo -e "${GREEN}PASS${NC} (HTTP $http_code)"
        PASSED=$((PASSED + 1))
        return 0
    else
        echo -e "${RED}FAIL${NC} (HTTP $http_code)"
        echo "  Response: $body"
        FAILED=$((FAILED + 1))
        return 1
    fi
}

echo "1. System Health Check"
echo "-----------------------------------"
test_endpoint "Health Check" "/api/health"
echo ""

echo "2. Stock Data APIs"
echo "-----------------------------------"
test_endpoint "Stock Quote (AAPL)" "/api/stocks/quote?symbol=AAPL&market=US"
test_endpoint "Stock Quote (TSLA)" "/api/stocks/quote?symbol=TSLA&market=US"
test_endpoint "Stock History" "/api/stocks/history?symbol=AAPL&market=US&range=1mo&interval=1d"
test_endpoint "Stock Search" "/api/stocks/search?q=Apple"
echo ""

echo "3. Watchlist APIs"
echo "-----------------------------------"
test_endpoint "Get Watchlist" "/api/watchlist"
test_endpoint "Add to Watchlist" "/api/watchlist" "POST" '{"symbol":"AAPL","market":"US"}'
test_endpoint "Add to Watchlist (Duplicate - should fail)" "/api/watchlist" "POST" '{"symbol":"AAPL","market":"US"}'
echo ""

echo "4. Alert APIs"
echo "-----------------------------------"
test_endpoint "Get Alerts" "/api/alerts"
test_endpoint "Create Alert" "/api/alerts" "POST" '{
  "symbol": "AAPL",
  "market": "US",
  "alertType": "price",
  "condition": {"operator": ">=", "value": 200}
}'
echo ""

echo "5. AI APIs (requires OPENAI_API_KEY)"
echo "-----------------------------------"
if [ -z "$SKIP_AI" ]; then
    test_endpoint "Get Chat History" "/api/ai/chat"
    test_endpoint "AI Chat" "/api/ai/chat" "POST" '{"message":"Hello, what can you do?"}'
    test_endpoint "AI Analysis" "/api/ai/analyze" "POST" '{
      "symbol": "AAPL",
      "market": "US",
      "analysisType": "technical"
    }'
else
    echo -e "${YELLOW}Skipped (set SKIP_AI=false to test)${NC}"
fi
echo ""

echo "6. Different Markets"
echo "-----------------------------------"
test_endpoint "US Market (MSFT)" "/api/stocks/quote?symbol=MSFT&market=US"
test_endpoint "HK Market (0700)" "/api/stocks/quote?symbol=0700&market=HK"
test_endpoint "CN Market (600519)" "/api/stocks/quote?symbol=600519&market=CN"
echo ""

echo "======================================="
echo "Test Summary"
echo "======================================="
echo -e "Passed: ${GREEN}$PASSED${NC}"
echo -e "Failed: ${RED}$FAILED${NC}"
echo "Total: $((PASSED + FAILED))"
echo ""

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}All tests passed!${NC}"
    exit 0
else
    echo -e "${RED}Some tests failed. Please check the logs.${NC}"
    exit 1
fi
