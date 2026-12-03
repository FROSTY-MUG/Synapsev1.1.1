# Testing Guide

Synapse OS uses **Vitest** for unit, integration, and end-to-end (E2E) testing.

## Running Tests

```bash
# Run the full deterministic test suite
npm test

# Run live-provider integration tests locally (hits Yahoo Finance)
RUN_LIVE_DATA_TESTS=1 npm test
```

## Test Suites

| Suite | Path | Coverage |
| :--- | :--- | :--- |
| **Unit: Cache & Providers** | `tests/unit/cache-and-providers.test.ts` | 60s LRU TTL, eviction, Yahoo → Alpha Vantage → Finnhub → stale cache fallback |
| **Unit: Finance & RBAC** | `tests/unit/finance-and-rbac.test.ts` | QBurns burn-rate/runway, InvestIQ scoring, RBAC role/permission checks |
| **Integration: Voice WS & APIs** | `tests/integration/voice-ws-and-endpoints.test.ts` | Ephemeral token WebSocket handshake, PCM16 liveness gate, `/api/market/*`, `/api/finance/*` |
| **E2E: Agentic Voice Flow** | `tests/e2e/voice-command-flow.test.ts` | Spoken request → ephemeral token → liveness → RBAC → agentic module → response |
| **Unit/Integration: AppSync** | `tests/unit/appsync-sync.test.ts` | Optional AWS AppSync GraphQL schema, mutations, and subscription events (mock mode) |
