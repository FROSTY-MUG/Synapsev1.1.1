import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { join } from 'path';
import { AnalyticsLayer } from '@/lib/data-layer/analytics/columnar';

describe('Security: SQL Injection & TLS Verification', () => {
  it('AnalyticsLayer.getAggregatedSpend rejects arbitrary SQL injection in dimension', async () => {
    const analytics = new AnalyticsLayer();
    await expect(
      analytics.getAggregatedSpend('category; DROP TABLE transactions; --', 'month')
    ).rejects.toThrow(/Invalid analytics dimension/);
  });

  it('lib/pg.ts enables TLS rejectUnauthorized by default', () => {
    const src = readFileSync(join(process.cwd(), 'lib/pg.ts'), 'utf-8');
    expect(src).not.toMatch(/rejectUnauthorized:\s*false/);
    expect(src).toMatch(/POSTGRES_SSL_REJECT_UNAUTHORIZED\s*!==\s*['"]false['"]/);
  });

  it('lib/data-layer/storage/postgres.ts enables TLS rejectUnauthorized by default', () => {
    const src = readFileSync(join(process.cwd(), 'lib/data-layer/storage/postgres.ts'), 'utf-8');
    expect(src).not.toMatch(/rejectUnauthorized:\s*false/);
    expect(src).toMatch(/POSTGRES_SSL_REJECT_UNAUTHORIZED\s*!==\s*['"]false['"]/);
  });
});
