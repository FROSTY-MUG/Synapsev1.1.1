import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { join } from 'path';

describe('Security: Spotify OAuth Hardening', () => {
  it('url/route.ts uses crypto.randomBytes for state and sets httpOnly CSRF cookie', () => {
    const src = readFileSync(join(process.cwd(), 'app/api/auth/spotify/url/route.ts'), 'utf-8');
    expect(src).not.toMatch(/Math\.random\(\)/);
    expect(src).toMatch(/crypto\.randomBytes/);
    expect(src).toMatch(/spotify_oauth_state/);
    expect(src).toMatch(/httpOnly:\s*true/);
  });

  it('callback/route.ts verifies state cookie, uses JSON.stringify, and targets window.location.origin', () => {
    const src = readFileSync(join(process.cwd(), 'app/api/auth/spotify/callback/route.ts'), 'utf-8');
    expect(src).toMatch(/spotify_oauth_state/);
    expect(src).toMatch(/JSON\.stringify/);
    expect(src).toMatch(/postMessage\([^,]+,\s*window\.location\.origin\)/);
    expect(src).not.toMatch(/postMessage\([^,]+,\s*'\*'\)/);
  });
});
