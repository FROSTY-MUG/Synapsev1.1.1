import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';

describe('Security: Firestore Rules & Env Hygiene', () => {
  it('firestore.rules enforces org-scoped RBAC and has no open allow read, write: if true', () => {
    const rules = readFileSync(join(process.cwd(), 'firestore.rules'), 'utf-8');
    expect(rules).not.toMatch(/allow\s+read,\s*write:\s*if\s+true/);
    expect(rules).toMatch(/isOrgMember|hasOrgRole|isSignedIn/);
  });

  it('.env.example contains no hardcoded API keys or secrets', () => {
    const envExample = readFileSync(join(process.cwd(), '.env.example'), 'utf-8');
    expect(envExample).not.toMatch(/AIza[0-9A-Za-z_-]{20,}/);
    expect(envExample).not.toMatch(/sk-[0-9A-Za-z]{20,}/);
    expect(envExample).not.toMatch(/re_[0-9A-Za-z]{10,}/);
  });

  it('unauthenticated test endpoint app/actions/test.ts is removed', () => {
    expect(existsSync(join(process.cwd(), 'app/actions/test.ts'))).toBe(false);
  });
});
