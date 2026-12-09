# Security Model

## 1. Firestore RBAC (`firestore.rules`)
- Users cannot self-assign `role: 'admin'` on account creation.
- Role and `orgId` mutations require admin privileges.
- All financial collections (`transactions`, `invoices`, `forecasts`, `vendor_contracts`, `investments`, `alerts`, `tax_filings`) enforce `isAuthenticated()` and `isOrgMember(...)`.

## 2. Safe Expression Evaluation
- `app/actions/tools.ts` and `components/apps/Calculator.tsx` use a strict recursive-descent arithmetic parser. `eval()` and `new Function()` are banned.

## 3. SQL & TLS Hygiene
- `lib/data-layer/analytics/columnar.ts` validates `dimension` against an explicit `ALLOWED_DIMENSIONS` allowlist and uses parameterized queries (`$1`).
- `lib/pg.ts` and `lib/data-layer/storage/postgres.ts` verify TLS certificates in production by default.

## 4. OAuth 2.0 CSRF & Origin Protection
- Spotify OAuth generates a 128-bit cryptographic `state` token stored in an `HttpOnly`, `SameSite=Lax` cookie and verified in the callback.
- `window.opener.postMessage` restricts `targetOrigin` to `window.location.origin`.
