# Synapse OS Architecture

Synapse OS is built on **Next.js 15 App Router** with a hybrid client-desktop shell and server-side execution layer.

## Layers

1. **Web OS Shell (`components/os/webos/`)**:
   - `WebOSShell.tsx`: Window manager, z-order stacking, keyboard shortcuts (`Cmd/Ctrl + Space`), and session state.
   - `AppWindow.tsx`: Draggable desktop windows; edge-to-edge full-height sheets on mobile (`< 768px`).
   - `Taskbar.tsx` & `MacOSMenuBar.tsx`: Responsive dock with safe-area support and top status bar.
   - `AppRegistry.tsx`: Lazy/modular registry of all OS applications.

2. **AI & Skills Layer (`lib/` & `components/apps/SkillsApp.tsx`)**:
   - `lib/skills.ts`: Modular skill definitions with slash commands, declared permission scopes, and `SKILL.md` export.
   - `lib/ai-client.ts` & `lib/orchestrator-client.ts`: Multi-provider inference (Gemini, OpenRouter/OpenAI, Groq).
   - `lib/pii.ts`: Client/server PII masking before external LLM inference.

3. **Server Actions & API Routes (`app/actions/`, `app/api/`)**:
   - `zod`-validated server actions for mail, invitations, stock quotes, news, and `pgvector` knowledge retrieval.
   - CSRF-protected Spotify OAuth routes (`/api/auth/spotify/url` and `/api/auth/spotify/callback`).

4. **Data & Security (`firestore.rules`, `lib/pg.ts`)**:
   - Cloud Firestore with strict org-scoped RBAC rules.
   - PostgreSQL + `pgvector` for HNSW semantic search with TLS verification enabled by default.
