const configuredBase = typeof import.meta.env !== 'undefined'
  ? import.meta.env.VITE_API_BASE_URL
  : undefined;
const API_BASE = (configuredBase || 'http://localhost:5050').replace(/\/$/, '');

/**
 * Parses an SSE byte stream into { event, data } objects.
 * Handles partial UTF-8 sequences, partial events, CRLF, and multiple events per chunk.
 */
export async function* parseSseStream(readable, signal) {
  const reader = readable.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';

  const extractEvents = function* () {
    let boundary;
    while ((boundary = buffer.search(/\r?\n\r?\n/)) !== -1) {
      const raw = buffer.slice(0, boundary);
      buffer = buffer.slice(boundary).replace(/^\r?\n\r?\n/, '');
      let event = 'message';
      const dataLines = [];
      for (const line of raw.split(/\r?\n/)) {
        if (line.startsWith(':')) continue;
        const colon = line.indexOf(':');
        const field = colon === -1 ? line : line.slice(0, colon);
        let value = colon === -1 ? '' : line.slice(colon + 1);
        if (value.startsWith(' ')) value = value.slice(1);
        if (field === 'event') event = value;
        else if (field === 'data') dataLines.push(value);
      }
      if (dataLines.length) yield { event, data: dataLines.join('\n') };
    }
  };

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      yield* extractEvents();
    }
    buffer += decoder.decode();
    yield* extractEvents();
  } finally {
    reader.releaseLock();
    if (signal?.aborted) {
      // Reader is already released; nothing else to clean up.
    }
  }
}

export function healthUrl() {
  return `${API_BASE}/api/health`;
}

export async function checkBackendHealth(signal) {
  const response = await fetch(healthUrl(), { signal });
  if (!response.ok) throw new Error(`Backend health check failed (${response.status})`);
  return response.json();
}

/**
 * Streams a real Groq-backed chat response from ADITYA's backend.
 * Calls onToken(text) as soon as each token arrives.
 */
export async function streamChat({ messages, language = 'en-IN', signal, onToken }) {
  const response = await fetch(`${API_BASE}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
    body: JSON.stringify({ messages, language }),
    signal,
  });

  if (!response.ok) {
    let payload = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
    const message = payload?.error || "I couldn't connect to the AI service. Please try again.";
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }
  if (!response.body) throw new Error("I couldn't connect to the AI service. Please try again.");

  for await (const evt of parseSseStream(response.body, signal)) {
    if (signal?.aborted) return;
    let data = {};
    try {
      data = JSON.parse(evt.data);
    } catch {
      continue;
    }
    if (evt.event === 'token' && typeof data.text === 'string') {
      onToken?.(data.text);
    } else if (evt.event === 'error') {
      throw new Error(data.message || 'The AI service returned an error.');
    } else if (evt.event === 'done') {
      return;
    }
  }
}
