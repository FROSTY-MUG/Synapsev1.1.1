# Changelog

All notable changes to Synapse OS are documented in this file.

## [1.2.0] - 2026-12-03

### Security
- Replaced `new Function` / `eval` in `app/actions/tools.ts` and `components/apps/Calculator.tsx` with safe recursive-descent arithmetic parsers.
- Fixed SQL injection in `lib/data-layer/analytics/columnar.ts` using a strict dimension allowlist and parameterized queries.
- Hardened Spotify OAuth (`/api/auth/spotify/*`) with cryptographic `state` CSRF cookies, safe JSON serialization, and `window.location.origin` `postMessage` targeting.
- Added `zod` input validation and HTML escaping across server actions (`invite.ts`, `mail.ts`, `stocks.ts`, `tools-server.ts`).
- Removed leaked API keys from `.env.example`, removed unauthenticated `app/actions/test.ts`, and hardened `firestore.rules`.
- Enabled TLS certificate verification by default in `lib/pg.ts` and `lib/data-layer/storage/postgres.ts`.
- Added HTTP security headers (`HSTS`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) in `next.config.ts`.

### Added
- **Synapse Skills Studio** (`components/apps/SkillsApp.tsx` & `lib/skills.ts`) for managing, creating, exporting (`SKILL.md`), and executing modular AI skills.
- **Web-Native PWA** support (`public/manifest.webmanifest`, `public/icon.svg`, `public/sw.js`).
- **GitHub Actions CI** (`.github/workflows/ci.yml`), issue/PR templates, and open-source documentation (`SECURITY.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `docs/`).

### Fixed
- Resolved all TypeScript and ESLint errors and re-enabled strict `tsc` and `eslint` checks during `next build`.
- Improved mobile window sizing (`100dvh`), touch targets, and error boundary UI (`app/error.tsx`).
