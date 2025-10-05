/**
 * Technical Analysis Utilities
 * Calculations for technical indicators (MA, MACD, RSI, BOLL)
 */

import { OHLCData } from '@/types/stock';

/**
 * Calculate Simple Moving Average (SMA)
 */
export function calculateSMA(data: number[], period: number): number[] {
  const result: number[] = [];

  for (let i = 0; i < data.length; i++) {
    if (i < period - 1) {
      result.push(NaN);
      continue;
    }

    const slice = data.slice(i - period + 1, i + 1);
    const sum = slice.reduce((acc, val) => acc + val, 0);
    result.push(sum / period);
  }

  return result;
}

/**
 * Calculate Exponential Moving Average (EMA)
 */
export function calculateEMA(data: number[], period: number): number[] {
  const result: number[] = [];
  const multiplier = 2 / (period + 1);

  // First EMA is SMA
  let ema = data.slice(0, period).reduce((acc, val) => acc + val, 0) / period;
  result.push(...Array(period - 1).fill(NaN));
  result.push(ema);

  // Subsequent EMAs
  for (let i = period; i < data.length; i++) {
    ema = (data[i] - ema) * multiplier + ema;
    result.push(ema);
  }

  return result;
}

/**
 * Calculate MACD (Moving Average Convergence Divergence)
 */
export function calculateMACD(
  closePrices: number[],
  fastPeriod: number = 12,
  slowPeriod: number = 26,
  signalPeriod: number = 9
) {
  const fastEMA = calculateEMA(closePrices, fastPeriod);
  const slowEMA = calculateEMA(closePrices, slowPeriod);

  // MACD Line = Fast EMA - Slow EMA
  const macdLine = fastEMA.map((fast, i) => fast - slowEMA[i]);

  // Signal Line = EMA of MACD Line
  const signalLine = calculateEMA(
    macdLine.filter(v => !isNaN(v)),
    signalPeriod
  );

  // Histogram = MACD - Signal
  const histogram = macdLine.map((macd, i) => {
    const signal = signalLine[i - (slowPeriod - 1)] || NaN;
    return macd - signal;
  });

  return {
    macd: macdLine,
    signal: signalLine,
    histogram: histogram,
  };
}

/**
 * Calculate RSI (Relative Strength Index)
 */
export function calculateRSI(closePrices: number[], period: number = 14): number[] {
  const result: number[] = [];
  const gains: number[] = [];
  const losses: number[] = [];

  // Calculate price changes
  for (let i = 1; i < closePrices.length; i++) {
    const change = closePrices[i] - closePrices[i - 1];
    gains.push(change > 0 ? change : 0);
    losses.push(change < 0 ? -change : 0);
  }

  result.push(NaN); // First value is undefined

  // Calculate initial average gain and loss
  let avgGain = gains.slice(0, period).reduce((acc, val) => acc + val, 0) / period;
  let avgLoss = losses.slice(0, period).reduce((acc, val) => acc + val, 0) / period;

  // First RSI
  result.push(...Array(period - 1).fill(NaN));
  const rs = avgGain / avgLoss;
  result.push(100 - 100 / (1 + rs));

  // Subsequent RSIs using smoothed averages
  for (let i = period; i < gains.length; i++) {
    avgGain = (avgGain * (period - 1) + gains[i]) / period;
    avgLoss = (avgLoss * (period - 1) + losses[i]) / period;
    const rs = avgGain / avgLoss;
    result.push(100 - 100 / (1 + rs));
  }

  return result;
}

/**
 * Calculate Bollinger Bands
 */
export function calculateBollingerBands(
  closePrices: number[],
  period: number = 20,
  stdDev: number = 2
) {
  const sma = calculateSMA(closePrices, period);
  const upper: number[] = [];
  const middle: number[] = [];
  const lower: number[] = [];

  for (let i = 0; i < closePrices.length; i++) {
    if (i < period - 1) {
      upper.push(NaN);
      middle.push(NaN);
      lower.push(NaN);
      continue;
    }

    const slice = closePrices.slice(i - period + 1, i + 1);
    const avg = sma[i];

    // Calculate standard deviation
    const variance =
      slice.reduce((acc, val) => acc + Math.pow(val - avg, 2), 0) / period;
    const sd = Math.sqrt(variance);

    middle.push(avg);
    upper.push(avg + stdDev * sd);
    lower.push(avg - stdDev * sd);
  }

  return { upper, middle, lower };
}

/**
 * Calculate all common technical indicators
 */
export function calculateAllIndicators(ohlcData: OHLCData[]) {
  const closePrices = ohlcData.map(d => d.close);

  return {
    ma5: calculateSMA(closePrices, 5),
    ma10: calculateSMA(closePrices, 10),
    ma20: calculateSMA(closePrices, 20),
    ma60: calculateSMA(closePrices, 60),
    rsi: calculateRSI(closePrices, 14),
    macd: calculateMACD(closePrices),
    bollinger: calculateBollingerBands(closePrices, 20, 2),
  };
}

/**
 * Get latest indicator values
 */
export function getLatestIndicators(ohlcData: OHLCData[]) {
  const indicators = calculateAllIndicators(ohlcData);
  const lastIndex = ohlcData.length - 1;

  return {
    ma5: indicators.ma5[lastIndex],
    ma10: indicators.ma10[lastIndex],
    ma20: indicators.ma20[lastIndex],
    ma60: indicators.ma60[lastIndex],
    rsi: indicators.rsi[lastIndex],
    macd: {
      macd: indicators.macd.macd[lastIndex],
      signal: indicators.macd.signal[lastIndex],
      histogram: indicators.macd.histogram[lastIndex],
    },
    bollinger: {
      upper: indicators.bollinger.upper[lastIndex],
      middle: indicators.bollinger.middle[lastIndex],
      lower: indicators.bollinger.lower[lastIndex],
    },
  };
}
