import { NextRequest, NextResponse } from 'next/server';
import { getTrackedHoldings, getCashAccounts } from '@/lib/finance/repository';
import { getLiveQuote } from '@/lib/market/providers';
import { calculateInvestIQ, type HoldingValuation } from '@/lib/finance/calculations';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get('userId') || 'master-admin';

  try {
    const [holdings, cashAccounts] = await Promise.all([
      getTrackedHoldings(userId),
      getCashAccounts(userId),
    ]);

    const valuedHoldings: HoldingValuation[] = await Promise.all(
      holdings.map(async (h) => {
        try {
          const quote = await getLiveQuote(h.symbol);
          return {
            symbol: h.symbol,
            shares: h.shares,
            livePrice: quote.price,
            marketValue: Number((h.shares * quote.price).toFixed(2)),
            changePercent: quote.changePercent,
          };
        } catch {
          return {
            symbol: h.symbol,
            shares: h.shares,
            livePrice: h.avgCost,
            marketValue: Number((h.shares * h.avgCost).toFixed(2)),
            changePercent: 0,
          };
        }
      })
    );

    const totalCash = cashAccounts.reduce((sum, a) => sum + Number(a.balance), 0);
    const result = calculateInvestIQ(valuedHoldings, totalCash);

    return NextResponse.json({
      ...result,
      holdings: valuedHoldings,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: 'INVEST_IQ_ERROR', message: error?.message || 'Failed to compute InvestIQ score' },
      { status: 500 }
    );
  }
}
