import { config } from '../config/env.js';
import { buildSystemPrompt } from '../config/prompt.js';

export class ProviderError extends Error {
  constructor(message, status = 502) {
    super(message);
    this.name = 'ProviderError';
    this.status = status;
  }
}

export function mapProviderError(status, bodyText = '') {
  if (status === 401) return 'The AI service rejected the configured API key. Please check GROQ_API_KEY on the server.';
  if (status === 403) return 'The configured API key does not have access to this AI model.';
  if (status === 404) return `The configured AI model is unavailable (${config.groqModel}). Set a supported GROQ_MODEL and retry.`;
  if (status === 429) return 'The AI service is rate limiting requests right now. Please wait a moment and try again.';
  if (status === 400) {
    if (/model/i.test(bodyText)) return 'The configured AI model is not supported. Please check GROQ_MODEL on the server.';
    return 'The AI service rejected the request. Please try again.';
  }
  if (status >= 500) return 'The AI service is temporarily unavailable. Please try again.';
  return "I couldn't connect to the AI service. Please try again.";
}

function sanitizeHistory(messages) {
  return messages
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .slice(-config.maxHistoryMessages)
    .map((m) => ({ role: m.role, content: m.content.slice(0, config.maxMessageLength) }));
}

/**
 * Calls the real Groq streaming chat completions API and yields content text deltas.
 * Uses Node's native fetch + AbortSignal so client disconnects cancel upstream work.
 */
export async function* streamGroqResponse({ messages, language = 'en-IN', signal }) {
  const upstreamController = new AbortController();
  const abortUpstream = () => upstreamController.abort();
  if (signal) {
    if (signal.aborted) upstreamController.abort();
    else signal.addEventListener('abort', abortUpstream, { once: true });
  }

  const body = {
    model: config.groqModel,
    messages: [{ role: 'system', content: buildSystemPrompt(language) }, ...sanitizeHistory(messages)],
    stream: true,
    max_completion_tokens: config.maxCompletionTokens,
    temperature: 0.5,
  };

  if (config.groqModel.includes('gpt-oss')) {
    body.reasoning_effort = ['low', 'medium', 'high'].includes(config.reasoningEffort)
      ? config.reasoningEffort
      : 'low';
    body.include_reasoning = false;
  }

  let response;
  try {
    response = await fetch(config.groqApiUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.groqApiKey}`,
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
      },
      body: JSON.stringify(body),
      signal: upstreamController.signal,
    });
  } catch (error) {
    if (upstreamController.signal.aborted) return;
    throw new ProviderError("I couldn't connect to the AI service. Please try again.");
  }

  if (!response.ok) {
    const bodyText = await response.text().catch(() => '');
    throw new ProviderError(mapProviderError(response.status, bodyText), response.status === 401 ? 502 : 502);
  }
  if (!response.body) {
    throw new ProviderError('The AI service returned an empty stream.');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      let boundary = buffer.indexOf('\n\n');
      while (boundary !== -1) {
        const rawEvent = buffer.slice(0, boundary);
        buffer = buffer.slice(boundary + 2);
        boundary = buffer.indexOf('\n\n');

        const dataLines = rawEvent
          .split(/\r?\n/)
          .filter((line) => line.startsWith('data:'))
          .map((line) => line.slice(5).trimStart());

        if (dataLines.length === 0) continue;
        const payload = dataLines.join('\n').trim();
        if (payload === '[DONE]') return;

        let parsed;
        try {
          parsed = JSON.parse(payload);
        } catch {
          continue;
        }

        const delta = parsed?.choices?.[0]?.delta;
        const text = delta?.content;
        if (typeof text === 'string' && text.length > 0) {
          yield text;
        }
      }
    }
    buffer += decoder.decode();
  } catch (error) {
    if (upstreamController.signal.aborted) return;
    throw error;
  } finally {
    reader.releaseLock();
    if (signal) signal.removeEventListener('abort', abortUpstream);
  }
}
