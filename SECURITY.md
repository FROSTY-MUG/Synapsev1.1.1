# Security Policy

## Supported Versions

| Version | Supported |
| ------- | --------- |
| 1.2.x   | Yes       |
| < 1.2.0 | No        |

## Reporting a Vulnerability

Please **do not** open a public GitHub issue for security vulnerabilities.

1. Email security reports to the repository maintainers or use GitHub's **Private Vulnerability Reporting** ("Security" tab -> "Report a vulnerability").
2. Include steps to reproduce, affected files/endpoints, and potential impact.
3. We aim to acknowledge reports within 48 hours and release a fix as soon as verified.

## Security Architecture

- **No `eval` or `new Function`**: Arithmetic and tool evaluations use deterministic recursive-descent parsers.
- **SQL Injection Prevention**: All PostgreSQL queries use parameterized statements and strict column allowlists.
- **OAuth CSRF & Origin Safety**: Spotify OAuth uses cryptographically random `state` stored in `HttpOnly`, `SameSite=Lax` cookies and strict `window.location.origin` `postMessage` targets.
- **Input Validation**: Server actions and API routes validate payloads with `zod`.
- **Secrets Hygiene**: `.env*` files are gitignored; `.env.example` contains only empty placeholders.
- **HTTP Security Headers**: Configured in `next.config.ts` (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`).
