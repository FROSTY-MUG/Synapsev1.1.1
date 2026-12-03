import { describe, it, expect } from 'vitest';
import { calculateQBurns, calculateInvestIQ } from '@/lib/finance/calculations';
import { RBACManager } from '@/lib/auth/rbac';

describe('QBurns Burn-Rate & Runway', () => {
  it('computes monthly burn, net burn, and runway months', () => {
    const txs = [
      { amount: -50000, date: '2026-09-01' },
      { amount: 20000, date: '2026-09-15' },
      { amount: -50000, date: '2026-10-01' },
      { amount: 20000, date: '2026-10-15' },
    ];
    const forecast = calculateQBurns(txs, 300000);
    expect(forecast.monthlyBurn).toBe(50000);
    expect(forecast.monthlyInflow).toBe(20000);
    expect(forecast.netMonthlyBurn).toBe(30000);
    expect(forecast.runwayMonths).toBe(10);
    expect(forecast.status).toBe('caution');
  });
});

describe('InvestIQ Scoring', () => {
  it('computes a valid 0-100 score and grade from live holdings', () => {
    const holdings = [
      { symbol: 'AAPL', shares: 10, livePrice: 220, marketValue: 2200, changePercent: 1.5 },
      { symbol: 'MSFT', shares: 5, livePrice: 420, marketValue: 2100, changePercent: 0.8 },
      { symbol: 'NVDA', shares: 15, livePrice: 140, marketValue: 2100, changePercent: 2.1 },
    ];
    const res = calculateInvestIQ(holdings, 1500);
    expect(res.score).toBeGreaterThanOrEqual(60);
    expect(res.score).toBeLessThanOrEqual(100);
    expect(['A+', 'A', 'B', 'C', 'D']).toContain(res.grade);
  });
});

describe('RBAC Permission Checks', () => {
  it('enforces role permissions and supports dynamic role registration', () => {
    const manager = new RBACManager();
    expect(manager.hasPermission('admin', 'voice:sensitive')).toBe(true);
    expect(manager.hasPermission('viewer', 'voice:sensitive')).toBe(false);
    expect(() => manager.requirePermission('viewer', 'finance:write')).toThrow(/RBAC_DENIED/);

    manager.registerRole('auditor', ['audit:read', 'finance:read']);
    expect(manager.hasPermission('auditor', 'audit:read')).toBe(true);
    expect(manager.hasPermission('auditor', 'finance:write')).toBe(false);
  });
});
