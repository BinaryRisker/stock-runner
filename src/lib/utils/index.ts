import { clsx, twMerge, type ClassValue } from "@/lib/clsx"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(...inputs))
}

/**
 * 格式化股票价格
 */
export function formatPrice(price: number, decimals: number = 1): string {
  return price.toFixed(decimals)
}

/**
 * 格式化变化百分比
 */
export function formatChangePercent(changePercent: number): string {
  const sign = changePercent > 0 ? '+' : ''
  return `${sign}${changePercent.toFixed(2)}%`
}

/**
 * 格式化大数字（市值等）- 中文格式
 */
export function formatLargeNumber(num: number): string {
  if (num >= 1e12) {
    return `${(num / 1e12).toFixed(1)}万亿`
  }
  if (num >= 1e8) {
    return `${(num / 1e8).toFixed(1)}亿`
  }
  if (num >= 1e4) {
    return `${(num / 1e4).toFixed(1)}万`
  }
  return num.toString()
}

/**
 * 格式化成交量 - 中文格式
 */
export function formatVolume(volume: number): string {
  if (volume >= 1e8) {
    return `${(volume / 1e8).toFixed(2)}亿`
  }
  if (volume >= 1e4) {
    return `${(volume / 1e4).toFixed(2)}万`
  }
  return volume.toString()
}

// 重新导出现有的格式化函数（使用别名避免冲突）
export { 
  formatCurrency, 
  formatPercent, 
  formatMarketCap, 
  formatDate, 
  formatTimeAgo 
} from './format'

/**
 * 获取股票变化的颜色类名
 */
export function getStockChangeColor(change: number): string {
  if (change > 0) return 'stock-up'
  if (change < 0) return 'stock-down'
  return 'stock-neutral'
}

/**
 * 格式化时间戳
 */
export function formatTimestamp(timestamp: number, format: 'time' | 'date' | 'datetime' = 'datetime'): string {
  const date = new Date(timestamp)
  
  switch (format) {
    case 'time':
      return date.toLocaleTimeString('zh-CN', { 
        hour: '2-digit', 
        minute: '2-digit',
        second: '2-digit'
      })
    case 'date':
      return date.toLocaleDateString('zh-CN')
    case 'datetime':
    default:
      return date.toLocaleString('zh-CN')
  }
}

/**
 * 获取市场名称
 */
export function getMarketName(market: string): string {
  switch (market) {
    case 'US':
      return '美股'
    case 'HK':
      return '港股'
    case 'CN':
      return 'A股'
    default:
      return market
  }
}

/**
 * 根据市场获取默认货币
 */
export function getMarketCurrency(market: string): string {
  switch (market) {
    case 'US':
      return 'USD'
    case 'HK':
      return 'HKD'
    case 'CN':
      return 'CNY'
    default:
      return 'USD'
  }
}

/**
 * 防抖函数
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null
  
  return (...args: Parameters<T>) => {
    if (timeout) {
      clearTimeout(timeout)
    }
    
    timeout = setTimeout(() => {
      func(...args)
    }, wait)
  }
}

/**
 * 节流函数
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let inThrottle = false
  
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => {
        inThrottle = false
      }, wait)
    }
  }
}