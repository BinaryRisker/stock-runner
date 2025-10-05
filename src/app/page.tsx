"use client"

import { useState, useEffect, useCallback } from "react"
import { useQuery, useQueries } from "@tanstack/react-query"
import { Navbar } from "@/components/navbar"
import { StockSearch } from "@/components/stock/stock-search"
import { AddStockModal } from "@/components/add-stock-modal"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { StockQuote, StockSearchResult } from "@/types/stock"
import { useI18n } from "@/components/i18n-provider"
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  BarChart3,
  Star,
  Plus,
  RefreshCw,
  Activity,
  Eye,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  Target,
  Flame,
  Zap,
  PieChart,
  Globe,
  X
} from "lucide-react"
import { cn, formatLargeNumber, formatPrice, formatChangePercent, getMarketName, getMarketCurrency } from "@/lib/utils"

const popularStocks = [
  { symbol: "AAPL", market: "US" as const },
  { symbol: "TSLA", market: "US" as const },
  { symbol: "MSFT", market: "US" as const },
  { symbol: "GOOGL", market: "US" as const },
  { symbol: "00700", market: "HK" as const },
  { symbol: "09988", market: "HK" as const },
  { symbol: "600519", market: "CN" as const },
  { symbol: "000858", market: "CN" as const },
]

