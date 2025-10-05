/**
 * AI Agent Types
 * Type definitions for AI chat and analysis features
 */

export type MessageRole = 'user' | 'assistant' | 'system';

export interface ChatMessage {
  id: number;
  role: MessageRole;
  content: string;
  metadata?: Record<string, any>;
  createdAt: Date;
}

export interface ChatRequest {
  message: string;
  userId?: number;
  context?: Record<string, any>;
}

export interface ChatResponse {
  message: string;
  sources?: string[];
  metadata?: Record<string, any>;
}

export interface AnalysisRequest {
  symbol: string;
  market: 'US' | 'HK' | 'CN';
  analysisType: 'technical' | 'fundamental' | 'comprehensive';
}

export interface AnalysisResponse {
  symbol: string;
  market: string;
  analysis: string;
  indicators?: Record<string, any>;
  recommendation?: 'BUY' | 'SELL' | 'HOLD';
  confidence?: number;
  timestamp: Date;
}

export interface AgentTool {
  name: string;
  description: string;
  parameters: Record<string, any>;
}

export interface AgentConfig {
  name: string;
  description: string;
  systemPrompt: string;
  tools: AgentTool[];
  temperature?: number;
  maxTokens?: number;
}
