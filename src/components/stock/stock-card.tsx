"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { cn, formatPrice, formatChangePercent, getStockChangeColor, getMarketName, getMarketCurrency } from "@/lib/utils"
import { StockQuote } from "@/types/stock"
import { Star, TrendingUp, TrendingDown } from "lucide-react"
import { useI18n } from "@/components/i18n-provider"
import { useState, useEffect } from "react"
import Link from "next/link"

interface StockCardProps {
  stock: StockQuote
  isInWatchlist?: boolean
  onToggleWatchlist?: (symbol: string, market: string) => void
  className?: string
}

export function StockCard({ 
  stock, 
  isInWatchlist = false, 
  onToggleWatchlist,
  className 
}: StockCardProps) {
  const { t, formatPrice: formatPriceI18n, currency } = useI18n()
  const [formattedPrices, setFormattedPrices] = useState<Record<string, string>>({})
  
  const changeColor = getStockChangeColor(stock.change)
  const isPositive = stock.change > 0
  const isNegative = stock.change < 0

  // 格式化价格和变化
  useEffect(() => {
    const originalCurrency = stock.currency || getMarketCurrency(stock.market)
    
    Promise.all([
      formatPriceI18n(stock.price, originalCurrency),
      formatPriceI18n(Math.abs(stock.change), originalCurrency),
      formatPriceI18n(stock.high, originalCurrency),
      formatPriceI18n(stock.low, originalCurrency),
      formatPriceI18n(stock.open, originalCurrency),
      formatPriceI18n(stock.previousClose, originalCurrency)
    ]).then(([price, change, high, low, open, prevClose]) => {
      setFormattedPrices({
        price,
        change,
        high,
        low,
        open,
        prevClose,
      })
    }).catch(() => {
      // 降级处理
      setFormattedPrices({
        price: `$${formatPrice(stock.price)}`,
        change: `$${formatPrice(Math.abs(stock.change))}`,
        high: `$${formatPrice(stock.high)}`,
        low: `$${formatPrice(stock.low)}`,
        open: `$${formatPrice(stock.open)}`,
        prevClose: `$${formatPrice(stock.previousClose)}`,
      })
    })
  }, [stock, formatPriceI18n, currency]) // 添加currency依赖

  const handleWatchlistToggle = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    onToggleWatchlist?.(stock.symbol, stock.market)
  }

  return (
    <Link href={`/stock/${stock.market}/${stock.symbol}`}>
      <Card className={cn(
        "group cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-[1.02] border-border/50",
        className
      )}>
        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2 mb-1">
                <h3 className="font-semibold text-lg text-foreground truncate">
                  {stock.symbol}
                </h3>
                <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                  {t.market[stock.market as keyof typeof t.market]}
                </span>
              </div>
              <p className="text-sm text-muted-foreground truncate">
                {stock.name}
              </p>
            </div>
            
            {onToggleWatchlist && (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={handleWatchlistToggle}
              >
                <Star 
                  className={cn(
                    "h-4 w-4 transition-colors",
                    isInWatchlist ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"
                  )} 
                />
              </Button>
            )}
          </div>

          <div className="space-y-2">
            {/* 价格信息 */}
            <div className="flex items-end justify-between">
              <div>
                <div className="text-2xl font-bold font-mono-numbers text-foreground">
                  {formattedPrices.price || `$${formatPrice(stock.price)}`}
                </div>
                <div className="text-xs text-muted-foreground">
                  {t.previousClose}: {formattedPrices.prevClose || `$${formatPrice(stock.previousClose)}`}
                </div>
              </div>
              
              <div className="text-right">
                <div className={cn("flex items-center space-x-1", changeColor)}>
                  {isPositive && <TrendingUp className="h-4 w-4" />}
                  {isNegative && <TrendingDown className="h-4 w-4" />}
                  <span className="font-medium">
                    {formattedPrices.change || `$${formatPrice(Math.abs(stock.change))}`}
                  </span>
                </div>
                <div className={cn("text-sm font-medium", changeColor)}>
                  {formatChangePercent(stock.changePercent)}
                </div>
              </div>
            </div>

            {/* 交易信息 */}
            <div className="grid grid-cols-2 gap-4 pt-2 border-t border-border/50">
              <div>
                <div className="text-xs text-muted-foreground">{t.high}</div>
                <div className="text-sm font-medium font-mono-numbers">
                  {formattedPrices.high || `$${formatPrice(stock.high)}`}
                </div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">{t.low}</div>
                <div className="text-sm font-medium font-mono-numbers">
                  {formattedPrices.low || `$${formatPrice(stock.low)}`}
                </div>
              </div>
            </div>

            {/* 成交量 */}
            <div className="pt-1">
              <div className="text-xs text-muted-foreground">{t.volume}</div>
              <div className="text-sm font-medium">
                {stock.volume.toLocaleString()}
              </div>
            </div>
          </div>

          {/* 实时标识 */}
          <div className="flex items-center justify-between mt-3 pt-2 border-t border-border/30">
            <div className="flex items-center space-x-2">
              <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></div>
              <span className="text-xs text-muted-foreground">{t.liveMarketData}</span>
            </div>
            <div className="text-xs text-muted-foreground">
              {new Date(stock.timestamp).toLocaleTimeString()}
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
