/**
 * AI Service Entry Point
 * Main interface for AI agents and chat
 */

import { ChatOpenAI } from '@langchain/openai';
import { createReactAgent } from '@langchain/langgraph/prebuilt';
import { STOCK_TOOLS } from './tools/stock-quote';
import { TECHNICAL_TOOLS } from './tools/technical-indicator';
import { CHAT_AGENT_PROMPT } from './prompts/templates';
import prisma from '@/lib/db/prisma';

/**
 * Create general chat agent
 */
export async function createChatAgent() {
  const llm = new ChatOpenAI({
    modelName: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    temperature: 0.7,
    apiKey: process.env.OPENAI_API_KEY,
    configuration: {
      baseURL: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1',
    },
  });

  const tools = [...STOCK_TOOLS, ...TECHNICAL_TOOLS];

  const agent = createReactAgent({
    llm,
    tools,
    messageModifier: CHAT_AGENT_PROMPT,
  });

  return agent;
}

/**
 * Chat with AI agent
 */
export async function chat(
  message: string,
  userId: number = 1,
  context?: Record<string, any>
): Promise<{ response: string; conversationId?: number }> {
  try {
    // 确保用户存在，如果不存在则创建默认用户
    let user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          id: userId,
          email: `user${userId}@example.com`,
          name: `User ${userId}`,
        }
      });
    }

    // Save user message to database
    await prisma.chatHistory.create({
      data: {
        userId,
        role: 'user',
        content: message,
        metadata: context ? JSON.stringify(context) : null,
      },
    });

    // Create agent and invoke
    const agent = await createChatAgent();

    // Get recent chat history for context
    const recentHistory = await prisma.chatHistory.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    // Build message history
    const messages = recentHistory
      .reverse()
      .map((h: any) => ({
        role: h.role as 'user' | 'assistant' | 'system',
        content: h.content,
      }));

    // Invoke agent
    const result = await agent.invoke({
      messages,
    });

    // Extract response
    const resultMessages = result.messages;
    const lastMessage = resultMessages[resultMessages.length - 1];
    const response = lastMessage.content as string;

    // Save assistant response to database
    const savedResponse = await prisma.chatHistory.create({
      data: {
        userId,
        role: 'assistant',
        content: response,
      },
    });

    return {
      response,
      conversationId: savedResponse.id,
    };
  } catch (error: any) {
    console.error('Error in chat:', error);
    throw new Error(`Chat failed: ${error.message}`);
  }
}

/**
 * Get chat history
 */
export async function getChatHistory(userId: number = 1, limit: number = 50) {
  try {
    const history = await prisma.chatHistory.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });

    return history.reverse();
  } catch (error: any) {
    console.error('Error fetching chat history:', error);
    throw error;
  }
}

/**
 * Clear chat history
 */
export async function clearChatHistory(userId: number = 1) {
  try {
    await prisma.chatHistory.deleteMany({
      where: { userId },
    });
  } catch (error: any) {
    console.error('Error clearing chat history:', error);
    throw error;
  }
}

// Export agents
export { createTechnicalAnalystAgent, analyzeTechnical } from './agents/tech-analyst';
export { createDataAnalystAgent, analyzeData, compareStocks } from './agents/data-analyst';
