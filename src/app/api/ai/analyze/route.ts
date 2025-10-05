/**
 * AI Analysis API Route
 * POST /api/ai/analyze - Analyze stock using AI agents
 */

import { NextRequest, NextResponse } from 'next/server';
import { analyzeTechnical } from '@/lib/ai/agents/tech-analyst';
import { analyzeData, compareStocks } from '@/lib/ai/agents/data-analyst';
import { Market } from '@/types/stock';

/**
 * POST - Analyze stock
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { symbol, market, analysisType, compareWith } = body;

    if (!symbol || !market) {
      return NextResponse.json(
        { error: 'symbol and market are required' },
        { status: 400 }
      );
    }

    if (!['US', 'HK', 'CN'].includes(market)) {
      return NextResponse.json(
        { error: 'market must be US, HK, or CN' },
        { status: 400 }
      );
    }

    // Check if AI is enabled
    if (process.env.ENABLE_AI_CHAT !== 'true') {
      return NextResponse.json(
        { error: 'AI analysis is currently disabled' },
        { status: 503 }
      );
    }

    // Check for OpenAI API key
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OpenAI API key is not configured' },
        { status: 500 }
      );
    }

    let analysis: string;

    // Handle different analysis types
    if (compareWith && Array.isArray(compareWith)) {
      // Compare multiple stocks
      const stocks = [
        { symbol, market: market as Market },
        ...compareWith.map((s: any) => ({
          symbol: s.symbol,
          market: s.market as Market,
        })),
      ];
      analysis = await compareStocks(stocks);
    } else if (analysisType === 'technical') {
      // Technical analysis
      analysis = await analyzeTechnical(symbol, market as Market);
    } else {
      // Default: Data analysis
      analysis = await analyzeData(symbol, market as Market);
    }

    return NextResponse.json({
      symbol,
      market,
      analysisType: compareWith ? 'comparison' : analysisType || 'data',
      analysis,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Error in AI analysis:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to perform analysis' },
      { status: 500 }
    );
  }
}
