import { ChatGroq } from '@langchain/groq';
import { ChatOpenAI } from '@langchain/openai';
import type { BaseChatModel } from '@langchain/core/language_models/chat_models';
import type { AIProvider } from '@ai-os/shared';

export interface LLMConfig {
  provider?: AIProvider;
  model?: string;
  temperature?: number;
}

export interface LLMResult {
  content: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  provider: AIProvider;
  model: string;
  durationMs: number;
}

export function createLLM(config: LLMConfig = {}): BaseChatModel {
  const provider = config.provider ?? (process.env.AI_DEFAULT_PROVIDER as AIProvider) ?? 'groq';
  const model = config.model ?? process.env.AI_DEFAULT_MODEL ?? 'llama-3.3-70b-versatile';
  const temperature = config.temperature ?? 0.3;

  switch (provider) {
    case 'groq':
      return new ChatGroq({
        apiKey: process.env.GROQ_API_KEY,
        model,
        temperature,
      });
    case 'openrouter':
    case 'openai':
      return new ChatOpenAI({
        apiKey: provider === 'openrouter' ? process.env.OPENROUTER_API_KEY : process.env.OPENAI_API_KEY,
        model: provider === 'openrouter' ? `openai/${model}` : model,
        temperature,
        configuration: provider === 'openrouter' ? { baseURL: 'https://openrouter.ai/api/v1' } : undefined,
      });
    default:
      return new ChatGroq({
        apiKey: process.env.GROQ_API_KEY,
        model: 'llama-3.3-70b-versatile',
        temperature,
      });
  }
}

export function estimateCost(model: string, promptTokens: number, completionTokens: number): number {
  const costs: Record<string, { input: number; output: number }> = {
    'llama-3.3-70b-versatile': { input: 0.59, output: 0.79 },
    'gpt-4o': { input: 2.5, output: 10 },
    'gpt-4o-mini': { input: 0.15, output: 0.6 },
    default: { input: 1, output: 3 },
  };
  const rates = costs[model] ?? costs.default;
  return (promptTokens * rates.input + completionTokens * rates.output) / 1_000_000;
}

export async function invokeLLM(
  llm: BaseChatModel,
  systemPrompt: string,
  userPrompt: string,
  provider: AIProvider,
  model: string,
): Promise<LLMResult> {
  const start = Date.now();
  const response = await llm.invoke([
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt },
  ]);

  const content = typeof response.content === 'string' ? response.content : JSON.stringify(response.content);
  const usage = (response as { usage_metadata?: { input_tokens?: number; output_tokens?: number; total_tokens?: number } }).usage_metadata;

  const promptTokens = usage?.input_tokens ?? Math.ceil(userPrompt.length / 4);
  const completionTokens = usage?.output_tokens ?? Math.ceil(content.length / 4);

  return {
    content,
    promptTokens,
    completionTokens,
    totalTokens: usage?.total_tokens ?? promptTokens + completionTokens,
    provider,
    model,
    durationMs: Date.now() - start,
  };
}

export function parseJSONResponse<T>(raw: string): T {
  const cleaned = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('No JSON object found in LLM response');
  }
  return JSON.parse(jsonMatch[0]) as T;
}
