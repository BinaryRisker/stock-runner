"use client"

import { useEffect, useRef, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { OHLCData } from "@/types/stock"
import { TrendingUp, TrendingDown } from "lucide-react"

interface StockChartProps {
  symbol: string
  market: string
  data?: OHLCData[]
  className?: string
}

const timeRanges = [
  { label: "1天", value: "1d" },
  { label: "5天", value: "5d" },
  { label: "1月", value: "1mo" },
  { label: "3月", value: "3mo" },
  { label: "6月", value: "6mo" },
  { label: "1年", value: "1y" },
]

export function StockChart({ symbol, market, data = [], className }: StockChartProps) {
  const chartRef = useRef<HTMLDivElement>(null)
  const [selectedRange, setSelectedRange] = useState("1mo")
  const [loading, setLoading] = useState(false)
  const [chartData, setChartData] = useState<OHLCData[]>(data)

  // 获取历史数据
  const fetchHistoricalData = async (range: string) => {
    setLoading(true)
    try {
      const response = await fetch(
        `/api/stocks/history?symbol=${symbol}&market=${market}&range=${range}`
      )
      if (response.ok) {
        const result = await response.json()
        setChartData(result.data || [])
      }
    } catch (error) {
      console.error('获取历史数据失败:', error)
    } finally {
      setLoading(false)
    }
  }

  // 处理时间范围切换
  const handleRangeChange = (range: string) => {
    setSelectedRange(range)
    fetchHistoricalData(range)
  }

  // 简化的图表渲染（使用SVG）
  const renderSimpleChart = () => {
    if (!chartData.length) return null

    const prices = chartData.map(d => d.close)
    const minPrice = Math.min(...prices)
    const maxPrice = Math.max(...prices)
    const priceRange = maxPrice - minPrice || 1

    const width = 400
    const height = 200
    const padding = 20

    const points = chartData.map((d, i) => {
      const x = padding + (i / (chartData.length - 1)) * (width - 2 * padding)
      const y = padding + ((maxPrice - d.close) / priceRange) * (height - 2 * padding)
      return `${x},${y}`
    }).join(' ')

    const isPositive = chartData.length > 1 && 
      chartData[chartData.length - 1].close > chartData[0].close

    return (
      <div className="w-full h-48 flex items-center justify-center">
        <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} className="max-w-full">
          {/* 网格线 */}
          <defs>
            <pattern id="grid" width="40" height="20" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 20" fill="none" stroke="currentColor" strokeWidth="0.5" opacity="0.1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
          
          {/* 价格线 */}
          <polyline
            fill="none"
            stroke={isPositive ? "hsl(var(--stock-up))" : "hsl(var(--stock-down))"}
            strokeWidth="2"
            points={points}
          />
          
          {/* 数据点 */}
          {chartData.map((d, i) => {
            const x = padding + (i / (chartData.length - 1)) * (width - 2 * padding)
            const y = padding + ((maxPrice - d.close) / priceRange) * (height - 2 * padding)
            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r="2"
                fill={isPositive ? "hsl(var(--stock-up))" : "hsl(var(--stock-down))"}
                opacity="0.6"
              />
            )
          })}
        </svg>
      </div>
    )
  }

  useEffect(() => {
    if (!data.length) {
      fetchHistoricalData(selectedRange)
    }
  }, [symbol, market])

  return (
    <Card className={cn("w-full", className)}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">
            {symbol} 价格走势
          </CardTitle>
          <div className="flex items-center space-x-1">
            {chartData.length > 1 && (
              <div className="flex items-center space-x-1 text-sm">
                {chartData[chartData.length - 1].close > chartData[0].close ? (
                  <>
                    <TrendingUp className="h-4 w-4 text-red-500" />
                    <span className="text-red-500">上涨</span>
                  </>
                ) : (
                  <>
                    <TrendingDown className="h-4 w-4 text-green-600" />
                    <span className="text-green-600">下跌</span>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
        
        {/* 时间范围选择 */}
        <div className="flex space-x-1">
          {timeRanges.map((range) => (
            <Button
              key={range.value}
              variant={selectedRange === range.value ? "default" : "ghost"}
              size="sm"
              className="h-7 px-2 text-xs"
              onClick={() => handleRangeChange(range.value)}
              disabled={loading}
            >
              {range.label}
            </Button>
          ))}
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        {loading ? (
          <div className="w-full h-48 flex items-center justify-center">
            <div className="flex items-center space-x-2">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
              <span className="text-sm text-muted-foreground">加载中...</span>
            </div>
          </div>
        ) : chartData.length > 0 ? (
          renderSimpleChart()
        ) : (
          <div className="w-full h-48 flex items-center justify-center text-muted-foreground">
            <div className="text-center">
              <div className="text-sm">暂无图表数据</div>
              <div className="text-xs mt-1">请稍后再试</div>
            </div>
          </div>
        )}
        
        {/* 价格信息 */}
        {chartData.length > 0 && (
          <div className="mt-4 grid grid-cols-2 gap-4 pt-4 border-t">
            <div>
              <div className="text-xs text-muted-foreground">期间最高</div>
              <div className="text-sm font-medium font-mono-numbers">
                {Math.max(...chartData.map(d => d.high)).toFixed(2)}
              </div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">期间最低</div>
              <div className="text-sm font-medium font-mono-numbers">
                {Math.min(...chartData.map(d => d.low)).toFixed(2)}
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
