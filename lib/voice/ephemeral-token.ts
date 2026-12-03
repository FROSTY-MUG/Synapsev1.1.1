import crypto from 'crypto';
import type { RoleName } from '@/lib/auth/rbac';

export interface EphemeralTokenPayload {
  sub: string;
  role: RoleName;
  jti: string;
  iat: number;
  exp: number;
  scope: 'voice:live';
}

const DEFAULT_TTL_SECONDS = 300; // 5 minutes

function getSigningSecret(): string {
  const secret = process.env.VOICE_TOKEN_SECRET || process.env.GEMINI_API_KEY;
  if (secret) return secret;
  if (process.env.NODE_ENV === 'test') {
    return 'synapse-test-ephemeral-secret-key';
  }
  throw new Error('VOICE_TOKEN_SECRET or GEMINI_API_KEY must be configured on the server.');
}

function base64UrlEncode(input: Buffer | string): string {
  const buf = typeof input === 'string' ? Buffer.from(input, 'utf8') : input;
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecode(input: string): string {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((input.length + 3) % 4);
  return Buffer.from(padded, 'base64').toString('utf8');
}

export function createEphemeralVoiceToken(
  userId: string,
  role: RoleName = 'admin',
  ttlSeconds = DEFAULT_TTL_SECONDS
): { token: string; expiresAt: number; payload: EphemeralTokenPayload } {
  const now = Math.floor(Date.now() / 1000);
  const payload: EphemeralTokenPayload = {
    sub: userId,
    role,
    jti: crypto.randomUUID(),
    iat: now,
    exp: now + ttlSeconds,
    scope: 'voice:live',
  };

  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'SYNAPSE-VOICE' }));
  const body = base64UrlEncode(JSON.stringify(payload));
  const signature = crypto
    .createHmac('sha256', getSigningSecret())
    .update(`${header}.${body}`)
    .digest();

  const token = `${header}.${body}.${base64UrlEncode(signature)}`;
  return { token, expiresAt: payload.exp * 1000, payload };
}

export function verifyEphemeralVoiceToken(token: string): EphemeralTokenPayload {
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('INVALID_TOKEN_FORMAT');
  }
  const [header, body, sig] = parts;
  const expectedSig = base64UrlEncode(
    crypto.createHmac('sha256', getSigningSecret()).update(`${header}.${body}`).digest()
  );

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    throw new Error('INVALID_TOKEN_SIGNATURE');
  }

  const payload = JSON.parse(base64UrlDecode(body)) as EphemeralTokenPayload;
  const now = Math.floor(Date.now() / 1000);
  if (payload.exp <= now) {
    throw new Error('TOKEN_EXPIRED');
  }
  if (payload.scope !== 'voice:live') {
    throw new Error('INVALID_TOKEN_SCOPE');
  }
  return payload;
}
