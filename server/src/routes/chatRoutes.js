import { Router } from 'express';
import { config } from '../config/env.js';
import { streamGroqResponse, ProviderError } from '../services/aiService.js';

const router = Router();

function writeSse(res, event, data) {
  if (res.writableEnded || res.destroyed) return;
  res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}

router.post('/chat', async (req, res, next) => {
  try {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({ error: 'Invalid request body.' });
    }

    const { messages, language } = req.body;
    const locale = language === 'hi-IN' ? 'hi-IN' : 'en-IN';

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'At least one message is required.' });
    }
    if (messages.length > config.maxHistoryMessages + 1) {
      return res.status(400).json({ error: 'Conversation history is too long.' });
    }
    for (const msg of messages) {
      if (!msg || (msg.role !== 'user' && msg.role !== 'assistant') || typeof msg.content !== 'string') {
        return res.status(400).json({ error: 'Invalid message format.' });
      }
      if (msg.content.length > config.maxMessageLength) {
        return res.status(413).json({ error: 'Message is too long.' });
      }
    }
    if (messages[messages.length - 1].role !== 'user' || !messages[messages.length - 1].content.trim()) {
      return res.status(400).json({ error: 'The last message must be a non-empty user message.' });
    }

    if (!config.groqApiKey) {
      return res.status(503).json({
        error: 'GROQ_API_KEY is not configured on the server. Add it to server/.env and restart the backend.',
      });
    }

    const abortController = new AbortController();
    // 'close' on the response fires on client disconnect; 'close' on req fires
    // as soon as the request body has been consumed, so do not use req here.
    res.on('close', () => {
      if (!res.writableEnded) abortController.abort();
    });

    res.status(200);
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    try {
      let sentAny = false;
      for await (const token of streamGroqResponse({
        messages,
        language: locale,
        signal: abortController.signal,
      })) {
        if (abortController.signal.aborted || res.writableEnded) break;
        sentAny = true;
        writeSse(res, 'token', { text: token });
      }
      if (!abortController.signal.aborted && !res.writableEnded) {
        if (!sentAny) writeSse(res, 'error', { message: 'The AI returned an empty response. Please try again.' });
        else writeSse(res, 'done', {});
        res.end();
      }
    } catch (error) {
      if (abortController.signal.aborted || res.writableEnded) return;
      const message = error instanceof ProviderError
        ? error.message
        : "I couldn't connect to the AI service. Please try again.";
      writeSse(res, 'error', { message });
      res.end();
    }
  } catch (error) {
    next(error);
  }
});

export default router;
