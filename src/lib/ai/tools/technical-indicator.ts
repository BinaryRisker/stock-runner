/**
 * Technical Indicator Tool
 * LangChain tool for calculating technical indicators
 */

import { DynamicStructuredTool } from '@langchain/core/tools';
import { z } from 'zod';
import { getStockDataProvider } from '@/lib/data-provider/factory';
import { getLatestIndicators } from '@/lib/utils/technical';
import { Market } from '@/types/stock';

/**
 * Tool for calculating technical indicators
 */
export const TechnicalIndicatorTool = new DynamicStructuredTool({
  name: 'calculate_technical_indicators',
  description: 'Calculate technical indicators (MA, MACD, RSI, Bollinger Bands) for a stock',
  schema: z.object({
    symbol: z.string().describe('Stock symbol'),
    market: z.enum(['US', 'HK', 'CN']).describe('Market'),
    range: z.enum(['1mo', '3mo', '6mo', '1y']).optional().describe('Time range for calculation'),
  }),
  func: async ({ symbol, market, range = '3mo' }) => {
    try {
      const provider = getStockDataProvider();
      const historicalData = await provider.getHistoricalData(
        symbol,
        market as Market,
        range,
        '1d'
      );

      if (historicalData.length < 60) {
        return 'Insufficient data for technical analysis';
      }

      const indicators = getLatestIndicators(historicalData);
      const currentPrice = historicalData[historicalData.length - 1].close;

      // Generate analysis summary
      const analysis = {
        symbol,
        market,
        currentPrice,
        indicators: {
          movingAverages: {
            ma5: indicators.ma5,
            ma10: indicators.ma10,
            ma20: indicators.ma20,
            ma60: indicators.ma60,
          },
          rsi: {
            value: indicators.rsi,
            signal: indicators.rsi > 70 ? 'Overbought' : indicators.rsi < 30 ? 'Oversold' : 'Neutral',
          },
          macd: {
            macd: indicators.macd.macd,
            signal: indicators.macd.signal,
            histogram: indicators.macd.histogram,
            trend: indicators.macd.histogram > 0 ? 'Bullish' : 'Bearish',
          },
          bollinger: {
            upper: indicators.bollinger.upper,
            middle: indicators.bollinger.middle,
            lower: indicators.bollinger.lower,
            position: currentPrice > indicators.bollinger.upper
              ? 'Above upper band'
              : currentPrice < indicators.bollinger.lower
              ? 'Below lower band'
              : 'Within bands',
          },
        },
        trend: {
          shortTerm: currentPrice > indicators.ma5 ? 'Uptrend' : 'Downtrend',
          mediumTerm: currentPrice > indicators.ma20 ? 'Uptrend' : 'Downtrend',
          longTerm: currentPrice > indicators.ma60 ? 'Uptrend' : 'Downtrend',
        },
      };

      return JSON.stringify(analysis, null, 2);
    } catch (error: any) {
      return `Error calculating technical indicators: ${error.message}`;
    }
  },
});

/**
 * All technical analysis tools
 */
export const TECHNICAL_TOOLS = [
  TechnicalIndicatorTool,
];
