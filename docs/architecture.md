# Synapse OS Architecture

Synapse OS is a voice-first, AI-powered Financial Operating System ("AI CFO") built on Next.js 15, React 19, TypeScript, PostgreSQL (`pgvector`), and the Google Gemini Live API.

## 1. Three-Layer Neural Architecture

1. **Generative Layer**: Multimodal synthesis, executive financial narratives, and bidirectional voice interaction powered by `gemini-3.8-live` and `gemini-3.5-transcribe-live`.
2. **Inference Layer**: Real-time financial computation—QBurns cash burn & runway forecasting, InvestIQ portfolio scoring, Net Worth consolidation, and anomaly detection.
3. **Agentic Layer**: Intent-driven command routing (`lib/voice/command-router.ts`) that maps verified voice commands to financial modules, enforces RBAC permissions, and logs every execution to the audit trail.

## 2. Live Voice Pipeline

```mermaid
sequenceDiagram
    participant Browser as Browser Mic (16kHz PCM16)
    participant TokenAPI as POST /api/voice/token
    participant WS as Voice WebSocket / Session
    participant Liveness as Liveness & VAD Gate
    participant Gemini as Gemini Live API (3.5-transcribe / 3.8-live)
    participant Agent as Agentic Command Router

    Browser->>TokenAPI: Request short-lived ephemeral token
    TokenAPI-->>Browser: Signed HS256 token (5m TTL) + VAD/Vocab config
    Browser->>WS: Connect with Bearer ephemeral token
    Browser->>WS: Stream PCM16 audio chunks
    WS->>Liveness: Verify RMS, ZCR, dynamic range (anti-replay)
    WS->>Gemini: Stream audio with finance vocabulary biasing
    Gemini-->>WS: Incremental transcript + spoken response
    WS->>Agent: Route command (RBAC + Liveness check)
    Agent-->>Browser: Spoken + visual response + Audit log
```

## 3. Real-Time Market Data & Caching Chain

```mermaid
flowchart LR
    UI["Dashboard / InvestIQ / Net Worth"] --> API["/api/market/* & /api/finance/*"]
    API --> Cache{"60s LRU Cache"}
    Cache -- Hit --> ReturnFresh["Return Cached Quote"]
    Cache -- Miss --> Yahoo["1. Yahoo Finance (Primary)"]
    Yahoo -- Fail --> AV["2. Alpha Vantage (Fallback)"]
    AV -- Fail --> Finnhub["3. Finnhub (Fallback)"]
    Finnhub -- Fail --> Stale{"Stale Cache?"}
    Stale -- Yes --> ReturnStale["Return Stale Data + asOf Timestamp"]
    Stale -- No --> Error["502 Graceful Error"]
```

## 4. Database & RBAC Overview

- **PostgreSQL (`lib/pg.ts`)**: Stores `portfolio_holdings`, `cash_accounts`, `cash_transactions`, and `knowledge_base` (`pgvector` 768-dim embeddings).
- **RBAC (`lib/auth/rbac.ts`)**: Dynamic roles (`admin`, `cfo`, `analyst`, `viewer`) with granular permissions (`voice:connect`, `voice:execute`, `voice:sensitive`, `finance:read`, `portfolio:analyze`, `qburns:read`, `audit:read`).
- **Audit Logging (`lib/audit.ts`)**: Records every agentic execution with `userId`, `orgId`, `prompt`, `retrievedData`, `response`, and `timestamp`.
