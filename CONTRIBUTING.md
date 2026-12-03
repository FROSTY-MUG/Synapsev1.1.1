# Contributing to Synapse OS

Thank you for contributing to **Synapse OS**! We welcome bug fixes, security hardening, UI/UX improvements, and new modular AI skills.

## Development Setup

```bash
git clone https://github.com/Skeletor-Pirate/Synapsev1.1.1.git
cd Synapsev1.1.1
npm ci
cp .env.example .env.local
npm run dev
```

## Quality Gates

Every pull request must pass all CI checks before merging:

1. **TypeScript**: `npx tsc --noEmit` (0 errors)
2. **Linting**: `npm run lint` (0 errors)
3. **Production Build**: `npm run build` (must succeed with `ignoreBuildErrors: false`)

## Guidelines

- **No hardcoded secrets** or live API keys in any committed file (including `.env.example` and tests).
- **Validate all inputs** at server-action and API-route boundaries using `zod`.
- **Mobile-first & accessible**: Ensure touch targets are at least `40px–44px` on mobile and support keyboard focus.
- **Conventional Commits**: Use `feat:`, `fix:`, `docs:`, `security:`, `chore:` prefixes.
