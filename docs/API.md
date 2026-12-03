# Synapse OS API Reference

## Voice Endpoints

### `POST /api/voice/token`
Issues a short-lived (5-minute) HMAC-SHA256 ephemeral token for client-to-server voice authentication.
- **Auth**: Role-checked (`voice:connect`).
- **Request**: `{ "userId": "master-admin", "role": "admin" }`
- **Response (`200`)**: `{ "token": "...", "expiresAt": 1700000000000, "wsPath": "/api/voice/ws", "config": { ... } }`
- **Errors**: `403 FORBIDDEN`, `500 TOKEN_GENERATION_FAILED`

### `POST /api/voice/session`
Processes a voice audio chunk or transcript turn via Gemini Live API (`gemini-3.5-transcribe-live`), liveness verification, and agentic command routing.
- **Auth**: `Authorization: Bearer <ephemeral_token>`
- **Request**: `{ "audioBase64": "...", "transcript": "...", "bargeIn": false }`
- **Response (`200`)**: `{ "transcript": "...", "liveness": { "isLive": true, "confidence": 1 }, "module": "qburns", "spokenResponse": "...", "visualPayload": { ... } }`
- **Errors**: `401 UNAUTHORIZED`, `403 RBAC_DENIED / LIVENESS_REQUIRED`, `500 VOICE_SESSION_ERROR`

### `WS /api/voice/ws?token=<ephemeral_token>`
Bidirectional WebSocket for streaming 16kHz PCM16 audio chunks, VAD barge-in signals, liveness checks, and agentic command execution.

---

## Market Data Endpoints

### `GET /api/market/quote`
Fetches live stock quotes using Yahoo Finance (primary) -> Alpha Vantage -> Finnhub -> 60s LRU Cache.
- **Query**: `?symbol=AAPL` or `?symbols=AAPL,MSFT,NVDA`
- **Response (`200`)**: `{ "symbol": "AAPL", "price": 225.4, "change": 1.2, "changePercent": 0.54, "provider": "yahoo", "asOf": "...", "isStale": false }`
- **Errors**: `400 MISSING_SYMBOL`, `502 MARKET_DATA_UNAVAILABLE`

### `GET /api/market/history`
Fetches historical/intraday candles with 60s LRU caching.
- **Query**: `?symbol=AAPL&range=1mo&interval=1d`
- **Response (`200`)**: `{ "symbol": "AAPL", "range": "1mo", "interval": "1d", "candles": [...], "provider": "yahoo", "asOf": "...", "isStale": false }`

---

## Financial Intelligence Endpoints

### `GET /api/finance/net-worth?userId=master-admin`
Aggregates tracked holdings (valued at live market prices) and cash accounts from PostgreSQL.

### `GET /api/finance/qburns?userId=master-admin`
Computes monthly burn rate, net burn, and runway months from PostgreSQL cash transactions.

### `GET /api/finance/invest-iq?userId=master-admin`
Computes live InvestIQ score (0-100), grade, diversification, momentum, and liquidity sub-scores.
