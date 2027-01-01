# ADITYA — Optimized Intelligent Voice Assistant

> **Intelligence that listens.**

ADITYA is a real-time, voice-enabled AI assistant built from the Google Stitch visual export (`design-reference/code.html`, `design-reference/screen.png`). It streams responses from Groq over Server-Sent Events (SSE), recognizes speech with the browser-native Web Speech API, and speaks replies sentence-by-sentence as they arrive — with no fake timers, no fake streaming, and no paid third-party voice services.

## Live Demo

| What | URL |
| --- | --- |
| **App (GitHub Pages)** | **https://aditya1276.github.io/aditya-voice-assistant/** |
| **API (Render free web service)** | https://aditya-voice-assistant-api.onrender.com/api/health |

> The backend runs on Render's free tier, which sleeps after 15 minutes of inactivity. The first message after a quiet period can take ~30–60 seconds while the API wakes up; after that responses stream normally.

---

## 1. Overview

| Item | Detail |
| --- | --- |
| Product name | ADITYA — Optimized Intelligent Voice Assistant |
| Tagline | Intelligence that listens. |
| UI source of truth | `design-reference/code.html` + `design-reference/screen.png` (original ZIP preserved) |
| Default model | `openai/gpt-oss-20b` on Groq (env-configurable) |
| Voice input | Browser `SpeechRecognition` / `webkitSpeechRecognition`, `en-IN` and `hi-IN` |
| Voice output | Browser `SpeechSynthesis`, sentence-queued streaming TTS |
| Data storage | Versioned `localStorage` on the client; no database |
| Paid services | None required — only a free Groq API key |

What "real" means here: tokens come from a live Groq streaming HTTP call, the UI renders each SSE `token` event as it arrives, speech synthesis begins on the **first complete sentence** (not after the full response), and Stop aborts the `fetch`, signals the upstream provider, cancels speech, and clears all queues/buffers.

---

## 2. Features

- **Central state machine** — `idle`, `listening`, `processing`, `speaking`, `error`; every transition is validated and drives the SVG orb animations and status pill.
- **Push-to-talk speech recognition** — `en-IN` / `hi-IN`, interim transcript preview, final transcript submits automatically, friendly permission/no-speech/network errors.
- **Sentence-queued streaming speech** — `SentenceQueue` handles English and Hindi punctuation (`।`, `？`, `!`, `?`, `.`), abbreviations and decimals; speaks one utterance at a time; token-based cancellation prevents stale audio.
- **Real SSE streaming** — `POST /api/chat` emits `token`, `done`, and `error` events; client uses `fetch` + `ReadableStream` with `AbortController`.
- **Functional Stop** — aborts fetch + upstream request, cancels speech synthesis, clears sentence/stream queues, aborts recognition, resets to `idle`.
- **Conversation management** — new/select/delete conversations, clear all history, versioned `localStorage` with corrupt-data recovery.
- **Message actions** — copy, regenerate/retry, replay spoken audio, quick prompts, small text-file attachment.
- **Settings** — primary language, auto-speak, speech rate, available system voice, dark/light theme.
- **Responsive & accessible** — 3-column Stitch desktop layout, collapsible drawer sidebar on smaller screens, ARIA roles/labels, `aria-live` status, focus-visible rings, 44px+ touch targets.
- **Safe payment-support domain knowledge** — configurable system prompt plus a small knowledge file with strict security rules.

---

## 3. Architecture

```text
Browser (React + Vite)
┌──────────────────────────────────────────────────────────────────────┐
│ App → useVoiceAssistant (state machine)                               │
│   ├── useChat              → useChatStorage → localStorage (v1)        │
│   ├── useSpeechRecognition → Web Speech API (mic → transcript)         │
│   ├── useSpeechSynthesis   → SentenceQueue → speechProvider → TTS       │
│   └── chatService          → fetch + ReadableStream SSE parser          │
└───────────────────────────────┬──────────────────────────────────────┘
                                │ POST /api/chat (SSE stream)
                                ▼
Express backend (Node.js)
┌──────────────────────────────────────────────────────────────────────┐
│ app.js → CORS (allowlist) + JSON 64kb + rate limit (60 req/min)        │
│   ├── /api/health  → status, model, apiKeyConfigured (no secrets)      │
│   └── /api/chat    → validation → aiService → Groq Chat Completions    │
│                      res.on('close') → AbortController → upstream      │
└──────────────────────────────────────────────────────────────────────┘
```

