/**
 * Watchlist API Route
 * GET /api/watchlist - Get all watchlist items
 * POST /api/watchlist - Add stock to watchlist
 * DELETE /api/watchlist?id=123 - Remove stock from watchlist
 */

import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import { getStockDataProvider } from '@/lib/data-provider/factory';
import { Market } from '@/types/stock';

const DEFAULT_USER_ID = 1; // MVP: Single user

/**
 * GET - Fetch all watchlist items with real-time quotes
 */
export async function GET(request: NextRequest) {
  try {
    const watchlist = await prisma.watchlist.findMany({
      where: { userId: DEFAULT_USER_ID },
      orderBy: { addedAt: 'desc' },
    });

    // Fetch real-time quotes for all watchlist items
    const provider = getStockDataProvider();
    const quotesPromises = watchlist.map((item: any) =>
      provider.getQuote(item.symbol, item.market as Market).catch(err => {
        console.error(`Failed to fetch quote for ${item.symbol}:`, err);
        return null;
      })
    );

    const quotes = await Promise.all(quotesPromises);

    // Combine watchlist data with quotes
    const result = watchlist.map((item: any, index: number) => ({
      id: item.id,
      symbol: item.symbol,
      market: item.market,
      groupName: item.groupName,
      addedAt: item.addedAt,
      quote: quotes[index],
    }));

    return NextResponse.json({
      items: result,
      total: result.length,
    });
  } catch (error: any) {
    console.error('Error fetching watchlist:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch watchlist' },
      { status: 500 }
    );
  }
}

/**
 * POST - Add stock to watchlist
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { symbol, market, groupName } = body;

    if (!symbol || !market) {
      return NextResponse.json(
        { error: 'Symbol and market are required' },
        { status: 400 }
      );
    }

    if (!['US', 'HK', 'CN'].includes(market)) {
      return NextResponse.json(
        { error: 'Market must be US, HK, or CN' },
        { status: 400 }
      );
    }

    // Check if already exists
    const existing = await prisma.watchlist.findFirst({
      where: {
        userId: DEFAULT_USER_ID,
        symbol,
        market,
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'Stock already in watchlist' },
        { status: 409 }
      );
    }

    // Add to watchlist
    const item = await prisma.watchlist.create({
      data: {
        userId: DEFAULT_USER_ID,
        symbol,
        market,
        groupName: groupName || null,
      },
    });

    // Fetch current quote
    const provider = getStockDataProvider();
    const quote = await provider.getQuote(symbol, market as Market);

    return NextResponse.json({
      item: {
        ...item,
        quote,
      },
    });
  } catch (error: any) {
    console.error('Error adding to watchlist:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to add to watchlist' },
      { status: 500 }
    );
  }
}

/**
 * DELETE - Remove stock from watchlist
 */
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'ID parameter is required' },
        { status: 400 }
      );
    }

    const numId = parseInt(id, 10);
    if (isNaN(numId)) {
      return NextResponse.json(
        { error: 'Invalid ID' },
        { status: 400 }
      );
    }

    // Delete from watchlist
    await prisma.watchlist.delete({
      where: {
        id: numId,
        userId: DEFAULT_USER_ID,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Removed from watchlist',
    });
  } catch (error: any) {
    console.error('Error removing from watchlist:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to remove from watchlist' },
      { status: 500 }
    );
  }
}
