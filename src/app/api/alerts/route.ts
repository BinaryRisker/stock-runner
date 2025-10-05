/**
 * Alerts API Route
 * GET /api/alerts - Get all alerts
 * POST /api/alerts - Create new alert
 * DELETE /api/alerts?id=123 - Delete alert
 * PATCH /api/alerts?id=123 - Update alert (activate/deactivate)
 */

import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';

const DEFAULT_USER_ID = 1; // MVP: Single user

/**
 * GET - Fetch all alerts
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const activeOnly = searchParams.get('active') === 'true';

    const alerts = await prisma.alert.findMany({
      where: {
        userId: DEFAULT_USER_ID,
        ...(activeOnly ? { isActive: true } : {}),
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({
      alerts,
      total: alerts.length,
    });
  } catch (error: any) {
    console.error('Error fetching alerts:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch alerts' },
      { status: 500 }
    );
  }
}

/**
 * POST - Create new alert
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { symbol, market, alertType, condition } = body;

    if (!symbol || !market || !alertType || !condition) {
      return NextResponse.json(
        { error: 'symbol, market, alertType, and condition are required' },
        { status: 400 }
      );
    }

    // Validate alert type
    const validTypes = ['price', 'change_percent', 'technical'];
    if (!validTypes.includes(alertType)) {
      return NextResponse.json(
        { error: `alertType must be one of: ${validTypes.join(', ')}` },
        { status: 400 }
      );
    }

    // Create alert
    const alert = await prisma.alert.create({
      data: {
        userId: DEFAULT_USER_ID,
        symbol,
        market,
        alertType,
        condition: JSON.stringify(condition),
        isActive: true,
      },
    });

    return NextResponse.json({
      alert: {
        ...alert,
        condition: JSON.parse(alert.condition),
      },
    });
  } catch (error: any) {
    console.error('Error creating alert:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create alert' },
      { status: 500 }
    );
  }
}

/**
 * DELETE - Delete alert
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

    await prisma.alert.delete({
      where: {
        id: numId,
        userId: DEFAULT_USER_ID,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Alert deleted',
    });
  } catch (error: any) {
    console.error('Error deleting alert:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to delete alert' },
      { status: 500 }
    );
  }
}

/**
 * PATCH - Update alert (activate/deactivate)
 */
export async function PATCH(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const body = await request.json();
    const { isActive } = body;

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

    if (typeof isActive !== 'boolean') {
      return NextResponse.json(
        { error: 'isActive must be a boolean' },
        { status: 400 }
      );
    }

    const alert = await prisma.alert.update({
      where: {
        id: numId,
        userId: DEFAULT_USER_ID,
      },
      data: {
        isActive,
      },
    });

    return NextResponse.json({
      alert: {
        ...alert,
        condition: JSON.parse(alert.condition),
      },
    });
  } catch (error: any) {
    console.error('Error updating alert:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update alert' },
      { status: 500 }
    );
  }
}
