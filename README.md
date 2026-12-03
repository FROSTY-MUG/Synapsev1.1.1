# Synapse OS

[![CI](https://github.com/Skeletor-Pirate/Synapsev1.1.1/actions/workflows/ci.yml/badge.svg)](https://github.com/Skeletor-Pirate/Synapsev1.1.1/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-cyan.svg)](LICENSE.txt)
[![Next.js 15](https://img.shields.io/badge/Next.js-15-black.svg)](https://nextjs.org/)

**Synapse OS** is an open-source, web-native AI Operating System built with Next.js 15, React 19, Tailwind CSS v4, Cloud Firestore, and PostgreSQL (`pgvector`). It combines a responsive desktop/mobile window manager with executive finance tools, hybrid RAG knowledge retrieval, and a modular **Skills Studio**.

## Key Capabilities

- **Web-Native & Mobile-Optimized Shell**: Draggable desktop windows (`Cmd/Ctrl + Space` launcher), edge-to-edge mobile sheets, PWA manifest & service worker, and keyboard-accessible focus states.
- **Synapse Skills Studio**: Enable, author, execute, and export (`SKILL.md`) modular agent skills (`/audit`, `/forecast`, `/tax-check`, `/vendor-brief`, `/research`, `/triage`).
- **Executive & Productivity Apps**: Dashboard, SpendSense, PredictiveAR, TaxPilot, VendorIQ, InvestIQ, FP&A Studio, Mail, Calendar, Notes, Terminal, File Explorer, Knowledge Base, and Velyra AI.
- **Production Security**: `zod`-validated server actions, safe recursive-descent math parsing (no `eval`), parameterized SQL with column allowlists, CSRF-protected OAuth, HTTP security headers, and org-scoped Firestore RBAC rules.

## Quick Start

```bash
git clone https://github.com/Skeletor-Pirate/Synapsev1.1.1.git
cd Synapsev1.1.1
npm ci
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. See [`.env.example`](.env.example) for required and optional API keys.

## Verification

```bash
npx tsc --noEmit
npm run lint
npm run build
```

## Documentation

- [Architecture Overview](docs/ARCHITECTURE.md)
- [Skills System](docs/SKILLS.md)
- [Wiki Home](docs/wiki/Home.md)
- [Security Policy](SECURITY.md)
- [Contributing Guide](CONTRIBUTING.md)
- [Code of Conduct](CODE_OF_CONDUCT.md)
- [Changelog](CHANGELOG.md)

## Deployment

Synapse OS uses Next.js Server Actions and API Routes. Deploy to **Vercel**, **Netlify**, or any Node.js 20+ host (static-only hosts like GitHub Pages are not supported). Set your environment variables from `.env.example` in your hosting provider's dashboard before deploying.
