# Deployment Guide

## 1. Environment Variables
Copy `.env.example` to `.env.local` and configure server-side secrets:
- `GEMINI_API_KEY`: Google Gemini API key (server-side only).
- `VOICE_TOKEN_SECRET`: Secret for signing ephemeral HS256 voice tokens.
- `POSTGRES_URL`: PostgreSQL connection string (`pgvector` enabled).
- `ALPHA_VANTAGE_API_KEY` / `FINNHUB_API_KEY`: Optional fallback market data keys.
- `NEXT_PUBLIC_REALTIME_PROVIDER`: `websocket` (default) or `appsync`.
- `NEXT_PUBLIC_APPSYNC_URL` / `NEXT_PUBLIC_AWS_REGION`: Required only when `NEXT_PUBLIC_REALTIME_PROVIDER=appsync`.

## 2. Local Production Build
```bash
npm install
npm run build
npm start
```

## 3. Docker & GitHub Container Registry (GHCR)
Every release tag (`v*`) builds and pushes a multi-stage Docker image to `ghcr.io/frosty-mug/synapsev1.1.1`:
```bash
docker pull ghcr.io/frosty-mug/synapsev1.1.1:latest
docker run -p 3000:3000 --env-file .env.local ghcr.io/frosty-mug/synapsev1.1.1:latest
```

## 4. Vercel Deployment
Connect the repository to Vercel, add all `.env.local` variables in **Project Settings → Environment Variables**, and deploy from `main`.
