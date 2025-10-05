"use client"

import React, { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Navbar } from "@/components/navbar"
import { StockList } from "@/components/stock/stock-list"
import { StockSearch } from "@/components/stock/stock-search"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { StockQuote, StockSearchResult } from "@/types/stock"
import { useI18n } from "@/components/i18n-provider"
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
  { symbol: "AAPL", market: "US" as const, group: "technology" },
  { symbol: "TSLA", market: "US" as const, group: "technology" },
  { symbol: "MSFT", market: "US" as const, group: "technology" },
  { symbol: "00700", market: "HK" as const, group: "hongKongStocks" },
  { symbol: "09988", market: "HK" as const, group: "hongKongStocks" },
  { symbol: "600519", market: "CN" as const, group: "consumerStocks" },
]

export default function WatchlistPage() {
  const { t } = useI18n()
  const [watchlistStocks, setWatchlistStocks] = useState(mockWatchlistStocks)
  const [selectedGroup, setSelectedGroup] = useState("")

  // 获取翻译后的分组名称
  const getTranslatedGroupName = (groupKey: string) => {
    if (groupKey === "technology") return t.stockGroups.technology
    if (groupKey === "hongKongStocks") return t.stockGroups.hongKongStocks
    if (groupKey === "consumerStocks") return t.stockGroups.consumerStocks
    if (groupKey === "usStocks") return t.stockGroups.usStocks
    if (groupKey === "aStocks") return t.stockGroups.aStocks
    if (groupKey === "financialStocks") return t.stockGroups.financialStocks
    if (groupKey === "energyStocks") return t.stockGroups.energyStocks
    if (groupKey === "healthcareStocks") return t.stockGroups.healthcareStocks
    if (groupKey === "industrialStocks") return t.stockGroups.industrialStocks
    return groupKey
  }

  // 初始化selectedGroup为翻译后的"全部"
  React.useEffect(() => {
    setSelectedGroup(t.all)
  }, [t.all])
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
  const groups = [t.all, ...Array.from(new Set(watchlistStocks.map(s => getTranslatedGroupName(s.group))))]

  // 过滤股票数据
  const filteredStocks = stocksData?.filter(stock => {
    const stockItem = watchlistStocks.find(w => w.symbol === stock.symbol && w.market === stock.market)
    const matchesGroup = selectedGroup === t.all || 
      (stockItem && getTranslatedGroupName(stockItem.group) === selectedGroup)
    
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
      // 根据市场分配默认分组键
      const groupKey = market === 'US' ? 'usStocks' : 
                      market === 'HK' ? 'hongKongStocks' : 
                      'aStocks'
      
      setWatchlistStocks(prev => [...prev, { 
        symbol: stock.symbol, 
        market, 
        group: groupKey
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
              <span>{t.myWatchlist}</span>
            </h1>
            <p className="text-muted-foreground mt-1">
              {t.manageAndMonitorStocks}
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
                  <span className="text-sm text-muted-foreground">{t.total}</span>
                </div>
                <div className="text-2xl font-bold mt-1">{stats.total}</div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-4 w-4 text-red-500" />
                  <span className="text-sm text-muted-foreground">{t.up}</span>
                </div>
                <div className="text-2xl font-bold mt-1 text-red-500">{stats.up}</div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <TrendingDown className="h-4 w-4 text-green-600" />
                  <span className="text-sm text-muted-foreground">{t.down}</span>
                </div>
                <div className="text-2xl font-bold mt-1 text-green-600">{stats.down}</div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-muted-foreground">{t.avgChange}</span>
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
                  <span>{t.addStock}</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <StockSearch 
                  onSelectStock={handleAddStock}
                  placeholder={t.searchStocks}
                />
              </CardContent>
            </Card>

            {/* 分组筛选 */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">{t.groupFilter}</CardTitle>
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
                      {group !== t.all && (
                        <span className="ml-auto text-xs">
                          {watchlistStocks.filter(s => getTranslatedGroupName(s.group) === group).length}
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
                <CardTitle className="text-lg">{t.quickActions}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start">
                  <FolderPlus className="h-4 w-4 mr-2" />
                  {t.newGroup}
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Trash2 className="h-4 w-4 mr-2" />
                  {t.batchDelete}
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
                      placeholder={t.searchWatchlist}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <Button variant="outline" size="sm">
                    {t.sort}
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
                      {searchQuery ? t.noMatchingStocks : t.watchlistEmpty}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      {searchQuery ? t.tryOtherKeywords : t.addStocksToStart}
                    </p>
                    {!searchQuery && (
                      <Button>
                        <Plus className="h-4 w-4 mr-2" />
                        {t.addStock}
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
