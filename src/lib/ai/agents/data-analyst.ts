/**
 * Data Analyst Agent
 * AI agent specialized in data analysis and comparison
 */

import { ChatOpenAI } from '@langchain/openai';
import { createReactAgent } from '@langchain/langgraph/prebuilt';
import { STOCK_TOOLS } from '../tools/stock-quote';
import { DATA_ANALYST_PROMPT } from '../prompts/templates';

/**
 * Create Data Analyst Agent
 */
export async function createDataAnalystAgent() {
  const llm = new ChatOpenAI({
    modelName: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    temperature: 0.2,
    apiKey: process.env.OPENAI_API_KEY,
    configuration: {
      baseURL: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1',
    },
  });

  const agent = createReactAgent({
    llm,
    tools: STOCK_TOOLS,
    messageModifier: DATA_ANALYST_PROMPT,
  });

  return agent;
}

/**
 * Analyze stock data
 */
export async function analyzeData(
  symbol: string,
  market: 'US' | 'HK' | 'CN'
): Promise<string> {
  try {
    const agent = await createDataAnalystAgent();

    const result = await agent.invoke({
      messages: [
        {
          role: 'user',
          content: `Please analyze the data for ${symbol} in the ${market} market. Include current price, volume, market cap, and any notable patterns or trends.`,
        },
      ],
    });

    const messages = result.messages;
    const lastMessage = messages[messages.length - 1];
    return lastMessage.content as string;
  } catch (error: any) {
    console.error('Error in data analysis:', error);
    throw new Error(`Data analysis failed: ${error.message}`);
  }
}

/**
 * Compare multiple stocks
 */
export async function compareStocks(
  symbols: Array<{ symbol: string; market: 'US' | 'HK' | 'CN' }>
): Promise<string> {
  try {
    const agent = await createDataAnalystAgent();

    const symbolList = symbols.map(s => `${s.symbol} (${s.market})`).join(', ');

    const result = await agent.invoke({
      messages: [
        {
          role: 'user',
          content: `Please compare the following stocks: ${symbolList}. Include price, change, volume, and market cap. Highlight key differences and similarities.`,
        },
      ],
    });

    const messages = result.messages;
    const lastMessage = messages[messages.length - 1];
    return lastMessage.content as string;
  } catch (error: any) {
    console.error('Error comparing stocks:', error);
    throw new Error(`Stock comparison failed: ${error.message}`);
  }
}
