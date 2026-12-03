# Architecture

Synapse OS is organized into three neural layers:
1. **Generative Layer**: `gemini-3.8-live` & `gemini-3.5-transcribe-live`.
2. **Inference Layer**: QBurns forecasting, InvestIQ scoring, Net Worth consolidation.
3. **Agentic Layer**: RBAC-enforced command routing (`lib/voice/command-router.ts`) with audit logging.

See [docs/ARCHITECTURE.md](../ARCHITECTURE.md) for full Mermaid diagrams.