export default function Dashboard() {
  const { t, formatPrice: formatPriceI18n, currency } = useI18n()
  const [watchlist, setWatchlist] = useState<string[]>([])
  const [watchlistMap, setWatchlistMap] = useState<Record<string, number>>({})
  const [selectedStocks, setSelectedStocks] = useState(popularStocks)
  const [refreshInterval, setRefreshInterval] = useState(30000) // 默认30秒
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [showAddStockModal, setShowAddStockModal] = useState(false)
  const [formattedPrices, setFormattedPrices] = useState<Record<string, string>>({})

  // 简单的货币格式化函数，避免useEffect无限循环
  const formatPriceWithCurrency = useCallback(async (amount: number, originalCurrency: string, key: string) => {
    try {
      const formatted = await formatPriceI18n(amount, originalCurrency)
      setFormattedPrices(prev => ({ ...prev, [key]: formatted }))
      return formatted
    } catch (error) {
      const symbol = currency === 'CNY' ? '¥' : currency === 'HKD' ? 'HK$' : '$'
      const fallback = `${symbol}${formatPrice(amount)}`
      setFormattedPrices(prev => ({ ...prev, [key]: fallback }))
      return fallback
    }
  }, [formatPriceI18n, currency])

  // 当货币变化时清空缓存，让价格重新格式化
  useEffect(() => {
    setFormattedPrices({})
  }, [currency])

  // 从localStorage和后端读取设置与自选
  useEffect(() => {
    try {
      const savedSettings = localStorage.getItem('stockRunnerSettings')
      if (savedSettings) {
        const settings = JSON.parse(savedSettings)
        if (settings.trading) {
          setRefreshInterval(settings.trading.refreshInterval || 30000)
          setAutoRefresh(settings.trading.autoRefresh !== false)
          if (settings.trading.dataSources) {
            // 优先级在后端使用，这里无需处理
          }
        }
      }
      const savedSelected = localStorage.getItem('stockRunnerSelected')
      if (savedSelected) {
        const parsed = JSON.parse(savedSelected)
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSelectedStocks(parsed)
        }
      }
      const savedWatch = localStorage.getItem('stockRunnerWatchlist')
      if (savedWatch) {
        const parsed = JSON.parse(savedWatch)
        if (Array.isArray(parsed)) setWatchlist(parsed)
      }
    } catch (error) {
      console.error('读取设置失败:', error)
    }
    // 同步后端设置
    ;(async () => {
      try {
        const res = await fetch('/api/settings', { cache: 'no-store' })
        if (res.ok) {
          const data = await res.json()
          if (Array.isArray(data?.selectedStocks) && data.selectedStocks.length > 0) {
            setSelectedStocks(data.selectedStocks)
          }
        }
      } catch {}
    })()
  }, [])

  // 持久化自选与关注
  useEffect(() => {
    try {
      localStorage.setItem('stockRunnerSelected', JSON.stringify(selectedStocks))
    } catch {}
  }, [selectedStocks])
  useEffect(() => {
    try {
      localStorage.setItem('stockRunnerWatchlist', JSON.stringify(watchlist))
    } catch {}
  }, [watchlist])

  // 从数据库加载关注列表
  useEffect(() => {
    ;(async () => {
      try {
        const res = await fetch('/api/watchlist', { cache: 'no-store' })
        if (!res.ok) return
        const data = await res.json()
        const keys: string[] = []
        const idMap: Record<string, number> = {}
        for (const item of data.items || []) {
          const key = `${item.market}:${item.symbol}`
          keys.push(key)
          idMap[key] = item.id
        }
        setWatchlist(keys)
        setWatchlistMap(idMap)
      } catch {}
    })()
  }, [])

  // 按股票分别查询，实现逐卡加载与增删单卡刷新
  const quoteQueries = useQueries({
    queries: selectedStocks.map(({ symbol, market }) => ({
      queryKey: ['quote', market, symbol],
      queryFn: async ({ signal }) => {
        let retryCount = 0;
        const maxRetries = 3;
        while (retryCount < maxRetries) {
          try {
            const controller = new AbortController();
            let timeoutId: NodeJS.Timeout | null = null;
            timeoutId = setTimeout(() => {
              if (!signal?.aborted) controller.abort();
            }, 10000);
            const combinedSignal = (AbortSignal as any).any
              ? (AbortSignal as any).any([controller.signal, signal].filter(Boolean))
              : controller.signal;
            // 将设置中的数据源优先级通过头部传递给后端
            let prefHeader = ''
            try {
              const saved = localStorage.getItem('stockRunnerSettings')
              if (saved) {
                const s = JSON.parse(saved)
                const intl = s?.trading?.dataSources?.US
                const hk = s?.trading?.dataSources?.HK
                const cn = s?.trading?.dataSources?.CN
                prefHeader = JSON.stringify({ intl: intl, cn: cn })
              }
            } catch {}

            const response = await fetch(`/api/stocks/quote?symbol=${symbol}&market=${market}`, {
              signal: combinedSignal,
              headers: { 'Content-Type': 'application/json', 'x-stockrunner-preference': prefHeader },
            });
            if (timeoutId) { clearTimeout(timeoutId); timeoutId = null; }
            if (response.ok) {
              const quote = await response.json();
              return quote as StockQuote;
            }
          } catch (e) {
            if ((e as any)?.name === 'AbortError' || signal?.aborted) break;
          }
          retryCount++;
          if (retryCount < maxRetries && !signal?.aborted) {
            await new Promise(r => setTimeout(r, 500 * retryCount));
          }
        }
        throw new Error(`Failed to fetch quote for ${market}:${symbol}`);
      },
      refetchInterval: autoRefresh ? refreshInterval : false,
      retry: false,
      staleTime: Math.min(10000, Math.floor(refreshInterval / 3)),
    }))
  })

  const quotesMap = new Map<string, StockQuote>();
  quoteQueries.forEach((q, idx) => {
    const key = `${selectedStocks[idx]?.market}:${selectedStocks[idx]?.symbol}`;
    if (q.data) quotesMap.set(key, q.data as StockQuote);
  });
  const stocksData = selectedStocks
    .map(s => quotesMap.get(`${s.market}:${s.symbol}`))
    .filter((v): v is StockQuote => Boolean(v));

  const isLoading = quoteQueries.some(q => q.isLoading) && stocksData.length === 0;
  const refetchAll = () => quoteQueries.forEach(q => q.refetch && q.refetch());

  const marketStats = stocksData ? {
    totalStocks: stocksData.length,
    upCount: stocksData.filter(s => s.change > 0).length,
    downCount: stocksData.filter(s => s.change < 0).length,
    totalVolume: stocksData.reduce((sum, s) => sum + s.volume, 0),
    totalValue: stocksData.reduce((sum, s) => sum + (s.price * s.volume), 0),
  } : null

  // 格式化价格当股票数据或货币变化时 - 暂时禁用以修复卡死问题
  /*
  useEffect(() => {
    if (!stocksData || stocksData.length === 0) {
      setFormattedPrices({}) // 清空格式化价格
      return
    }

    let isCancelled = false // 防止竞态条件

    const formatAllPrices = async () => {
      try {
        const pricePromises: Promise<[string, string]>[] = []
        
        for (const stock of stocksData) {
          const stockKey = `${stock.market}:${stock.symbol}`
          const originalCurrency = stock.currency || getMarketCurrency(stock.market)
          
          pricePromises.push(
            formatPriceI18n(stock.price, originalCurrency).then(price => [`${stockKey}-price`, price]),
            formatPriceI18n(stock.previousClose, originalCurrency).then(prev => [`${stockKey}-prevClose`, prev]),
            formatPriceI18n(Math.abs(stock.change), originalCurrency).then(change => [`${stockKey}-change`, change]),
            formatPriceI18n(stock.high, originalCurrency).then(high => [`${stockKey}-high`, high]),
            formatPriceI18n(stock.low, originalCurrency).then(low => [`${stockKey}-low`, low])
          )
        }

        const results = await Promise.all(pricePromises)
        
        if (!isCancelled) {
          const newFormattedPrices: Record<string, string> = {}
          results.forEach(([key, value]) => {
            newFormattedPrices[key] = value
          })
          setFormattedPrices(newFormattedPrices)
        }
      } catch (error) {
        if (!isCancelled) {
          console.error('Failed to format prices:', error)
        }
      }
    }

    formatAllPrices()

    return () => {
      isCancelled = true // 清理函数
    }
  }, [stocksData.length, currency]) // 只依赖于股票数量和货币
  */

  const handleToggleWatchlist = (symbol: string, market: string) => {
    const stockKey = `${market}:${symbol}`
    setWatchlist(prev => {
      if (prev.includes(stockKey)) {
        // 删除
        const id = watchlistMap[stockKey]
        if (id) {
          fetch(`/api/watchlist?id=${id}`, { method: 'DELETE' }).catch(() => {})
        }
        const next = prev.filter(key => key !== stockKey)
        const { [stockKey]: _, ...rest } = watchlistMap
        setWatchlistMap(rest)
        return next
      } else {
        // 添加
        fetch('/api/watchlist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ symbol, market }),
        })
          .then(r => r.json())
          .then(data => {
            if (data?.item?.id) {
              setWatchlistMap(m => ({ ...m, [stockKey]: data.item.id }))
            }
          })
          .catch(() => {})
        return [...prev, stockKey]
      }
    })
  }

  const handleAddPosition = () => {
    setShowAddStockModal(true)
  }

  const handleAddStock = (stock: { symbol: string; market: 'US' | 'HK' | 'CN' }) => {
    const exists = selectedStocks.some(s =>
      s.symbol === stock.symbol && s.market === stock.market
    )

    if (!exists) {
      setSelectedStocks(prev => {
        const next = [...prev, stock]
        // 同步到后端
        fetch('/api/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ selectedStocks: next }),
        }).catch(() => {})
        return next
      })
    }
  }

  const handleRemoveStock = (symbol: string, market: 'US' | 'HK' | 'CN') => {
    setSelectedStocks(prev => {
      const next = prev.filter(s => !(s.symbol === symbol && s.market === market))
      fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ selectedStocks: next }),
      }).catch(() => {})
      return next
    })
  }

  const handleSelectStock = (stock: StockSearchResult) => {
    const newStock = { 
      symbol: stock.symbol, 
      market: stock.exchange.includes('NASDAQ') || stock.exchange.includes('NYSE') ? 'US' as const :
              stock.exchange.includes('HK') ? 'HK' as const : 'CN' as const
    }
    
    const exists = selectedStocks.some(s => 
      s.symbol === newStock.symbol && s.market === newStock.market
    )
    
    if (!exists) {
      setSelectedStocks(prev => [...prev, newStock])
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="trading-hero text-white py-20">
        <div className="relative z-10 container mx-auto px-6 text-center">
          <div className="mb-8">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 mb-6">
              <div className="pulse-dot mr-3"></div>
              <span className="text-sm font-semibold">{t.liveMarketData.toUpperCase()}</span>
              <Sparkles className="ml-2 w-4 h-4 text-yellow-300" />
            </div>
            
            <h1 className="text-5xl md:text-7xl font-black mb-6 leading-tight">
              <span className="gradient-text">{t.professionalTradingDashboard.split(' ')[0].toUpperCase()}</span>
              <br />
              <span className="text-white">{t.professionalTradingDashboard.split(' ').slice(1).join(' ').toUpperCase()}</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-slate-300 max-w-3xl mx-auto font-light mb-12">
              {t.realTimeAnalytics} • {t.aiInsights} • {t.globalMarkets}
            </p>
          </div>

          <div className="flex flex-col lg:flex-row items-center justify-center gap-6 max-w-4xl mx-auto">
            <div className="flex-1 w-full">
              <StockSearch 
                onSelectStock={handleSelectStock}
                placeholder={t.searchStocks}
                className="h-14 text-lg rounded-xl bg-white/20 backdrop-blur-sm border-white/30 text-white placeholder:text-white/70 focus:bg-white/30"
              />
            </div>
            <Button
              onClick={() => refetchAll()}
              disabled={isLoading}
              className="trading-button h-14 px-8 text-lg bg-white text-slate-900 hover:bg-slate-100"
            >
              <RefreshCw className={cn("w-5 h-5 mr-3", isLoading && "animate-spin")} />
              {isLoading ? t.loading : t.refreshPortfolio}
            </Button>
          </div>
        </div>
        
        {/* Background Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-20 w-72 h-72 bg-blue-500/20 rounded-full blur-3xl floating-element"></div>
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl floating-element" style={{animationDelay: '2s'}}></div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-6 py-12 space-y-12">
        {/* Market Overview Stats */}
        <section>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">{t.marketOverview}</h2>
              <p className="text-slate-600 dark:text-slate-400">{t.realTimeAnalytics}</p>
            </div>
            <div className="flex items-center space-x-2 px-4 py-2 bg-green-500/20 rounded-full">
              <div className="pulse-dot"></div>
              <span className="text-sm font-medium text-green-600 dark:text-green-400">{t.liveMarketData}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Portfolio Value */}
            <div className="bg-gradient-to-br from-blue-500 to-blue-700 text-white rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-white/20 rounded-xl">
                  <PieChart className="w-8 h-8" />
                </div>
                <div>
                  <div className="text-sm opacity-90 mb-1">{t.portfolioValue}</div>
                  <div className="text-3xl font-bold">${marketStats ? formatLargeNumber(marketStats.totalValue) : '0'}</div>
                  <div className="text-sm opacity-75">{t.totalMarketCap}</div>
                </div>
              </div>
            </div>

            {/* Winners */}
            <div className="bg-gradient-to-br from-emerald-500 to-green-600 text-white rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-white/20 rounded-xl">
                  <TrendingUp className="w-8 h-8" />
                </div>
                <div>
                  <div className="text-sm opacity-90 mb-1">{t.winners}</div>
                  <div className="flex items-baseline space-x-2">
                    <div className="text-3xl font-bold">{marketStats ? marketStats.upCount : 0}</div>
                    <div className="text-lg opacity-75">({marketStats ? ((marketStats.upCount / marketStats.totalStocks) * 100).toFixed(0) : 0}%)</div>
                  </div>
                  <div className="text-sm opacity-75">{t.positiveMovement}</div>
                </div>
              </div>
            </div>

            {/* Losers */}
            <div className="bg-gradient-to-br from-red-500 to-rose-600 text-white rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-white/20 rounded-xl">
                  <TrendingDown className="w-8 h-8" />
                </div>
                <div>
                  <div className="text-sm opacity-90 mb-1">{t.losers}</div>
                  <div className="flex items-baseline space-x-2">
                    <div className="text-3xl font-bold">{marketStats ? marketStats.downCount : 0}</div>
                    <div className="text-lg opacity-75">({marketStats ? ((marketStats.downCount / marketStats.totalStocks) * 100).toFixed(0) : 0}%)</div>
                  </div>
                  <div className="text-sm opacity-75">{t.negativeMovement}</div>
                </div>
              </div>
            </div>

            {/* Volume */}
            <div className="bg-gradient-to-br from-purple-500 to-indigo-600 text-white rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-white/20 rounded-xl">
                  <Activity className="w-8 h-8" />
                </div>
                <div>
                  <div className="text-sm opacity-90 mb-1">{t.volume}</div>
                  <div className="text-3xl font-bold">{marketStats ? formatLargeNumber(marketStats.totalVolume) : '0'}</div>
                  <div className="text-sm opacity-75">{t.totalTraded}</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Stock Positions Grid */}
        <section>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">{t.livePositions}</h2>
              <p className="text-slate-600 dark:text-slate-400">{t.realTimeAnalytics}</p>
            </div>
            <Button
              onClick={handleAddPosition}
              className="trading-button"
            >
              <Plus className="w-4 h-4 mr-2" />
              {t.addPosition}
            </Button>
          </div>

          <div className="grid grid-cols-auto-fit-350 gap-6">
            {stocksData && stocksData.length > 0 ? (
              stocksData.map((stock) => {
                const stockKey = `${stock.market}:${stock.symbol}`
                const isInWatchlist = watchlist.includes(stockKey)
                const isPositive = stock.change > 0
                const isNegative = stock.change < 0
                
                return (
                  <div key={stockKey} className="stock-card group">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="text-xl font-bold text-slate-900 dark:text-white">{stock.symbol}</h3>
                          <span className={cn(
                            "market-badge",
                            stock.market === 'US' && "market-badge-us",
                            stock.market === 'HK' && "market-badge-hk",
                            stock.market === 'CN' && "market-badge-cn"
                          )}>
                            {getMarketName(stock.market)}
                          </span>
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-400 font-medium truncate">{stock.name}</p>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        className={cn(
                          "w-10 h-10 rounded-xl transition-all duration-200",
                          isInWatchlist
                            ? "text-yellow-500 bg-yellow-100 dark:bg-yellow-900/30"
                            : "opacity-0 group-hover:opacity-100 hover:bg-slate-100 dark:hover:bg-slate-700"
                        )}
                        onClick={() => handleToggleWatchlist(stock.symbol, stock.market)}
                      >
                        <Star className={cn("w-4 h-4", isInWatchlist && "fill-current")} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="w-10 h-10 rounded-xl transition-all duration-200 opacity-0 group-hover:opacity-100 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-500 hover:text-red-600"
                        onClick={() => handleRemoveStock(stock.symbol, stock.market)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                    {/* Price Display */}
                    <div className="flex items-end justify-between mb-6">
                      <div>
                        <div className="text-3xl font-bold text-slate-900 dark:text-white font-mono mb-1">
                          {formattedPrices[`${stockKey}-price`] || (() => {
                            const originalCurrency = stock.currency || getMarketCurrency(stock.market)
                            formatPriceWithCurrency(stock.price, originalCurrency, `${stockKey}-price`)
                            return `$${formatPrice(stock.price)}`
                          })()}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          Prev: {formattedPrices[`${stockKey}-prevClose`] || (() => {
                            const originalCurrency = stock.currency || getMarketCurrency(stock.market)
                            formatPriceWithCurrency(stock.previousClose, originalCurrency, `${stockKey}-prevClose`)
                            return `$${formatPrice(stock.previousClose)}`
                          })()}
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <div className={cn(
                          "flex items-center justify-end space-x-1 text-lg font-bold mb-1",
                          isPositive && "price-positive",
                          isNegative && "price-negative",
                          !isPositive && !isNegative && "price-neutral"
                        )}>
                          {isPositive && <ArrowUpRight className="w-4 h-4" />}
                          {isNegative && <ArrowDownRight className="w-4 h-4" />}
                          <span className="font-mono">
                            {isPositive ? '+' : ''}{formattedPrices[`${stockKey}-change`] || (() => {
                              const originalCurrency = stock.currency || getMarketCurrency(stock.market)
                              formatPriceWithCurrency(Math.abs(stock.change), originalCurrency, `${stockKey}-change`)
                              return `$${formatPrice(Math.abs(stock.change))}`
                            })()}
                          </span>
                        </div>
                        <div className={cn(
                          "text-sm font-semibold",
                          isPositive && "price-positive",
                          isNegative && "price-negative",
                          !isPositive && !isNegative && "price-neutral"
                        )}>
                          {formatChangePercent(stock.changePercent)}
                        </div>
                      </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                      <div className="text-center">
                        <div className="text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">High</div>
                        <div className="text-sm font-bold price-positive font-mono">
                          {formattedPrices[`${stockKey}-high`] || (() => {
                            const originalCurrency = stock.currency || getMarketCurrency(stock.market)
                            formatPriceWithCurrency(stock.high, originalCurrency, `${stockKey}-high`)
                            return `$${formatPrice(stock.high)}`
                          })()}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">Low</div>
                        <div className="text-sm font-bold price-negative font-mono">
                          {formattedPrices[`${stockKey}-low`] || (() => {
                            const originalCurrency = stock.currency || getMarketCurrency(stock.market)
                            formatPriceWithCurrency(stock.low, originalCurrency, `${stockKey}-low`)
                            return `$${formatPrice(stock.low)}`
                          })()}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">Volume</div>
                        <div className="text-sm font-bold text-slate-900 dark:text-white">
                          {formatLargeNumber(stock.volume)}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })
            ) : isLoading ? (
              Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="trading-card p-6">
                  <div className="space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="space-y-2">
                        <div className="loading-skeleton h-6 w-16"></div>
                        <div className="loading-skeleton h-4 w-24"></div>
                      </div>
                      <div className="loading-skeleton h-10 w-10 rounded-xl"></div>
                    </div>
                    <div className="flex justify-between items-end">
                      <div className="space-y-2">
                        <div className="loading-skeleton h-8 w-20"></div>
                        <div className="loading-skeleton h-3 w-16"></div>
                      </div>
                      <div className="space-y-2">
                        <div className="loading-skeleton h-6 w-12"></div>
                        <div className="loading-skeleton h-4 w-10"></div>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                      <div className="loading-skeleton h-8"></div>
                      <div className="loading-skeleton h-8"></div>
                      <div className="loading-skeleton h-8"></div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full">
                <div className="trading-card p-16 text-center border-2 border-dashed border-slate-300 dark:border-slate-600">
                  <div className="space-y-6">
                    <div className="mx-auto w-24 h-24 bg-gradient-to-br from-red-500 to-orange-600 rounded-full flex items-center justify-center">
                      <Activity className="w-12 h-12 text-white" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                        {t.noStockData}
                      </h3>
                      <p className="text-slate-600 dark:text-slate-400 text-lg max-w-md mx-auto mb-6">
                        Unable to fetch stock data from available providers. This may be due to API limits or service unavailability.
                      </p>
                      <div className="space-y-3">
                        <Button 
                          onClick={() => refetchAll()}
                          className="trading-button mr-4"
                          disabled={isLoading}
                        >
                          <RefreshCw className={`w-5 h-5 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                          {isLoading ? t.loading : t.retryFetch}
                        </Button>
                        <div className="text-sm text-slate-500 dark:text-slate-400">
                          Free API limits may have been reached. Try again later.
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* 添加股票模态框 */}
      <AddStockModal
        isOpen={showAddStockModal}
        onClose={() => setShowAddStockModal(false)}
        onAddStock={handleAddStock}
        existingStocks={selectedStocks}
      />
    </div>
  )
}
