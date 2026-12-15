# Synapse OS — Voice-First AI Financial Operating System

[![CodeQL & Security](https://github.com/FROSTY-MUG/Synapsev1.1.1/actions/workflows/codeql.yml/badge.svg)](https://github.com/FROSTY-MUG/Synapsev1.1.1/actions/workflows/codeql.yml)
[![CI](https://github.com/FROSTY-MUG/Synapsev1.1.1/actions/workflows/ci.yml/badge.svg)](https://github.com/FROSTY-MUG/Synapsev1.1.1/actions/workflows/ci.yml)
[![Next.js 16](https://img.shields.io/badge/Next.js-16.5-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Tests](https://img.shields.io/badge/Tests-33%20Passing-emerald)](tests/)
[![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg)](LICENSE.txt)
[![FinCortex Winner](https://img.shields.io/badge/FinCortex-1st%20Place%20%40%20IIT%20Roorkee-gold)](https://github.com/FROSTY-MUG/Synapsev1.1.1)

**Synapse OS** is a voice-first, AI-powered Financial Operating System ("AI CFO") built on Next.js 15, React 19, TypeScript, PostgreSQL (`pgvector`), and the Google Gemini Live API. Winner of **FinCortex 1st Place at IIT Roorkee (Zaggle × COMET'26)**.

---

## Key Features

- **Live Voice Pipeline (Gemini Live API)**:
  - Real-time speech-to-text streaming via `gemini-3.5-transcribe-live` and bidirectional voice conversation via `gemini-3.8-live`.
  - Ephemeral HS256 token authentication (`POST /api/voice/token`) — `GEMINI_API_KEY` is never exposed to the browser.
  - Voice Activity Detection (VAD) with barge-in interruption, automatic language detection, finance vocabulary biasing, and anti-replay liveness verification.
- **Real-Time Financial Data**:
  - Multi-provider market data chain: **Yahoo Finance** (primary, free) → **Alpha Vantage** → **Finnhub** → **60s LRU Cache** with `data as of <time>` fallback.
  - **Net Worth Consolidation**: Live valuation of tracked holdings + PostgreSQL cash accounts.
  - **QBurns (Cash Burn & Runway)**: Real-time burn rate and runway forecasting from PostgreSQL transactions.
  - **InvestIQ Scoring**: Live portfolio diversification, momentum, and liquidity scoring.
- **Enterprise Security & RBAC**:
  - Dynamic Role-Based Access Control (`admin`, `cfo`, `analyst`, `viewer`), org-scoped Firestore rules, Zod-validated server actions, CSRF-protected OAuth, and immutable audit logging.
- **Synapse Skills Studio & Web-Native PWA**:
  - Modular AI skills registry (`lib/skills.ts`, `components/apps/SkillsApp.tsx`) with `SKILL.md` export, plus installable PWA manifest and offline-capable service worker.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js 15 (App Router), React 19, TypeScript (Strict) |
| **AI & Voice** | Google Gemini Live API (`gemini-3.5-transcribe-live`, `gemini-3.8-live`) |
| **Market Data** | Yahoo Finance, Alpha Vantage, Finnhub, 60s In-Memory LRU Cache |
| **Database** | PostgreSQL + `pgvector`, Firebase Firestore |
| **Testing** | Vitest, WebSocket (`ws`) integration & E2E suites |

---

## Quickstart

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env.local
# Add your GEMINI_API_KEY, VOICE_TOKEN_SECRET, and optional POSTGRES_URL

# 3. Run development server
npm run dev

# 4. Run tests & production build
npm test
npm run build
```

---

## Architecture & Documentation

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the three-layer neural model, Mermaid data-flow diagrams, and voice pipeline.

- [Architecture](docs/ARCHITECTURE.md)
- [API Reference](docs/API.md)
- [Security](docs/SECURITY.md)
- [Changelog](docs/CHANGELOG.md)
- [Contributing](docs/CONTRIBUTING.md)
- [Code of Conduct](docs/CODE_OF_CONDUCT.md)

- [UI/UX Design Philosophy](docs/uiux.md)
- [Testing Guide](docs/TESTING.md)
- [Deployment Guide](docs/deployment.md)
