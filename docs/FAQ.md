# Frequently Asked Questions (FAQ)

### Why does Market Watch show "data as of <time>"?
Synapse OS caches live market quotes for 60 seconds to respect provider rate limits. If all upstream providers (Yahoo Finance, Alpha Vantage, Finnhub) are temporarily unreachable, it safely displays the last cached value with its exact timestamp.

### Is my Gemini API key exposed to the browser?
No. `GEMINI_API_KEY` stays strictly on the server. The browser requests a short-lived (5-minute) ephemeral token from `POST /api/voice/token` to authenticate voice sessions.

### Why did a voice command say "LIVENESS_REQUIRED"?
Sensitive financial commands require live human voice verification. If the microphone is muted, too quiet, or a recording is detected, the liveness gate blocks execution.

### How do I switch between WebSocket and AWS AppSync real-time sync?
Set `NEXT_PUBLIC_REALTIME_PROVIDER=websocket` (default) or `appsync` in `.env.local`.
