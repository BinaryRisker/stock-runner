@echo off
echo.
echo ================================
echo Stock Runner MVP Setup
echo ================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js is not installed. Please install Node.js 20+ first.
    exit /b 1
)

echo [OK] Node.js version:
node --version

REM Check package manager
where pnpm >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    set PKG_MANAGER=pnpm
    echo [OK] Using pnpm
) else (
    set PKG_MANAGER=npm
    echo [OK] Using npm
)

echo.
echo Installing dependencies...
call %PKG_MANAGER% install

REM Check if .env.local exists
if not exist .env.local (
    echo.
    echo [WARNING] .env.local not found. Creating from example...
    copy .env.local.example .env.local
    echo [OK] Created .env.local - Please update with your API keys!
) else (
    echo [OK] .env.local exists
)

echo.
echo Generating Prisma client...
call %PKG_MANAGER% prisma generate

echo.
echo Initializing database...
call %PKG_MANAGER% prisma db push --accept-data-loss

echo.
echo ================================
echo Setup Complete!
echo ================================
echo.
echo Next steps:
echo   1. Update .env.local with your OpenAI API key
echo   2. Run '%PKG_MANAGER% dev' to start development server
echo   3. Visit http://localhost:3000
echo.
echo API Endpoints:
echo   - GET  /api/health              - Health check
echo   - GET  /api/stocks/quote        - Stock quote
echo   - GET  /api/stocks/search       - Search stocks
echo   - POST /api/ai/chat             - AI chat
echo.
pause
