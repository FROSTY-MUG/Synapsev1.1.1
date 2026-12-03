import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { join } from 'path';

describe('Security: Server Actions Zod Validation & HTML Escaping', () => {
  it('invite.ts uses zod and escapes HTML', () => {
    const src = readFileSync(join(process.cwd(), 'app/actions/invite.ts'), 'utf-8');
    expect(src).toMatch(/from\s+['"]zod['"]/);
    expect(src).toMatch(/escapeHtml/);
  });

  it('mail.ts uses zod for email validation', () => {
    const src = readFileSync(join(process.cwd(), 'app/actions/mail.ts'), 'utf-8');
    expect(src).toMatch(/from\s+['"]zod['"]/);
  });

  it('stocks.ts uses zod to validate ticker symbols', () => {
    const src = readFileSync(join(process.cwd(), 'app/actions/stocks.ts'), 'utf-8');
    expect(src).toMatch(/from\s+['"]zod['"]/);
  });

  it('tools-server.ts uses zod for input validation', () => {
    const src = readFileSync(join(process.cwd(), 'app/actions/tools-server.ts'), 'utf-8');
    expect(src).toMatch(/from\s+['"]zod['"]/);
  });
});
