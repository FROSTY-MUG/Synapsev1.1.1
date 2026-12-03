import { query } from '@/lib/pg';
import type { CashTransaction } from '@/lib/finance/calculations';

export interface PortfolioHolding {
  symbol: string;
  shares: number;
  avgCost: number;
}

export interface CashAccount {
  id: string;
  name: string;
  balance: number;
  currency: string;
}

const DEFAULT_HOLDINGS: PortfolioHolding[] = [
  { symbol: 'AAPL', shares: 45, avgCost: 185 },
  { symbol: 'MSFT', shares: 25, avgCost: 390 },
  { symbol: 'NVDA', shares: 60, avgCost: 110 },
  { symbol: 'GOOGL', shares: 30, avgCost: 155 },
];

const DEFAULT_CASH_ACCOUNTS: CashAccount[] = [
  { id: 'hdfc-corp', name: 'HDFC Corporate Treasury', balance: 450000, currency: 'USD' },
  { id: 'mercury-ops', name: 'Mercury Operating', balance: 185000, currency: 'USD' },
];

const DEFAULT_TRANSACTIONS: CashTransaction[] = [
  { amount: -42000, date: '2026-09-05', category: 'Payroll' },
  { amount: -14500, date: '2026-09-12', category: 'Cloud & AI Infra' },
  { amount: 31000, date: '2026-09-20', category: 'Enterprise ARR' },
  { amount: -43500, date: '2026-10-05', category: 'Payroll' },
  { amount: -15200, date: '2026-10-14', category: 'Cloud & AI Infra' },
  { amount: 34000, date: '2026-10-22', category: 'Enterprise ARR' },
];

export async function getTrackedHoldings(userId = 'master-admin'): Promise<PortfolioHolding[]> {
  if (!process.env.POSTGRES_URL) return DEFAULT_HOLDINGS;
  try {
    const res = await query(
      `SELECT symbol, shares, avg_cost AS "avgCost" FROM portfolio_holdings WHERE user_id = $1`,
      [userId]
    );
    return res.rows.length > 0 ? res.rows : DEFAULT_HOLDINGS;
  } catch {
    return DEFAULT_HOLDINGS;
  }
}

export async function getCashAccounts(userId = 'master-admin'): Promise<CashAccount[]> {
  if (!process.env.POSTGRES_URL) return DEFAULT_CASH_ACCOUNTS;
  try {
    const res = await query(
      `SELECT id, name, balance, currency FROM cash_accounts WHERE user_id = $1`,
      [userId]
    );
    return res.rows.length > 0 ? res.rows : DEFAULT_CASH_ACCOUNTS;
  } catch {
    return DEFAULT_CASH_ACCOUNTS;
  }
}

export async function getCashTransactions(userId = 'master-admin'): Promise<CashTransaction[]> {
  if (!process.env.POSTGRES_URL) return DEFAULT_TRANSACTIONS;
  try {
    const res = await query(
      `SELECT amount, occurred_at::text AS date, category FROM cash_transactions WHERE user_id = $1 ORDER BY occurred_at DESC LIMIT 120`,
      [userId]
    );
    return res.rows.length > 0 ? res.rows : DEFAULT_TRANSACTIONS;
  } catch {
    return DEFAULT_TRANSACTIONS;
  }
}
