'use client';

import { useState, useEffect } from 'react';
import { StockQuote, StockSearchResult } from '@/types/stock';

interface StockSearchProps {
  onStockSelect: (stock: StockQuote) => void;
}

export function StockSearch({ onStockSelect }: StockSearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<StockSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedMarket, setSelectedMarket] = useState<'US' | 'HK' | 'CN'>('US');

  const searchStocks = async () => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/stocks/search?q=${encodeURIComponent(query)}&market=${selectedMarket}`);
      if (response.ok) {
        const data = await response.json();
        setResults(data);
      }
    } catch (error) {
      console.error('搜索失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStockQuote = async (symbol: string, market: string) => {
    try {
      const response = await fetch(`/api/stocks/quote?symbol=${symbol}&market=${market}`);
      if (response.ok) {
        const data = await response.json();
        onStockSelect(data);
      }
    } catch (error) {
      console.error('获取股票信息失败:', error);
    }
  };

  useEffect(() => {
    const timeoutId = setTimeout(searchStocks, 300);
    return () => clearTimeout(timeoutId);
  }, [query, selectedMarket]);

  return (
    <div className="relative group">
      <div className="absolute -inset-1 bg-gradient-to-r from-cyan-600 to-purple-600 rounded-3xl blur opacity-20 group-hover:opacity-60 transition duration-1000"></div>
      <div className="relative glass-dark rounded-3xl p-6 border border-white/10">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-8 h-8 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-xl flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
            股票搜索
          </h2>
        </div>
        
        {/* Market Selection */}
        <div className="mb-6">
          <label className="block text-sm font-semibold text-gray-300 mb-3">选择市场</label>
          <div className="grid grid-cols-3 gap-2">
            {(['US', 'HK', 'CN'] as const).map((market) => (
              <button
                key={market}
                onClick={() => setSelectedMarket(market)}
                className={`relative px-4 py-3 text-sm font-bold rounded-2xl transition-all duration-300 ${
                  selectedMarket === market
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/25 transform scale-105'
                    : 'bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white border border-white/10'
                }`}
              >
                {market === 'US' ? '美股' : market === 'HK' ? '港股' : 'A股'}
                {selectedMarket === market && (
                  <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-2xl blur opacity-30 -z-10"></div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Search Input */}
        <div className="relative mb-6">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="输入股票代码或公司名称..."
            className="w-full pl-12 pr-4 py-4 text-sm bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all duration-300 text-white placeholder-gray-400 backdrop-blur-sm"
          />
          {loading && (
            <div className="absolute inset-y-0 right-0 pr-4 flex items-center">
              <div className="animate-spin rounded-full h-5 w-5 border-2 border-cyan-500 border-t-transparent"></div>
            </div>
          )}
        </div>

        {/* Search Results */}
        {results.length > 0 && (
          <div className="mb-6 glass-dark rounded-2xl border border-white/10 overflow-hidden max-h-80 overflow-y-auto">
            {results.map((result, index) => (
              <button
                key={`${result.symbol}-${selectedMarket}`}
                onClick={() => getStockQuote(result.symbol, selectedMarket)}
                className="w-full px-6 py-4 text-left hover:bg-white/10 border-b border-white/5 last:border-b-0 transition-all duration-300 group"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="font-bold text-white group-hover:text-cyan-300 text-base transition-colors duration-300">
                      {result.symbol}
                    </div>
                    <div className="text-sm text-gray-400 mt-1 line-clamp-1">
                      {result.name}
                    </div>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                    selectedMarket === 'US' ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' :
                    selectedMarket === 'HK' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' :
                    'bg-red-500/20 text-red-300 border border-red-500/30'
                  }`}>
                    {selectedMarket === 'US' ? 'NASDAQ' : 
                     selectedMarket === 'HK' ? 'HKEX' : 'SSE'}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Quick Access - Hot Stocks */}
        {!query && results.length === 0 && (
          <div>
            <h3 className="text-sm font-bold text-gray-300 mb-4 flex items-center">
              <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse mr-2"></span>
              热门股票
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { symbol: 'AAPL', name: '苹果', market: 'US', color: 'from-blue-400 to-cyan-500' },
                { symbol: 'TSLA', name: '特斯拉', market: 'US', color: 'from-red-400 to-pink-500' },
                { symbol: 'MSFT', name: '微软', market: 'US', color: 'from-green-400 to-emerald-500' },
                { symbol: 'GOOGL', name: '谷歌', market: 'US', color: 'from-yellow-400 to-orange-500' },
                { symbol: '0700', name: '腾讯', market: 'HK', color: 'from-purple-400 to-violet-500' },
                { symbol: '0941', name: '中国移动', market: 'HK', color: 'from-indigo-400 to-blue-500' },
              ].map((stock, index) => (
                <button
                  key={stock.symbol}
                  onClick={() => getStockQuote(stock.symbol, stock.market)}
                  className="relative group p-4 bg-white/5 rounded-2xl hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all duration-300 text-left overflow-hidden"
                  style={{ animationDelay: `${index * 0.2}s` }}
                >
                  <div className={`absolute inset-0 bg-gradient-to-r ${stock.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}></div>
                  <div className="relative">
                    <div className="font-bold text-white group-hover:text-cyan-300 text-sm transition-colors duration-300">
                      {stock.symbol}
                    </div>
                    <div className="text-xs text-gray-400 mt-1">{stock.name}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* No Results */}
        {query && !loading && results.length === 0 && (
          <div className="text-center py-8 glass-dark rounded-2xl border border-white/10">
            <div className="w-16 h-16 bg-gradient-to-r from-gray-600 to-gray-700 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.29-1.009-5.824-2.563M15 9.34c-1.534-1.554-3.49-2.563-5.824-2.563S5.352 7.786 3.818 9.34" />
              </svg>
            </div>
            <p className="text-gray-400 text-sm">未找到相关股票</p>
          </div>
        )}
      </div>
    </div>
  );
}