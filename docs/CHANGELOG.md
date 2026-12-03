# Changelog

All notable changes to Synapse OS are documented in this file following [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [2.0.0] - 2026-12-03
### Added
- **Gemini Live API Voice Pipeline**: Upgraded from Gemini 1.5 Pro to `gemini-3.5-transcribe-live` (streaming STT) and `gemini-3.8-live` (bidirectional voice conversation) with VAD, barge-in support, automatic language detection, and finance vocabulary biasing.
- **Ephemeral Token Auth & WebSocket Server**: Added `POST /api/voice/token`, `POST /api/voice/session`, and `lib/voice/ws-server.ts` so `GEMINI_API_KEY` is never exposed client-side.
- **Voice Liveness & Agentic Routing**: Added PCM16 liveness verification (`lib/voice/liveness.ts`) and RBAC-enforced command routing (`lib/voice/command-router.ts`).
- **Real-Time Financial Data**: Added `/api/market/quote`, `/api/market/history`, `/api/finance/net-worth`, `/api/finance/qburns`, and `/api/finance/invest-iq` with Yahoo Finance (primary), Alpha Vantage & Finnhub (fallbacks), and 60s LRU caching (`lib/cache/lru-cache.ts`).
- **Documentation & Tests**: Added `/docs/ARCHITECTURE.md`, `/docs/SECURITY.md`, `/docs/API.md`, `/docs/CHANGELOG.md`, `/docs/CODE_OF_CONDUCT.md`, `/docs/CONTRIBUTING.md`, and Vitest unit/integration/E2E suites.

## [1.1.1] - 2026-08-27
### Added
- Original FinCortex 1st Place winning release at IIT Roorkee (Zaggle × COMET'26).
- Three-layer OS shell (Generative, Inference, Agentic) with QBurns, InvestIQ, Treasury, and Gemini 1.5 Pro voice assistant.
