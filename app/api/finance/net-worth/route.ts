import { NextRequest, NextResponse } from 'next/server';
import { getTrackedHoldings, getCashAccounts } from '@/lib/finance/repository';
import { getLiveQuote } from '@/lib/market/providers';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get('userId') || 'master-admin';

  try {
    const [holdings, cashAccounts] = await Promise.all([
      getTrackedHoldings(userId),
      getCashAccounts(userId),
    ]);

    const valuedHoldings = await Promise.all(
      holdings.map(async (h) => {
        try {
          const quote = await getLiveQuote(h.symbol);
          return {
            symbol: h.symbol,
            shares: h.shares,
            avgCost: h.avgCost,
            livePrice: quote.price,
            marketValue: Number((h.shares * quote.price).toFixed(2)),
            changePercent: quote.changePercent,
            provider: quote.provider,
            isStale: quote.isStale,
          };
        } catch {
          return {
            symbol: h.symbol,
            shares: h.shares,
            avgCost: h.avgCost,
            livePrice: h.avgCost,
            marketValue: Number((h.shares * h.avgCost).toFixed(2)),
            changePercent: 0,
            provider: 'cost_basis_fallback' as const,
            isStale: true,
          };
        }
      })
    );

    const totalInvestments = valuedHoldings.reduce((sum, h) => sum + h.marketValue, 0);
    const totalCash = cashAccounts.reduce((sum, a) => sum + Number(a.balance), 0);
    const netWorth = Number((totalInvestments + totalCash).toFixed(2));

    return NextResponse.json({
      netWorth,
      totalInvestments: Number(totalInvestments.toFixed(2)),
      totalCash: Number(totalCash.toFixed(2)),
      holdings: valuedHoldings,
      cashAccounts,
      asOf: new Date().toISOString(),
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: 'NET_WORTH_ERROR', message: error?.message || 'Failed to consolidate net worth' },
      { status: 500 }
    );
  }
}
