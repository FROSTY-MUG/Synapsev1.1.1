import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { join } from 'path';
import { calculate } from '@/app/actions/tools';

describe('Security: Safe Math Evaluation (no eval/Function)', () => {
  it('app/actions/tools.ts does not use eval or new Function', () => {
    const src = readFileSync(join(process.cwd(), 'app/actions/tools.ts'), 'utf-8');
    expect(src).not.toMatch(/\beval\s*\(/);
    expect(src).not.toMatch(/new\s+Function\s*\(/);
  });

  it('components/apps/Calculator.tsx does not use eval or new Function', () => {
    const src = readFileSync(join(process.cwd(), 'components/apps/Calculator.tsx'), 'utf-8');
    expect(src).not.toMatch(/\beval\s*\(/);
    expect(src).not.toMatch(/new\s+Function\s*\(/);
  });

  it('calculate() evaluates valid arithmetic expressions', async () => {
    const res = await calculate('2 + 3 * (4 - 1)');
    expect(res).toEqual({ expression: '2 + 3 * (4 - 1)', result: 11 });
  });

  it('calculate() rejects code injection and division by zero', async () => {
    const inj = await calculate('process.exit(1)');
    expect(inj).toHaveProperty('error');

    const div0 = await calculate('10 / 0');
    expect(div0).toHaveProperty('error');
  });
});
