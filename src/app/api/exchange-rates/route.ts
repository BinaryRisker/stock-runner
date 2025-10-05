/**
 * Exchange Rate API Route
 * GET /api/exchange-rates?base=USD
 */

import { NextRequest, NextResponse } from 'next/server';
import { exchangeRateService } from '@/lib/exchange-rates';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const baseCurrency = searchParams.get('base') || 'USD';

    const rates = await exchangeRateService.getRates(baseCurrency);

    return NextResponse.json({
      base: baseCurrency,
      rates,
      timestamp: Date.now(),
    });
  } catch (error: any) {
    console.error('Error fetching exchange rates:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch exchange rates' },
      { status: 500 }
    );
  }
}