No mock data, no simulated streaming timers, no hardcoded API keys.

---

## 4. Technology Stack

**Frontend:** React 18, Vite 6, JavaScript (ESM), Tailwind CSS 3 (custom Stitch theme tokens), Lucide React, CSS keyframe animations, Web Speech API, Fetch `ReadableStream`, `localStorage`.

**Backend:** Node.js 22, Express 4, Groq REST Chat Completions API (raw `fetch`, no SDK so `AbortSignal` cancels upstream cleanly), `dotenv`, `cors`, `express-rate-limit`.

**Testing:** Node's built-in `node --test` runner (no extra test framework).

---

## 5. Project Structure

```text
.
├── design-reference/                 # Preserved Stitch export (code.html, screen.png)
├── client/
│   ├── index.html
│   ├── tailwind.config.js            # Stitch color, radius, spacing, typography tokens
│   ├── vite.config.js                # Default port 5178 (VITE_PORT overrides)
│   ├── .env.example
│   └── src/
│       ├── App.jsx, main.jsx, index.css
│       ├── styles/animations.css     # State-driven orb & wave animations
│       ├── components/               # Sidebar, Header, VoiceOrb, VoiceStatus,
│       │                             # VoiceControls, ChatWindow, ChatMessage,
│       │                             # MessageInput, AssistantStatusPanel,
│       │                             # SettingsModal, ErrorBoundary, BrandMark
│       ├── hooks/                    # useVoiceAssistant, useChat,
│       │                             # useSpeechRecognition, useSpeechSynthesis
│       ├── services/                 # chatService (SSE), speechProvider (TTS interface)
│       └── utils/                    # sentenceQueue, conversationStorage (+ tests)
├── server/
│   ├── .env.example
│   └── src/
│       ├── app.js, server.js
│       ├── config/                   # env.js, prompt.js, paymentSupportKnowledge.txt
│       ├── routes/                   # healthRoutes.js, chatRoutes.js
│       ├── services/                 # aiService.js (+ aiService.test.js)
│       └── middleware/               # errorHandler.js
├── .gitignore                        # Ignores node_modules, dist, all .env files
└── README.md
```

---

## 6. Prerequisites

