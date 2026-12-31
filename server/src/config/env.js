import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: Number(process.env.PORT) || 5050,
  groqApiKey: (process.env.GROQ_API_KEY || '').trim(),
  groqModel: (process.env.GROQ_MODEL || 'openai/gpt-oss-20b').trim(),
  reasoningEffort: (process.env.GROQ_REASONING_EFFORT || 'low').trim(),
  clientOrigin: (process.env.CLIENT_ORIGIN || 'http://localhost:5178').trim(),
  maxMessageLength: 4000,
  maxHistoryMessages: 16,
  maxCompletionTokens: Number(process.env.GROQ_MAX_TOKENS) || 512,
  // Server-side override exists for automated integration tests only.
  groqApiUrl: (process.env.GROQ_API_URL || 'https://api.groq.com/openai/v1/chat/completions').trim(),
};
