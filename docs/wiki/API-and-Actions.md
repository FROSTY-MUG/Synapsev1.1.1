# API Routes & Server Actions

## API Routes
- `GET /api/auth/spotify/url` — Issues Spotify OAuth URL and sets `spotify_oauth_state` HttpOnly cookie.
- `GET /api/auth/spotify/callback` — Verifies `state`, exchanges auth code for tokens, and posts securely to `window.location.origin`.

## Server Actions (`app/actions/`)
- `assistant.ts` — Multi-provider AI assistant with tool calling
- `knowledge.ts` — `pgvector` document ingestion and semantic search
- `mail.ts` — Zod-validated Nodemailer SMTP dispatch
- `mail-ai.ts` — AI email priority classification
- `invite.ts` — Zod-validated, HTML-escaped Resend invitations
- `stocks.ts` — Finnhub stock quote lookup
- `tools.ts` — Safe math, ledger balance, anomaly detection
- `tools-server.ts` — World News API search
