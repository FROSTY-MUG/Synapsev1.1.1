# API Reference

- `POST /api/voice/token` — Issue ephemeral HS256 voice token.
- `POST /api/voice/session` — Process voice audio/transcript with liveness & RBAC.
- `WS /api/voice/ws?token=...` — Bidirectional live voice WebSocket.
- `GET /api/market/quote?symbol=AAPL` — Live stock quote (Yahoo → Alpha Vantage → Finnhub → Cache).
- `GET /api/market/history?symbol=AAPL&range=1mo&interval=1d` — Historical candles.
- `GET /api/finance/net-worth` — Consolidated net worth.
- `GET /api/finance/qburns` — Cash burn & runway forecast.
- `GET /api/finance/invest-iq` — Live InvestIQ score.
