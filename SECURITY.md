# Security Policy

## Supported Versions

| Version | Supported |
| :--- | :--- |
| `1.2.x` (Current) | ✅ Yes |
| `1.1.1` (FinCortex Release) | ⚠️ Security fixes only |
| `< 1.1.0` | ❌ No |

## Reporting a Vulnerability

Please **do not** open a public GitHub issue for security vulnerabilities.

1. Navigate to the repository's **Security** tab on GitHub.
2. Click **Report a vulnerability** (GitHub Private Vulnerability Reporting).
3. Include steps to reproduce, affected files/endpoints, and potential impact.

### Response Timeline
- **Acknowledgement**: Within **48 hours**.
- **Critical Severity Fix**: Within **7 days**.
- **Standard Severity Fix**: Within **14–30 days**.

## API-Key & Secret Management Policy

1. **Server-Side Only**: `GEMINI_API_KEY`, `VOICE_TOKEN_SECRET`, `ALPHA_VANTAGE_API_KEY`, `FINNHUB_API_KEY`, and `POSTGRES_URL` must **never** be prefixed with `NEXT_PUBLIC_` or exposed in client bundles.
2. **Ephemeral Tokens**: Browser voice sessions authenticate via short-lived (5-minute) HMAC-SHA256 tokens issued by `POST /api/voice/token`.
3. **Local Environment**: Store secrets in `.env.local` (ignored by `.gitignore`). `.env.example` must contain only empty variable names.
4. **Pre-Commit & CI Guardrails**: `.git/hooks/pre-commit` and `.github/workflows/codeql.yml` (`secret-scan` job) block commits/PRs containing secret patterns.
5. **Leak Rotation Procedure**: Immediately revoke the compromised key at the provider, generate a new key, update `.env.local` and deployment secrets, and purge the leaked key from git history using `git filter-repo`.

## Enabling GitHub Security Controls

- **Secret Scanning & Push Protection**:
  `Settings → Code security → Secret scanning → Enable` and `Push protection → Enable`
  (or via GitHub CLI: `gh api -X PATCH repos/FROSTY-MUG/Synapsev1.1.1 -f security_and_analysis[secret_scanning][status]=enabled -f security_and_analysis[secret_scanning_push_protection][status]=enabled`).
- **Dependabot Alerts & Security Updates**:
  `Settings → Code security → Dependabot alerts → Enable` and `Dependabot security updates → Enable`.

## Known Accepted Risks
- `postcss <= 8.5.22` (High, transitive via Next.js CSS pipeline): No non-breaking upstream patch in `next@15.5.x`; mitigated by build-time-only execution (not exposed to untrusted runtime input).
- `firebase-tools` transitive advisories (Moderate, devDependency only): Used strictly for local/CLI deployment, never bundled in production runtime.

## Incident Record & Remediation
- **2026-12-03**: GitHub Secret Scanning flagged a Resend API key in `.env.example` (Alert #2) and a Google/Firebase API key in `firebase-applet-config.json` (Alert #1), alongside historical `.env.example` provider keys (`4DsJmji2...`, `AQ.Ab8RN6...`, `UN4L2PKG...`, `d78bpe1r...`, `f8a20895...`).
- **Remediation**: All keys were revoked at their providers, replaced with empty placeholders in `.env.example` and `firebase-applet-config.json`, purged from git history via `git filter-repo`, and guarded by `.git/hooks/pre-commit` + CI `secret-scan`.
- **Firebase Web Keys**: Standard Firebase web `apiKey` values are public by design and MUST be restricted by HTTP referrer and API restrictions in Google Cloud Console.
