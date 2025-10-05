"use client"

import { useState, useEffect } from "react"
import { useQuery, useQueries } from "@tanstack/react-query"
import { Navbar } from "@/components/navbar"
import { StockSearch } from "@/components/stock/stock-search"
import { AddStockModal } from "@/components/add-stock-modal"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { StockQuote, StockSearchResult } from "@/types/stock"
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
import { cn, formatLargeNumber, formatPrice, formatChangePercent, getMarketName } from "@/lib/utils"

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
  const [watchlist, setWatchlist] = useState<string[]>([])
  const [selectedStocks, setSelectedStocks] = useState(popularStocks)
  const [refreshInterval, setRefreshInterval] = useState(30000) // 默认30秒
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [showAddStockModal, setShowAddStockModal] = useState(false)

  // 从localStorage读取设置
  useEffect(() => {
    try {
      const savedSettings = localStorage.getItem('stockRunnerSettings')
      if (savedSettings) {
        const settings = JSON.parse(savedSettings)
        if (settings.trading) {
          setRefreshInterval(settings.trading.refreshInterval || 30000)
          setAutoRefresh(settings.trading.autoRefresh !== false)
        }
      }
    } catch (error) {
      console.error('读取设置失败:', error)
    }
  }, [])

  // 获取所有股票数据
  const { data: stocksData, isLoading, error, refetch } = useQuery({
    queryKey: ['stocks', selectedStocks, refreshInterval],
    queryFn: async ({ signal }) => {
      const results: StockQuote[] = [];
      const errors: string[] = [];
      
      // 串行请求以避免API限制
      for (const { symbol, market } of selectedStocks) {
        // 检查查询是否已被取消
        if (signal?.aborted) {
          break;
        }
        
        let retryCount = 0;
        const maxRetries = 3;
        
        while (retryCount < maxRetries) {
          try {
            // 检查查询是否已被取消
            if (signal?.aborted) {
              break;
            }
            
            const controller = new AbortController();
            let timeoutId: NodeJS.Timeout | null = null;
            
            // 设置超时
            timeoutId = setTimeout(() => {
              if (!signal?.aborted) {
                controller.abort();
              }
            }, 10000);
            
            // 组合信号：既监听查询取消，也监听超时
            const combinedSignal = AbortSignal.any ? 
              AbortSignal.any([controller.signal, signal].filter(Boolean)) : 
              controller.signal;
            
            const response = await fetch(`/api/stocks/quote?symbol=${symbol}&market=${market}`, {
              signal: combinedSignal,
              headers: {
                'Content-Type': 'application/json',
              },
            });
            
            // 清除超时
            if (timeoutId) {
              clearTimeout(timeoutId);
              timeoutId = null;
            }
            
            if (response.ok) {
              const quote = await response.json()
              results.push(quote)
              break; // 成功获取，跳出重试循环
            } else {
              const errorText = await response.text()
              console.error(`获取 ${symbol} 行情失败 (${response.status}):`, errorText)
              
              if (retryCount === maxRetries - 1) {
                errors.push(`${symbol}: ${response.status} ${response.statusText}`)
              }
            }
          } catch (error: any) {
            // 忽略AbortError，这是正常的取消操作
            if (error.name === 'AbortError' || signal?.aborted) {
              console.log(`请求 ${symbol} 被取消`)
              break;
            }
            
            console.error(`获取 ${symbol} 行情失败 (尝试 ${retryCount + 1}/${maxRetries}):`, error)
            
            if (retryCount === maxRetries - 1) {
              errors.push(`${symbol}: ${error instanceof Error ? error.message : 'Network error'}`)
            }
          }
          
          retryCount++;
          if (retryCount < maxRetries && !signal?.aborted) {
            // 重试前等待
            await new Promise(resolve => setTimeout(resolve, 1000 * retryCount))
          }
        }
        
        // 在请求之间添加短暂延迟
        if (!signal?.aborted) {
          await new Promise(resolve => setTimeout(resolve, 500))
        }
      }
      
      // 如果查询被取消，返回空数组
      if (signal?.aborted) {
        return [];
      }
      
      // 如果有错误但也有成功的结果，记录错误但返回可用数据
      if (errors.length > 0) {
        console.warn(`部分股票数据获取失败: ${errors.join(', ')}`)
      }
      
      // 即使没有任何成功的结果也返回空数组，让UI显示空状态
      return results
    },
    refetchInterval: autoRefresh ? refreshInterval : false, // 使用动态刷新间隔
    retry: false, // 不自动重试，避免浪费API配额
    staleTime: Math.min(10000, refreshInterval / 3), // 动态设置staleTime
  })

  const marketStats = stocksData ? {
    totalStocks: stocksData.length,
    upCount: stocksData.filter(s => s.change > 0).length,
    downCount: stocksData.filter(s => s.change < 0).length,
    totalVolume: stocksData.reduce((sum, s) => sum + s.volume, 0),
    totalValue: stocksData.reduce((sum, s) => sum + (s.price * s.volume), 0),
  } : null

  const handleToggleWatchlist = (symbol: string, market: string) => {
    const stockKey = `${market}:${symbol}`
    setWatchlist(prev => 
      prev.includes(stockKey) 
        ? prev.filter(key => key !== stockKey)
        : [...prev, stockKey]
    )
  }

  const handleAddPosition = () => {
    setShowAddStockModal(true)
  }

  const handleAddStock = (stock: { symbol: string; market: 'US' | 'HK' | 'CN' }) => {
    const exists = selectedStocks.some(s =>
      s.symbol === stock.symbol && s.market === stock.market
    )

    if (!exists) {
      setSelectedStocks(prev => [...prev, stock])
    }
  }

  const handleRemoveStock = (symbol: string, market: 'US' | 'HK' | 'CN') => {
    setSelectedStocks(prev =>
      prev.filter(s => !(s.symbol === symbol && s.market === market))
    )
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
              <span className="text-sm font-semibold">LIVE MARKET DATA</span>
              <Sparkles className="ml-2 w-4 h-4 text-yellow-300" />
            </div>
            
            <h1 className="text-5xl md:text-7xl font-black mb-6 leading-tight">
              <span className="gradient-text">PROFESSIONAL</span>
              <br />
              <span className="text-white">TRADING DASHBOARD</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-slate-300 max-w-3xl mx-auto font-light mb-12">
              Real-time Analytics • AI Insights • Global Markets
            </p>
          </div>

          <div className="flex flex-col lg:flex-row items-center justify-center gap-6 max-w-4xl mx-auto">
            <div className="flex-1 w-full">
              <StockSearch 
                onSelectStock={handleSelectStock}
                placeholder="Search stocks, crypto, forex..."
                className="h-14 text-lg rounded-xl bg-white/20 backdrop-blur-sm border-white/30 text-white placeholder:text-white/70 focus:bg-white/30"
              />
            </div>
            <Button
              onClick={() => refetch()}
              disabled={isLoading}
              className="trading-button h-14 px-8 text-lg bg-white text-slate-900 hover:bg-slate-100"
            >
              <RefreshCw className={cn("w-5 h-5 mr-3", isLoading && "animate-spin")} />
              {isLoading ? "Refreshing..." : "Refresh Portfolio"}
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
              <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Market Overview</h2>
              <p className="text-slate-600 dark:text-slate-400">Real-time market statistics and trends</p>
            </div>
            <div className="flex items-center space-x-2 px-4 py-2 bg-green-500/20 rounded-full">
              <div className="pulse-dot"></div>
              <span className="text-sm font-medium text-green-600 dark:text-green-400">Live Updates</span>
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
                  <div className="text-sm opacity-90 mb-1">Portfolio Value</div>
                  <div className="text-3xl font-bold">${marketStats ? formatLargeNumber(marketStats.totalValue) : '0'}</div>
                  <div className="text-sm opacity-75">Total Market Cap</div>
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
                  <div className="text-sm opacity-90 mb-1">Winners</div>
                  <div className="flex items-baseline space-x-2">
                    <div className="text-3xl font-bold">{marketStats ? marketStats.upCount : 0}</div>
                    <div className="text-lg opacity-75">({marketStats ? ((marketStats.upCount / marketStats.totalStocks) * 100).toFixed(0) : 0}%)</div>
                  </div>
                  <div className="text-sm opacity-75">Positive Movement</div>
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
                  <div className="text-sm opacity-90 mb-1">Losers</div>
                  <div className="flex items-baseline space-x-2">
                    <div className="text-3xl font-bold">{marketStats ? marketStats.downCount : 0}</div>
                    <div className="text-lg opacity-75">({marketStats ? ((marketStats.downCount / marketStats.totalStocks) * 100).toFixed(0) : 0}%)</div>
                  </div>
                  <div className="text-sm opacity-75">Negative Movement</div>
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
                  <div className="text-sm opacity-90 mb-1">Volume</div>
                  <div className="text-3xl font-bold">{marketStats ? formatLargeNumber(marketStats.totalVolume) : '0'}</div>
                  <div className="text-sm opacity-75">Total Traded</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Stock Positions Grid */}
        <section>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Live Positions</h2>
              <p className="text-slate-600 dark:text-slate-400">Real-time quotes with professional analytics</p>
            </div>
            <Button
              onClick={handleAddPosition}
              className="trading-button"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Position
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
                          ${formatPrice(stock.price)}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          Prev: ${formatPrice(stock.previousClose)}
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
                            {isPositive ? '+' : ''}${formatPrice(stock.change)}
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
                          ${formatPrice(stock.high)}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">Low</div>
                        <div className="text-sm font-bold price-negative font-mono">
                          ${formatPrice(stock.low)}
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
                        No Stock Data Available
                      </h3>
                      <p className="text-slate-600 dark:text-slate-400 text-lg max-w-md mx-auto mb-6">
                        Unable to fetch stock data from available providers. This may be due to API limits or service unavailability.
                      </p>
                      <div className="space-y-3">
                        <Button 
                          onClick={() => refetch()}
                          className="trading-button mr-4"
                          disabled={isLoading}
                        >
                          <RefreshCw className={`w-5 h-5 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                          {isLoading ? 'Refreshing...' : 'Retry Fetch'}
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
