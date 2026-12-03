# Security

- **API Keys**: Server-side only in `.env.local`.
- **Ephemeral Voice Tokens**: 5-minute HS256 tokens via `POST /api/voice/token`.
- **Liveness & RBAC**: PCM16 liveness gate + role-based permissions (`admin`, `cfo`, `analyst`, `viewer`).
- **CI Guardrails**: CodeQL (`security-extended`), Dependabot, pre-commit secret hook, and CI secret-scan.
