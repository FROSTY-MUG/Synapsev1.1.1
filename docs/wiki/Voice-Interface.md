# Voice Interface

Synapse OS uses the **Gemini Live API**:
- `gemini-3.5-transcribe-live` for real-time speech-to-text streaming.
- `gemini-3.8-live` for bidirectional voice conversation.
- **Ephemeral Tokens**: `POST /api/voice/token` issues 5-minute HS256 tokens so `GEMINI_API_KEY` never reaches the browser.
- **Liveness & VAD**: PCM16 audio is checked for RMS energy, zero-crossing rate, and dynamic range before sensitive commands execute.
