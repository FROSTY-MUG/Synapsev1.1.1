import { NextRequest, NextResponse } from 'next/server';
import { getCashAccounts, getCashTransactions } from '@/lib/finance/repository';
import { calculateQBurns } from '@/lib/finance/calculations';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get('userId') || 'master-admin';

  try {
    const [accounts, transactions] = await Promise.all([
      getCashAccounts(userId),
      getCashTransactions(userId),
    ]);

    const totalCash = accounts.reduce((sum, a) => sum + Number(a.balance), 0);
    const forecast = calculateQBurns(transactions, totalCash);

    return NextResponse.json({
      ...forecast,
      transactionCount: transactions.length,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: 'QBURNS_ERROR', message: error?.message || 'Failed to compute QBurns runway' },
      { status: 500 }
    );
  }
}