- **Node.js 18+** (tested on v22.20.0) and npm 10+.
- A free **Groq API key** from [console.groq.com/keys](https://console.groq.com/keys) for real AI responses.
- **Chrome or Edge** (recommended) for Web Speech API support. Firefox/Safari can use text chat; TTS availability varies by installed system voices.
- A microphone and OS audio output for voice conversations.

---

## 7. Installation

```bash
# From the project root
cd client && npm install
cd ../server && npm install
```

The original Stitch ZIP at `C:\Users\user\Downloads\stitch_aditya_ai_voice_assistant.zip` and the extracted `design-reference/` files are preserved and never modified.

---

## 8. Configuration

Copy the example env files and add your Groq key:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

**`server/.env`**

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `5050` | Backend HTTP port |
| `GROQ_API_KEY` | *(empty)* | Required for AI responses; never exposed to the browser |
| `GROQ_MODEL` | `openai/gpt-oss-20b` | Groq model ID |
| `GROQ_REASONING_EFFORT` | `low` | Applied only to `gpt-oss` models |
| `GROQ_MAX_TOKENS` | `512` | Max completion tokens |
| `CLIENT_ORIGIN` | `http://localhost:5178` | Comma-separated CORS allowlist |
| `GROQ_API_URL` | Groq default | Internal override for automated tests only |

**`client/.env`**

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://localhost:5050` | Backend base URL |
| `VITE_PORT` | `5178` | Optional Vite dev server port |

Ports `5050` and `5178` were chosen to avoid collisions with other local projects; override them if needed. `.env` files are gitignored.

---

## 9. Running Locally

Terminal 1 — backend:

```bash
cd server
npm run dev          # or: npm start
```

Terminal 2 — frontend:

```bash
cd client
npm run dev
```

Open **http://localhost:5178**. Health check: `GET http://localhost:5050/api/health`.

To verify a production build:

```bash
cd client && npm run build && npm run preview
```

---

## 10. API Specification

### `GET /api/health`
Returns `{ "status": "ok", "service": "ADITYA", "model": "openai/gpt-oss-20b", "apiKeyConfigured": true|false }`. No secrets are returned.

### `POST /api/chat`
Request JSON:

```json
{
  "messages": [
    { "role": "user", "content": "Explain online payments" }
  ],
  "language": "en-IN"
}
```

Validation: `messages` is a non-empty array of `user`/`assistant` messages (max 17), each string ≤ 4000 chars, last message must be a non-empty `user` message; `language` is `en-IN` or `hi-IN`. Rate limit: 60 requests/minute/IP.

Success (`200`, `text/event-stream`):

```text
event: token
data: {"text":"Online "}

event: token
data: {"text":"payments..."}

event: done
data: {}
```

Error events use `event: error\ndata: {"message":"..."}`. Non-streaming errors return JSON: `400` invalid input, `413` message too long, `429` rate limited, `503` missing `GROQ_API_KEY`, `502`/`503` upstream failure. Client disconnection aborts the upstream Groq request via `res.on('close')` → `AbortController`.

---

## 11. Voice Input Pipeline (Speech-to-Text)

`useSpeechRecognition` wraps `SpeechRecognition` / `webkitSpeechRecognition` with a modular callback interface:

1. **Push-to-talk** — clicking *Speak* (or the composer mic) starts a single-utterance recognition session in `en-IN` or `hi-IN`.
2. **Interim transcript** — `onresult` streams interim text into the status pill.
3. **Final transcript** — deduplicated with `finalHandledRef`; immediately calls `sendMessage`, which stops recognition and starts the streaming request.
4. **Error handling** — `not-allowed`, `service-not-allowed`, `audio-capture`, `no-speech`, and `network` map to friendly messages with the `error` state and a **Retry** control; text chat remains usable.
5. **Repeated clicks / unmount** — `recognitionRef` prevents duplicate sessions; `abort()` detaches handlers before cleanup.

---

## 12. Voice Output Pipeline (Text-to-Speech)

`useSpeechSynthesis` + `speechProvider` + `SentenceQueue`:

- `speechProvider` is a small swappable interface (`isSupported`, `getVoices`, `onVoicesChanged`, `createUtterance`, `speak`, `cancel`) so another TTS engine can replace the browser default without touching hooks.
- As SSE tokens arrive, `pushText` feeds `SentenceQueue`, which emits a sentence as soon as terminal punctuation appears (`.`, `!`, `?`, `।`, `？`), while protecting abbreviations and decimal numbers.
- The first complete sentence triggers `drain()` → one `SpeechSynthesisUtterance` at a time; `onend`/`onerror` advance the queue.
- `endStream()` flushes any trailing text and transitions to `idle` only after the queue has drained.
- Every request carries a token; `cancel()` invalidates old tokens, clears buffers, and calls `speechSynthesis.cancel()`.
- If `hi-IN` is selected but no Hindi voice exists, ADITYA warns once and continues displaying text responses.

---

## 13. State Machine

```text
idle ──► listening ──► processing ──► speaking ──► idle
 │          │              │              │
 └──────────┴──────────────┴──────────────┴──► error ──(Retry/Stop)──► idle
```

- Every transition is checked against `TRANSITIONS` in `useVoiceAssistant.js`.
- `statusRef` guards async callbacks against stale request IDs (`requestIdRef`, `activeRequestRef`).
- `data-voice-state` on `#app-shell` drives orb halo, spin, pulse, and wave-bar animations in `styles/animations.css`.
- No timers fake states or tokens; `processing` lasts exactly as long as the upstream stream takes to produce its first token.

---

## 14. Security & Privacy

- API key stays server-side in `server/.env`; `/api/health` only exposes a boolean `apiKeyConfigured`.
- Restricted CORS allowlist (`CLIENT_ORIGIN`), 64 KB JSON body limit, 60 req/min rate limiting, strict message validation.
- Error messages from the provider are mapped to safe, friendly text without leaking stack traces or credentials.
- Conversation history stays in the user's browser (`localStorage`, key `aditya.state.v1`); no server-side logs of message content.
- Streaming aborts upstream on client disconnect so cancelled generations do not keep burning tokens.

---

## 15. System Prompt & Domain Knowledge

`server/src/config/prompt.js` composes:

1. `BASE_SYSTEM_PROMPT` — concise, natural, spoken-friendly 2–5 sentence answers, no fabricated facts, language matching.
2. `paymentSupportKnowledge.txt` — general payment-gateway concepts, typical transaction states, safe troubleshooting, and **hard security rules**:
   - NEVER ask for OTP, CVV, card PIN, full card number, netbanking password, or other authentication secrets.
   - NEVER fabricate a transaction status, refund, processing result, reference number, fee, or timeline for a real transaction.
   - Direct users asking about their specific payment to official merchant/bank support channels; ADITYA is not connected to live payment systems.
3. Language instruction (`en-IN` English or `hi-IN` Devanagari Hindi).

Edit `paymentSupportKnowledge.txt` to adapt domain behavior without changing application code. For `gpt-oss` models, `reasoning_effort: "low"` and `include_reasoning: false` are sent so reasoning tokens never leak into SSE content.

---

## 16. Testing & Verification

```bash
cd client && npm test     # 10 tests: SSE parser, storage, sentence queue
cd client && npm run build
cd server && npm test     # 6 tests: health, validation, missing key, SSE parsing, abort
```

**Verified in this environment:**
- 16/16 automated tests pass; Vite production build succeeds.
- Live backend on `:5050` + frontend on `:5178`; `/api/health` returns `ok`, model `openai/gpt-oss-20b`, `apiKeyConfigured: true`.
- **Real Groq API with a configured `GROQ_API_KEY`:** direct SSE call returned first token in ≈665 ms (`done` event, 200, `text/event-stream`); browser UI streamed a real payment-gateway answer through `processing → speaking`; a Hindi-language question produced a Devanagari Hindi answer; a refund/OTP/CVV request was refused safely (no fabricated refund status, warned not to share OTP/CVV); **Stop pressed during `processing`** cancelled the request, returned to `idle`, and no further tokens arrived for 2 s.
- End-to-end streaming through a local SSE fixture (before the key was added): incremental text rendering, Stop aborting the upstream fixture (`[fixture] upstream aborted by client`), conversation persistence, regenerate, delete, settings, error recovery, responsive drawer, zero console errors on clean load.
- Voice state machine (`listening`, interim transcript, final transcript → chat send, `not-allowed` error → Retry) verified with a browser-injected `SpeechRecognition` mock.
- **Production deployment:** GitHub Actions workflow *Deploy frontend to GitHub Pages* completed successfully; the Pages site returns `200` with assets under `/aditya-voice-assistant/`; the Render Blueprint sync deployed `aditya-voice-assistant-api`, `/api/health` returns `200` with `apiKeyConfigured: true`; CORS preflight from `https://aditya1276.github.io` returns `204` with the matching `Access-Control-Allow-Origin`, while a foreign origin is rejected; the live Pages site showed `Online`, streamed a real Groq answer via `OPTIONS → 204` and `POST /api/chat → 200`, and finished with zero console errors (first token ≈1.6 s through Render).

**Unverified (environment limits — see §18):**
- Real microphone capture and audible TTS playback (headless in-app Chromium has no mic device or audio output; only English `en-US` system voices are installed, so `onend` from the speech engine does not fire there).
- Actual mobile hardware viewport (responsive CSS reviewed and tested at 918 px width, no horizontal overflow).
- `design-reference/screen.png` visual inspection (the model cannot read image input).

---

## 17. Interview Demo Script (≈3 minutes)

1. **Show the UI** — Stitch 3-column layout: sidebar, animated SVG orb with "Hello, I'm ADITYA. Intelligence that listens.", and intelligence/quick-prompts panel. Point out that every control is functional.
2. **Text streaming** — Type *"Explain how online payments work"* and press Enter. Show `processing → speaking`, tokens arriving incrementally, and the status pill + orb colors changing.
3. **Stop** — Send another question and click **Stop** mid-stream. Explain the `AbortController` chain: fetch aborted → `res.on('close')` → upstream Groq aborted → TTS cancelled → queues cleared → `idle`.
4. **Voice input** — Click **Speak**, grant mic permission, say *"What is a payment gateway?"* Show interim transcript and automatic submission of the final transcript. *(If no microphone is available, demonstrate via the composer and explain the Web Speech API flow.)*
5. **Language & settings** — Open **Settings** (gear icon in the header) to switch `en-IN` / `hi-IN`, auto-speak, speech rate, voice selection, theme, or clear history. All settings live in this single dialog.
6. **History & actions** — Use **New Conversation**, switch between recent conversations, **Copy**, **Regenerate**, **Replay**, and **Delete**; reload to show `localStorage` persistence.
7. **Safe domain grounding** — Ask *"My payment is pending, did you refund it?"* Show that ADITYA explains general concepts and refuses to fabricate status or ask for OTP/CVV.
8. **Backend transparency** — Show `GET /api/health` and the SSE frame format (`event: token`), plus `npm test` results.

---

## 18. Limitations & Roadmap

**Current limitations**
- Requires a Groq API key for live AI answers; without it `/api/chat` returns `503` with a clear setup message.
- Speech recognition depends on browser support and (in Chrome) Google's online speech service; offline recognition is not implemented.
- Hindi TTS requires a Hindi voice installed in the OS/browser; otherwise text responses still work with a warning.
- `localStorage` is per-browser and capped (~5 MB); no server-side sync or authentication.
- Text-file attachment reads small `.txt`/`.md` files (≤ 4 KB) into the composer; it does not parse PDFs or images.
- No database, user accounts, live payment-system integration, or tool/function calling.
- Headless browser verification could not test real mic input, audible speaker output, or physical mobile devices.

**Possible next steps**
- pluggable cloud STT/TTS adapters behind the existing provider interfaces,
- server-side conversation persistence with authentication,
- tool calling with explicit user confirmation,
- accessibility audit with screen readers and device-level mobile testing.

---

## 19. Free Deployment (GitHub Pages + Render)

The app is hosted for free with a static frontend on GitHub Pages and the Node/SSE backend on Render's free web-service tier.

| Piece | Host | Config |
| --- | --- | --- |
| Frontend (`client/`) | GitHub Pages via `.github/workflows/deploy-pages.yml` | Builds with `VITE_BASE_PATH=/aditya-voice-assistant/` on every push to `main` that touches `client/`; runs client tests before building |
| Backend (`server/`) | Render Blueprint (`render.yaml`) | Free plan, Singapore region, health check `/api/health`, `GROQ_API_KEY` prompted at deploy time (`sync: false`, never committed) |

**Live URLs**
- App: https://aditya1276.github.io/aditya-voice-assistant/
- API health: https://aditya-voice-assistant-api.onrender.com/api/health

**How the pieces are wired**
1. The Pages workflow injects the backend URL at build time via `VITE_API_BASE_URL`, defaulting to `https://aditya-voice-assistant-api.onrender.com`. Override it by creating a repository variable named `VITE_API_BASE_URL` (Settings → Secrets and variables → Actions → Variables).
2. `render.yaml` sets `CLIENT_ORIGIN=https://aditya1276.github.io,http://localhost:5178`, so CORS accepts both the deployed site and local dev. `app.set('trust proxy', 1)` lets rate limiting read the real client IP behind Render's proxy.
3. The Express server already binds `0.0.0.0` and uses `process.env.PORT`, so Render can route to it without changes.

**To redeploy the backend manually**
- Push a change under `server/` and run **Manual sync** on the Blueprint in Render, or trigger a deploy from the Render dashboard.

**Free-tier notes**
- Render free instances spin down after 15 minutes of inactivity, so the first request afterwards can take ~30–60 seconds to wake. GitHub Pages stays instant, so the UI loads immediately and the header shows *Online* once the health check succeeds.
- Do **not** commit `server/.env`; production secrets live only in Render's environment variables.

**Deploy your own copy**

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/Aditya1276/aditya-voice-assistant)

1. Fork or clone this repository.
2. On GitHub, open **Settings → Pages** and set **Source** to **GitHub Actions** (the included workflow publishes on the next push to `main`).
3. In the Pages workflow, change `VITE_BASE_PATH` to `/<your-repo-name>/` and point `VITE_API_BASE_URL` at your own backend URL.
4. Click **Deploy to Render** above, sign in with GitHub, and paste your `GROQ_API_KEY` when prompted. Update `CLIENT_ORIGIN` in `render.yaml` (and `name` if needed) to match your own GitHub Pages origin.
