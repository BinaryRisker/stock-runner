/**
 * AI Chat API Route
 * POST /api/ai/chat - Send message to AI agent
 * GET /api/ai/chat - Get chat history
 * DELETE /api/ai/chat - Clear chat history
 */

import { NextRequest, NextResponse } from 'next/server';
import { chat, getChatHistory, clearChatHistory } from '@/lib/ai';

const DEFAULT_USER_ID = 1; // MVP: Single user

/**
 * POST - Send message to AI agent
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message, context } = body;

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return NextResponse.json(
        { error: 'Message is required and must be a non-empty string' },
        { status: 400 }
      );
    }

    // Check if AI chat is enabled
    if (process.env.ENABLE_AI_CHAT !== 'true') {
      return NextResponse.json(
        { error: 'AI chat is currently disabled' },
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

    const result = await chat(message, DEFAULT_USER_ID, context);

    return NextResponse.json({
      response: result.response,
      conversationId: result.conversationId,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Error in AI chat:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to process chat message' },
      { status: 500 }
    );
  }
}

/**
 * GET - Get chat history
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50', 10);

    const history = await getChatHistory(DEFAULT_USER_ID, limit);

    return NextResponse.json({
      history,
      total: history.length,
    });
  } catch (error: any) {
    console.error('Error fetching chat history:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch chat history' },
      { status: 500 }
    );
  }
}

/**
 * DELETE - Clear chat history
 */
export async function DELETE(request: NextRequest) {
  try {
    await clearChatHistory(DEFAULT_USER_ID);

    return NextResponse.json({
      success: true,
      message: 'Chat history cleared',
    });
  } catch (error: any) {
    console.error('Error clearing chat history:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to clear chat history' },
      { status: 500 }
    );
  }
}
