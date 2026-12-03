# Security Policy & Architecture

## Supported Versions

| Version | Supported |
| :--- | :--- |
| `1.2.x` (Current) | ✅ Yes |
| `1.1.1` (FinCortex Release) | ⚠️ Security fixes only |
| `< 1.1.0` | ❌ No |

## Reporting a Vulnerability

1. Go to the **Security** tab on GitHub → **Report a vulnerability**.
2. **Response Timeline**: Acknowledgement within **48 hours**; critical fixes within **7 days**.

## Multi-Layer Authentication & RBAC
- **OAuth & Identity**: Google OAuth and Apple Sign-In via Firebase Auth.
- **Voice Liveness (`lib/voice/liveness.ts`)**: Evaluates PCM16 RMS energy, zero-crossing rate, and dynamic range to reject silence, synthetic tones, and replay attacks.
- **Ephemeral Voice Tokens (`lib/voice/ephemeral-token.ts`)**: Short-lived (5-minute) HS256 tokens issued by `POST /api/voice/token`.
- **RBAC (`lib/auth/rbac.ts`)**: Roles (`admin`, `cfo`, `analyst`, `viewer`) with granular permissions and audit logging (`lib/audit.ts`).

## API-Key & Secret Management Policy
- **Server-Side Only**: All provider keys live in `.env.local` (gitignored); `.env.example` contains only empty keys.
- **Pre-Commit & CI Guardrails**: `.git/hooks/pre-commit` and `.github/workflows/codeql.yml` (`secret-scan`) block secret patterns.
- **Rotation Procedure**: Revoke compromised key → issue new key → update `.env.local` → purge git history with `git filter-repo`.

## Enabling GitHub Security Controls
- **Secret Scanning & Push Protection**: `Settings → Code security → Secret scanning → Enable` + `Push protection → Enable`
  ```bash
  gh api -X PATCH repos/FROSTY-MUG/Synapsev1.1.1 \
    -f security_and_analysis[secret_scanning][status]=enabled \
    -f security_and_analysis[secret_scanning_push_protection][status]=enabled
  ```
- **Dependabot Alerts & Security Updates**: `Settings → Code security → Dependabot alerts → Enable` and `Dependabot security updates → Enable`.
