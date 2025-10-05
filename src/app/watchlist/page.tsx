"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Navbar } from "@/components/navbar"
import { StockList } from "@/components/stock/stock-list"
import { StockSearch } from "@/components/stock/stock-search"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { StockQuote, StockSearchResult } from "@/types/stock"
import { 
  Star,
  Plus,
  Trash2,
  FolderPlus,
  Search,
  TrendingUp,
  TrendingDown
} from "lucide-react"
import { cn, formatChangePercent } from "@/lib/utils"

// 模拟自选股数据
const mockWatchlistStocks = [
  { symbol: "AAPL", market: "US" as const, group: "科技股" },
  { symbol: "TSLA", market: "US" as const, group: "科技股" },
  { symbol: "MSFT", market: "US" as const, group: "科技股" },
  { symbol: "00700", market: "HK" as const, group: "港股" },
  { symbol: "09988", market: "HK" as const, group: "港股" },
  { symbol: "600519", market: "CN" as const, group: "消费股" },
]

export default function WatchlistPage() {
  const [watchlistStocks, setWatchlistStocks] = useState(mockWatchlistStocks)
  const [selectedGroup, setSelectedGroup] = useState("全部")
  const [searchQuery, setSearchQuery] = useState("")

  // 获取自选股行情数据
  const { data: stocksData, isLoading } = useQuery({
    queryKey: ['watchlist-stocks', watchlistStocks],
    queryFn: async () => {
      const promises = watchlistStocks.map(async ({ symbol, market }) => {
        try {
          const response = await fetch(`/api/stocks/quote?symbol=${symbol}&market=${market}`)
          if (response.ok) {
            return await response.json()
          }
          return null
        } catch (error) {
          console.error(`获取 ${symbol} 行情失败:`, error)
          return null
        }
      })
      
      const results = await Promise.all(promises)
      return results.filter(Boolean) as StockQuote[]
    },
    refetchInterval: 5000, // 5秒刷新一次
  })

  // 获取分组列表
  const groups = ["全部", ...Array.from(new Set(watchlistStocks.map(s => s.group)))]

  // 过滤股票数据
  const filteredStocks = stocksData?.filter(stock => {
    const matchesGroup = selectedGroup === "全部" || 
      watchlistStocks.find(w => w.symbol === stock.symbol && w.market === stock.market)?.group === selectedGroup
    
    const matchesSearch = !searchQuery || 
      stock.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
      stock.name.toLowerCase().includes(searchQuery.toLowerCase())
    
    return matchesGroup && matchesSearch
  }) || []

  // 统计数据
  const stats = stocksData ? {
    total: stocksData.length,
    up: stocksData.filter(s => s.change > 0).length,
    down: stocksData.filter(s => s.change < 0).length,
    avgChange: stocksData.reduce((sum, s) => sum + s.changePercent, 0) / stocksData.length,
  } : null

  // 处理添加股票
  const handleAddStock = (stock: StockSearchResult) => {
    const market = stock.exchange.includes('NASDAQ') || stock.exchange.includes('NYSE') ? 'US' as const :
                  stock.exchange.includes('HK') ? 'HK' as const : 'CN' as const
    
    const exists = watchlistStocks.some(s => s.symbol === stock.symbol && s.market === market)
    if (!exists) {
      setWatchlistStocks(prev => [...prev, { 
        symbol: stock.symbol, 
        market, 
        group: market === 'US' ? '美股' : market === 'HK' ? '港股' : 'A股'
      }])
    }
  }

  // 处理移除股票
  const handleRemoveStock = (symbol: string, market: string) => {
    setWatchlistStocks(prev => 
      prev.filter(s => !(s.symbol === symbol && s.market === market))
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 py-6">
        {/* 页面标题 */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground flex items-center space-x-3">
              <Star className="h-8 w-8 text-yellow-500" />
              <span>我的自选股</span>
            </h1>
            <p className="text-muted-foreground mt-1">
              管理和监控您关注的股票
            </p>
          </div>
        </div>

        {/* 统计卡片 */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <Star className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">总计</span>
                </div>
                <div className="text-2xl font-bold mt-1">{stats.total}</div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-4 w-4 text-red-500" />
                  <span className="text-sm text-muted-foreground">上涨</span>
                </div>
                <div className="text-2xl font-bold mt-1 text-red-500">{stats.up}</div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <TrendingDown className="h-4 w-4 text-green-600" />
                  <span className="text-sm text-muted-foreground">下跌</span>
                </div>
                <div className="text-2xl font-bold mt-1 text-green-600">{stats.down}</div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-muted-foreground">平均涨幅</span>
                </div>
                <div className={cn(
                  "text-2xl font-bold mt-1",
                  stats.avgChange > 0 ? "text-red-500" : stats.avgChange < 0 ? "text-green-600" : "text-muted-foreground"
                )}>
                  {formatChangePercent(stats.avgChange)}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* 左侧工具栏 */}
          <div className="lg:col-span-1 space-y-6">
            {/* 添加股票 */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center space-x-2">
                  <Plus className="h-5 w-5" />
                  <span>添加股票</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <StockSearch 
                  onSelectStock={handleAddStock}
                  placeholder="搜索股票..."
                />
              </CardContent>
            </Card>

            {/* 分组筛选 */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">分组筛选</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {groups.map((group) => (
                    <Button
                      key={group}
                      variant={selectedGroup === group ? "default" : "ghost"}
                      className="w-full justify-start"
                      onClick={() => setSelectedGroup(group)}
                    >
                      {group}
                      {group !== "全部" && (
                        <span className="ml-auto text-xs">
                          {watchlistStocks.filter(s => s.group === group).length}
                        </span>
                      )}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* 快速操作 */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">快速操作</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start">
                  <FolderPlus className="h-4 w-4 mr-2" />
                  新建分组
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Trash2 className="h-4 w-4 mr-2" />
                  批量删除
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* 右侧股票列表 */}
          <div className="lg:col-span-3 space-y-6">
            {/* 搜索和排序 */}
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="搜索自选股..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <Button variant="outline" size="sm">
                    排序
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* 股票列表 */}
            <div>
              {filteredStocks.length > 0 ? (
                <StockList
                  stocks={filteredStocks}
                  watchlist={watchlistStocks.map(s => `${s.market}:${s.symbol}`)}
                  onToggleWatchlist={handleRemoveStock}
                  loading={isLoading}
                />
              ) : (
                <Card>
                  <CardContent className="p-12 text-center">
                    <Star className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                    <h3 className="text-lg font-medium text-foreground mb-2">
                      {searchQuery ? "未找到匹配的股票" : "自选股为空"}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      {searchQuery ? "尝试使用其他关键词搜索" : "添加一些股票到自选股开始监控"}
                    </p>
                    {!searchQuery && (
                      <Button>
                        <Plus className="h-4 w-4 mr-2" />
                        添加股票
                      </Button>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
