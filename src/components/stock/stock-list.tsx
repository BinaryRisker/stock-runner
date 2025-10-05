"use client"

import { StockQuote } from "@/types/stock"
import { StockCard } from "./stock-card"
import { cn } from "@/lib/utils"

interface StockListProps {
  stocks: StockQuote[]
  watchlist?: string[]
  onToggleWatchlist?: (symbol: string, market: string) => void
  loading?: boolean
  className?: string
}

export function StockList({ 
  stocks, 
  watchlist = [], 
  onToggleWatchlist, 
  loading = false,
  className 
}: StockListProps) {
  if (loading) {
    return (
      <div className={cn("grid gap-4", className)}>
        {Array.from({ length: 6 }).map((_, i) => (
          <div 
            key={i}
            className="h-48 rounded-xl bg-muted animate-pulse"
          />
        ))}
      </div>
    )
  }

  if (stocks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="text-muted-foreground mb-2">
          <svg
            className="h-12 w-12 mx-auto mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
            />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-foreground mb-1">
          暂无股票数据
        </h3>
        <p className="text-sm text-muted-foreground">
          请添加一些股票到自选股或搜索股票
        </p>
      </div>
    )
  }

  return (
    <div className={cn(
      "grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
      className
    )}>
      {stocks.map((stock) => {
        const stockKey = `${stock.market}:${stock.symbol}`
        const isInWatchlist = watchlist.includes(stockKey)
        
        return (
          <StockCard
            key={stockKey}
            stock={stock}
            isInWatchlist={isInWatchlist}
            onToggleWatchlist={onToggleWatchlist}
          />
        )
      })}
    </div>
  )
}
