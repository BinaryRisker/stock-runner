"use client"

import { useState, useRef, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { cn, debounce, getMarketName } from "@/lib/utils"
import { StockSearchResult } from "@/types/stock"
import { Search, X, TrendingUp } from "lucide-react"

interface StockSearchProps {
  onSelectStock?: (stock: StockSearchResult) => void
  placeholder?: string
  className?: string
}

export function StockSearch({ 
  onSelectStock, 
  placeholder = "搜索股票代码或名称...",
  className 
}: StockSearchProps) {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<StockSearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const searchRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // 防抖搜索函数
  const debouncedSearch = debounce(async (searchQuery: string) => {
    if (searchQuery.trim().length < 2) {
      setResults([])
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      const response = await fetch(`/api/stocks/search?q=${encodeURIComponent(searchQuery)}`)
      if (response.ok) {
        const data = await response.json()
        setResults(data.results || [])
      } else {
        setResults([])
      }
    } catch (error) {
      console.error('搜索股票失败:', error)
      setResults([])
    } finally {
      setLoading(false)
    }
  }, 300)

  // 处理输入变化
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setQuery(value)
    setIsOpen(true)
    
    if (value.trim()) {
      debouncedSearch(value)
    } else {
      setResults([])
      setLoading(false)
    }
  }

  // 处理股票选择
  const handleSelectStock = (stock: StockSearchResult) => {
    setQuery("")
    setResults([])
    setIsOpen(false)
    onSelectStock?.(stock)
  }

  // 清空搜索
  const handleClear = () => {
    setQuery("")
    setResults([])
    setIsOpen(false)
    inputRef.current?.focus()
  }

  // 点击外部关闭下拉
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div ref={searchRef} className={cn("relative w-full", className)}>
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
          <Search className="h-4 w-4 text-muted-foreground" />
        </div>
        <Input
          ref={inputRef}
          type="text"
          placeholder={placeholder}
          value={query}
          onChange={handleInputChange}
          onFocus={() => setIsOpen(true)}
          className="w-full h-14 pl-10 pr-10 rounded-xl"
        />
        {query && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute inset-y-0 right-0 h-full w-10 hover:bg-transparent"
            onClick={handleClear}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* 搜索结果下拉 */}
      {isOpen && (query.trim().length >= 2 || results.length > 0) && (
        <Card className="absolute top-full left-0 right-0 z-50 mt-1 max-h-80 overflow-auto shadow-lg">
          <CardContent className="p-0">
            {loading && (
              <div className="flex items-center justify-center py-4">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
                <span className="ml-2 text-sm text-muted-foreground">搜索中...</span>
              </div>
            )}

            {!loading && results.length === 0 && query.trim().length >= 2 && (
              <div className="flex items-center justify-center py-4 text-sm text-muted-foreground">
                未找到相关股票
              </div>
            )}

            {!loading && results.length > 0 && (
              <div className="py-1">
                {results.map((stock, index) => (
                  <button
                    key={`${stock.symbol}-${stock.exchange}`}
                    className="flex w-full items-center space-x-3 px-4 py-3 text-left hover:bg-accent transition-colors"
                    onClick={() => handleSelectStock(stock)}
                  >
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                      <TrendingUp className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <span className="font-medium text-foreground">
                          {stock.symbol}
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                          {stock.exchange}
                        </span>
                      </div>
                      <div className="text-sm text-muted-foreground truncate">
                        {stock.name}
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {stock.type}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
