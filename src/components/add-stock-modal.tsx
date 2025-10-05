"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { StockSearch } from "@/components/stock/stock-search"
import { StockSearchResult } from "@/types/stock"
import { X, Plus, Search, TrendingUp, Globe } from "lucide-react"
import { cn, getMarketName } from "@/lib/utils"

interface AddStockModalProps {
  isOpen: boolean
  onClose: () => void
  onAddStock: (stock: { symbol: string; market: 'US' | 'HK' | 'CN' }) => void
  existingStocks: Array<{ symbol: string; market: string }>
}

export function AddStockModal({ isOpen, onClose, onAddStock, existingStocks }: AddStockModalProps) {
  const [selectedStock, setSelectedStock] = useState<StockSearchResult | null>(null)
  const [manualSymbol, setManualSymbol] = useState("")
  const [manualMarket, setManualMarket] = useState<'US' | 'HK' | 'CN'>('US')

  if (!isOpen) return null

  const handleSelectStock = (stock: StockSearchResult) => {
    setSelectedStock(stock)
  }

  const handleAddSelected = () => {
    if (selectedStock) {
      const market = selectedStock.exchange.includes('NASDAQ') || selectedStock.exchange.includes('NYSE') ? 'US' :
                    selectedStock.exchange.includes('HK') ? 'HK' : 'CN'
      
      const newStock = { symbol: selectedStock.symbol, market: market as 'US' | 'HK' | 'CN' }
      
      // 检查是否已存在
      const exists = existingStocks.some(s => 
        s.symbol === newStock.symbol && s.market === newStock.market
      )
      
      if (!exists) {
        onAddStock(newStock)
        setSelectedStock(null)
        onClose()
      } else {
        alert('该股票已在监控列表中')
      }
    }
  }

  const handleAddManual = () => {
    if (manualSymbol.trim()) {
      const newStock = { symbol: manualSymbol.trim().toUpperCase(), market: manualMarket }
      
      // 检查是否已存在
      const exists = existingStocks.some(s => 
        s.symbol === newStock.symbol && s.market === newStock.market
      )
      
      if (!exists) {
        onAddStock(newStock)
        setManualSymbol("")
        onClose()
      } else {
        alert('该股票已在监控列表中')
      }
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* 背景遮罩 */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* 模态框内容 */}
      <div className="relative z-10 w-full max-w-2xl mx-4">
        <Card className="shadow-2xl border-0">
          <CardContent className="p-0">
            {/* 头部 */}
            <div className="flex items-center justify-between p-6 border-b">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Plus className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-foreground">添加股票</h2>
                  <p className="text-sm text-muted-foreground">搜索或手动添加股票到监控列表</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                className="rounded-full"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>

            {/* 内容区域 */}
            <div className="p-6 space-y-6">
              {/* 搜索方式 */}
              <div>
                <div className="flex items-center space-x-2 mb-4">
                  <Search className="w-4 h-4 text-muted-foreground" />
                  <h3 className="font-semibold text-foreground">搜索股票</h3>
                </div>
                <StockSearch 
                  onSelectStock={handleSelectStock}
                  placeholder="输入股票代码或公司名称..."
                  className="w-full"
                />
                
                {selectedStock && (
                  <div className="mt-4 p-4 rounded-lg border bg-muted/50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div>
                          <div className="font-semibold text-foreground">{selectedStock.symbol}</div>
                          <div className="text-sm text-muted-foreground">{selectedStock.name}</div>
                          <div className="text-xs text-muted-foreground">{selectedStock.exchange}</div>
                        </div>
                        <span className={cn(
                          "market-badge",
                          selectedStock.exchange.includes('NASDAQ') || selectedStock.exchange.includes('NYSE') ? "market-badge-us" :
                          selectedStock.exchange.includes('HK') ? "market-badge-hk" : "market-badge-cn"
                        )}>
                          {selectedStock.exchange.includes('NASDAQ') || selectedStock.exchange.includes('NYSE') ? '美股' :
                           selectedStock.exchange.includes('HK') ? '港股' : 'A股'}
                        </span>
                      </div>
                      <Button onClick={handleAddSelected}>
                        <Plus className="w-4 h-4 mr-2" />
                        添加
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              {/* 分割线 */}
              <div className="flex items-center space-x-4">
                <div className="flex-1 h-px bg-border"></div>
                <span className="text-sm text-muted-foreground">或</span>
                <div className="flex-1 h-px bg-border"></div>
              </div>

              {/* 手动添加 */}
              <div>
                <div className="flex items-center space-x-2 mb-4">
                  <TrendingUp className="w-4 h-4 text-muted-foreground" />
                  <h3 className="font-semibold text-foreground">手动添加</h3>
                </div>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-2">
                      <label className="text-sm font-medium mb-2 block">股票代码</label>
                      <Input
                        placeholder="例如: AAPL, 00700, 600519"
                        value={manualSymbol}
                        onChange={(e) => setManualSymbol(e.target.value)}
                        className="uppercase"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-2 block">市场</label>
                      <select 
                        className="w-full p-2 rounded-md border border-input bg-background"
                        value={manualMarket}
                        onChange={(e) => setManualMarket(e.target.value as 'US' | 'HK' | 'CN')}
                      >
                        <option value="US">美股 (US)</option>
                        <option value="HK">港股 (HK)</option>
                        <option value="CN">A股 (CN)</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="flex justify-end">
                    <Button 
                      onClick={handleAddManual}
                      disabled={!manualSymbol.trim()}
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      添加股票
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

