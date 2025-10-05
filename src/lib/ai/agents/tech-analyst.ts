/**
 * Technical Analyst Agent
 * AI agent specialized in technical analysis
 */

import { ChatOpenAI } from '@langchain/openai';
import { createReactAgent } from '@langchain/langgraph/prebuilt';
import { STOCK_TOOLS } from '../tools/stock-quote';
import { TECHNICAL_TOOLS } from '../tools/technical-indicator';
import { TECHNICAL_ANALYST_PROMPT } from '../prompts/templates';

/**
 * Create Technical Analyst Agent
 */
export async function createTechnicalAnalystAgent() {
  const llm = new ChatOpenAI({
    modelName: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    temperature: 0.3,
    apiKey: process.env.OPENAI_API_KEY,
    configuration: {
      baseURL: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1',
    },
  });

  const tools = [...STOCK_TOOLS, ...TECHNICAL_TOOLS];

  const agent = createReactAgent({
    llm,
    tools,
    messageModifier: TECHNICAL_ANALYST_PROMPT,
  });

  return agent;
}

/**
 * Analyze stock from technical perspective
 */
export async function analyzeTechnical(
  symbol: string,
  market: 'US' | 'HK' | 'CN'
): Promise<string> {
  try {
    const agent = await createTechnicalAnalystAgent();

    const result = await agent.invoke({
      messages: [
        {
          role: 'user',
          content: `Please provide a comprehensive technical analysis for ${symbol} in the ${market} market. Include current price, key technical indicators, support/resistance levels, and your recommendation.`,
        },
      ],
    });

    // Extract the final message content
    const messages = result.messages;
    const lastMessage = messages[messages.length - 1];
    return lastMessage.content as string;
  } catch (error: any) {
    console.error('Error in technical analysis:', error);
    throw new Error(`Technical analysis failed: ${error.message}`);
  }
}
