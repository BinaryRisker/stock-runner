/**
 * Settings API
 * GET /api/settings
 * POST /api/settings
 */

import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';

const DEFAULT_USER_ID = 1;

export async function GET() {
  try {
    const user = await prisma.user.findUnique({ where: { id: DEFAULT_USER_ID } });
    return NextResponse.json({
      settings: user?.settings || null,
      selectedStocks: user?.selectedStocks || null,
      profile: { id: user?.id, email: user?.email, name: user?.name },
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Failed to load settings' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { settings, selectedStocks, profile } = body || {};
    const data: any = {};
    if (settings !== undefined) data.settings = settings;
    if (selectedStocks !== undefined) data.selectedStocks = selectedStocks;
    if (profile && (profile.email || profile.name)) {
      if (profile.email) data.email = profile.email;
      if (profile.name !== undefined) data.name = profile.name;
    }

    const user = await prisma.user.upsert({
      where: { id: DEFAULT_USER_ID },
      update: data,
      create: {
        id: DEFAULT_USER_ID,
        email: profile?.email || 'user@example.com',
        name: profile?.name || 'User',
        settings: settings || {},
        selectedStocks: selectedStocks || [],
      },
    });

    return NextResponse.json({ success: true, userId: user.id });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Failed to save settings' }, { status: 500 });
  }
}


