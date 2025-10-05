#!/bin/bash

echo "🚀 Initializing Stock Runner MVP..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 20+ first."
    exit 1
fi

echo "✅ Node.js version: $(node --version)"

# Check if pnpm is installed, if not use npm
if command -v pnpm &> /dev/null; then
    PKG_MANAGER="pnpm"
    echo "✅ Using pnpm"
else
    PKG_MANAGER="npm"
    echo "✅ Using npm"
fi

# Install dependencies
echo "📦 Installing dependencies..."
$PKG_MANAGER install

# Check if .env.local exists
if [ ! -f .env.local ]; then
    echo "⚠️  .env.local not found. Creating from example..."
    cp .env.local.example .env.local
    echo "✅ Created .env.local - Please update with your API keys!"
else
    echo "✅ .env.local exists"
fi

# Generate Prisma client
echo "🔧 Generating Prisma client..."
$PKG_MANAGER prisma generate

# Push database schema (creates SQLite file)
echo "🗄️  Initializing database..."
$PKG_MANAGER prisma db push --accept-data-loss

# Create a default user
echo "👤 Creating default user..."
$PKG_MANAGER prisma db execute --stdin <<EOF
INSERT INTO User (id, email, name, createdAt, updatedAt)
VALUES (1, 'default@stockrunner.com', 'Default User', datetime('now'), datetime('now'))
ON CONFLICT (id) DO NOTHING;
EOF

echo ""
echo "✨ Stock Runner MVP is ready!"
echo ""
echo "Next steps:"
echo "  1. Update .env.local with your OpenAI API key"
echo "  2. Run '$PKG_MANAGER dev' to start development server"
echo "  3. Visit http://localhost:3000"
echo ""
echo "API Endpoints:"
echo "  - GET  /api/health                    - Health check"
echo "  - GET  /api/stocks/quote              - Stock quote"
echo "  - GET  /api/stocks/search             - Search stocks"
echo "  - POST /api/ai/chat                   - AI chat"
echo ""
