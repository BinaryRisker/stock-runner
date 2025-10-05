"use client"

import { useQuery } from "@tanstack/react-query"
import { useParams } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { StockChart } from "@/components/stock/stock-chart"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { StockQuote, Market } from "@/types/stock"
import { 
  ArrowLeft,
  Star,
  TrendingUp,
  TrendingDown,
  BarChart3,
  DollarSign,
  Clock,
  MessageSquare
} from "lucide-react"
import Link from "next/link"
import { cn, formatPrice, formatChangePercent, getStockChangeColor, getMarketName, formatVolume, formatLargeNumber } from "@/lib/utils"

export default function StockDetailPage() {
  const params = useParams()
  const market = params.market as Market
  const symbol = params.symbol as string

  // 获取股票详情数据
  const { data: stockData, isLoading } = useQuery({
    queryKey: ['stock-detail', market, symbol],
    queryFn: async () => {
      const response = await fetch(`/api/stocks/quote?symbol=${symbol}&market=${market}`)
      if (!response.ok) {
        throw new Error('获取股票数据失败')
      }
      return response.json() as Promise<StockQuote>
    },
    refetchInterval: 5000, // 5秒刷新一次
  })

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container mx-auto px-4 py-6">
          <div className="space-y-6">
            <div className="h-8 bg-muted animate-pulse rounded" />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <div className="h-96 bg-muted animate-pulse rounded-xl" />
                <div className="h-48 bg-muted animate-pulse rounded-xl" />
              </div>
              <div className="space-y-6">
                <div className="h-64 bg-muted animate-pulse rounded-xl" />
                <div className="h-48 bg-muted animate-pulse rounded-xl" />
              </div>
            </div>
          </div>
        </main>
      </div>
    )
  }

  if (!stockData) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container mx-auto px-4 py-6">
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <h1 className="text-2xl font-bold text-foreground mb-2">
              股票不存在
            </h1>
            <p className="text-muted-foreground mb-4">
              未找到股票 {symbol} 的数据
            </p>
            <Link href="/">
              <Button variant="outline">
                <ArrowLeft className="h-4 w-4 mr-2" />
                返回首页
              </Button>
            </Link>
          </div>
        </main>
      </div>
    )
  }

  const changeColor = getStockChangeColor(stockData.change)
  const isPositive = stockData.change > 0
  const isNegative = stockData.change < 0

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 py-6">
        {/* 返回按钮 */}
        <div className="mb-6">
          <Link href="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              返回仪表板
            </Button>
          </Link>
        </div>

        {/* 股票标题信息 */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8 space-y-4 lg:space-y-0">
          <div className="flex items-center space-x-4">
            <div>
              <div className="flex items-center space-x-3 mb-2">
                <h1 className="text-3xl font-bold text-foreground">
                  {stockData.symbol}
                </h1>
                <Badge variant="secondary">
                  {getMarketName(stockData.market)}
                </Badge>
              </div>
              <p className="text-lg text-muted-foreground">
                {stockData.name}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <Button variant="outline" size="sm">
              <Star className="h-4 w-4 mr-2" />
              添加自选
            </Button>
            <Button variant="outline" size="sm">
              <MessageSquare className="h-4 w-4 mr-2" />
              AI分析
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 左侧主要内容 */}
          <div className="lg:col-span-2 space-y-6">
            {/* 价格信息卡片 */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-end justify-between mb-4">
                  <div>
                    <div className="text-4xl font-bold font-mono-numbers text-foreground mb-2">
                      {formatPrice(stockData.price)}
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className={cn("flex items-center space-x-1", changeColor)}>
                        {isPositive && <TrendingUp className="h-5 w-5" />}
                        {isNegative && <TrendingDown className="h-5 w-5" />}
                        <span className="text-lg font-medium">
                          {isPositive ? '+' : ''}{formatPrice(stockData.change)}
                        </span>
                      </div>
                      <div className={cn("text-lg font-medium", changeColor)}>
                        {formatChangePercent(stockData.changePercent)}
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-right text-sm text-muted-foreground">
                    <div className="flex items-center space-x-1 mb-1">
                      <Clock className="h-4 w-4" />
                      <span>实时</span>
                    </div>
                    <div>
                      {new Date(stockData.timestamp).toLocaleString('zh-CN')}
                    </div>
                  </div>
                </div>

                {/* 交易数据 */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t">
                  <div>
                    <div className="text-xs text-muted-foreground mb-1">今开</div>
                    <div className="font-medium font-mono-numbers">
                      {formatPrice(stockData.open)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground mb-1">昨收</div>
                    <div className="font-medium font-mono-numbers">
                      {formatPrice(stockData.previousClose)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground mb-1">最高</div>
                    <div className="font-medium font-mono-numbers text-red-500">
                      {formatPrice(stockData.high)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground mb-1">最低</div>
                    <div className="font-medium font-mono-numbers text-green-600">
                      {formatPrice(stockData.low)}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 股票图表 */}
            <StockChart 
              symbol={stockData.symbol}
              market={stockData.market}
            />

            {/* AI分析卡片 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <MessageSquare className="h-5 w-5" />
                  <span>AI智能分析</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p className="mb-4">获取专业的AI股票分析</p>
                  <Button>
                    开始分析
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* 右侧边栏 */}
          <div className="space-y-6">
            {/* 关键指标 */}
            <Card>
              <CardHeader>
                <CardTitle>关键指标</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">成交量</span>
                  <span className="font-medium">
                    {formatVolume(stockData.volume)}
                  </span>
                </div>
                
                {stockData.marketCap && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">市值</span>
                    <span className="font-medium">
                      {formatLargeNumber(stockData.marketCap)}
                    </span>
                  </div>
                )}

                <div className="pt-4 border-t">
                  <div className="text-sm text-muted-foreground mb-2">今日振幅</div>
                  <div className="font-medium">
                    {(((stockData.high - stockData.low) / stockData.previousClose) * 100).toFixed(2)}%
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 快速操作 */}
            <Card>
              <CardHeader>
                <CardTitle>快速操作</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full" variant="outline">
                  <Star className="h-4 w-4 mr-2" />
                  添加到自选股
                </Button>
                <Button className="w-full" variant="outline">
                  <BarChart3 className="h-4 w-4 mr-2" />
                  设置价格预警
                </Button>
                <Button className="w-full">
                  <MessageSquare className="h-4 w-4 mr-2" />
                  AI深度分析
                </Button>
              </CardContent>
            </Card>

            {/* 市场状态 */}
            <Card>
              <CardHeader>
                <CardTitle>市场状态</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-2 mb-2">
                  <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></div>
                  <span className="text-sm font-medium">市场开放</span>
                </div>
                <div className="text-xs text-muted-foreground">
                  数据更新时间: {new Date().toLocaleTimeString('zh-CN')}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
