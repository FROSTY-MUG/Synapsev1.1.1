import { NextRequest, NextResponse } from 'next/server';
import { getHistoricalCandles } from '@/lib/market/providers';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const symbol = searchParams.get('symbol');
  const range = searchParams.get('range') || '1mo';
  const interval = searchParams.get('interval') || '1d';

  if (!symbol) {
    return NextResponse.json(
      { error: 'MISSING_SYMBOL', message: 'Query parameter ?symbol=AAPL is required' },
      { status: 400 }
    );
  }

  try {
    const history = await getHistoricalCandles(symbol, range, interval);
    return NextResponse.json(history);
  } catch (error: any) {
    return NextResponse.json(
      { error: 'HISTORY_UNAVAILABLE', message: error?.message || 'Unable to fetch historical candles' },
      { status: 502 }
    );
  }
}
