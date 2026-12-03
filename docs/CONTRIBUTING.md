# Contributing to Synapse OS

We welcome contributions to Synapse OS! Please follow these guidelines to get started.

## Setup
1. Clone the repository:
   ```bash
   git clone https://github.com/FROSTY-MUG/Synapsev1.1.1.git
   cd Synapsev1.1.1
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env.local` and configure your server-side keys (`GEMINI_API_KEY`, `VOICE_TOKEN_SECRET`, `POSTGRES_URL`, etc.).
4. Run the development server:
   ```bash
   npm run dev
   ```

## Testing & Verification
Before submitting a Pull Request, ensure all checks pass:
```bash
npm test
npm run build
```

## Submitting Pull Requests
1. Fork the repository and create a feature branch (`feat/your-feature` or `fix/your-fix`).
2. Follow Conventional Commits (e.g., `feat: add qburns forecast`, `fix: handle finnhub fallback`).
3. Keep TypeScript strict mode passing with zero errors.
4. Include unit/integration tests for new behavior.

## Docs & Wiki Sync
`/docs` is the canonical documentation source. Any update to `/docs` must be mirrored in `docs/wiki/` and pushed to the GitHub Wiki repository (`Synapsev1.1.1.wiki.git`).
