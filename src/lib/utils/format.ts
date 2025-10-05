/**
 * Data Formatting Utilities
 * Helper functions for formatting stock data
 */

/**
 * Format number as currency
 */
export function formatCurrency(value: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

/**
 * Format number as percentage
 */
export function formatPercent(value: number, decimals: number = 2): string {
  return `${value >= 0 ? '+' : ''}${value.toFixed(decimals)}%`;
}

/**
 * Format large numbers (K, M, B, T)
 */
export function formatLargeNumber(value: number): string {
  if (value >= 1e12) {
    return `${(value / 1e12).toFixed(2)}T`;
  } else if (value >= 1e9) {
    return `${(value / 1e9).toFixed(2)}B`;
  } else if (value >= 1e6) {
    return `${(value / 1e6).toFixed(2)}M`;
  } else if (value >= 1e3) {
    return `${(value / 1e3).toFixed(2)}K`;
  }
  return value.toFixed(2);
}

/**
 * Format volume
 */
export function formatVolume(volume: number): string {
  return formatLargeNumber(volume);
}

/**
 * Format market cap
 */
export function formatMarketCap(marketCap: number): string {
  return formatLargeNumber(marketCap);
}

/**
 * Format timestamp to date string
 */
export function formatDate(timestamp: number | Date, format: 'short' | 'long' = 'short'): string {
  const date = typeof timestamp === 'number' ? new Date(timestamp) : timestamp;

  if (format === 'long') {
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Format time ago (e.g., "2 hours ago")
 */
export function formatTimeAgo(timestamp: number | Date): string {
  const date = typeof timestamp === 'number' ? new Date(timestamp) : timestamp;
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffSec < 60) {
    return 'just now';
  } else if (diffMin < 60) {
    return `${diffMin} minute${diffMin > 1 ? 's' : ''} ago`;
  } else if (diffHour < 24) {
    return `${diffHour} hour${diffHour > 1 ? 's' : ''} ago`;
  } else if (diffDay < 7) {
    return `${diffDay} day${diffDay > 1 ? 's' : ''} ago`;
  } else {
    return formatDate(date);
  }
}

/**
 * Get market symbol suffix
 */
export function getMarketSuffix(market: 'US' | 'HK' | 'CN'): string {
  switch (market) {
    case 'HK':
      return '.HK';
    case 'CN':
      return '.SS/.SZ';
    default:
      return '';
  }
}

/**
 * Parse market from symbol
 */
export function parseMarket(symbol: string): 'US' | 'HK' | 'CN' {
  if (symbol.endsWith('.HK')) return 'HK';
  if (symbol.endsWith('.SS') || symbol.endsWith('.SZ')) return 'CN';
  return 'US';
}

/**
 * Clean symbol (remove market suffix)
 */
export function cleanSymbol(symbol: string): string {
  return symbol.replace(/\.(HK|SS|SZ)$/, '');
}
