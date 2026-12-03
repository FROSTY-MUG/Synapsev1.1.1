import { NextRequest, NextResponse } from 'next/server';
import { getLiveQuote } from '@/lib/market/providers';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const symbol = searchParams.get('symbol');
  const symbolsParam = searchParams.get('symbols');

  try {
    if (symbolsParam) {
      const symbols = symbolsParam
        .split(',')
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean)
        .slice(0, 20);

      const quotes = await Promise.all(
        symbols.map(async (sym) => {
          try {
            return await getLiveQuote(sym);
          } catch {
            return null;
          }
        })
      );

      return NextResponse.json({
        quotes: quotes.filter(Boolean),
        asOf: new Date().toISOString(),
      });
    }

    if (!symbol) {
      return NextResponse.json(
        { error: 'MISSING_SYMBOL', message: 'Provide ?symbol=AAPL or ?symbols=AAPL,MSFT' },
        { status: 400 }
      );
    }

    const quote = await getLiveQuote(symbol);
    return NextResponse.json(quote);
  } catch (error: any) {
    return NextResponse.json(
      { error: 'MARKET_DATA_UNAVAILABLE', message: error?.message || 'Unable to fetch quote' },
      { status: 502 }
    );
  }
}
