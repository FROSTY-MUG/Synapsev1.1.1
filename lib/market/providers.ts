import axios from 'axios';
import { LRUCache } from '@/lib/cache/lru-cache';

export interface MarketQuote {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  currency: string;
  provider: 'yahoo' | 'alphavantage' | 'finnhub' | 'cache';
  asOf: string;
  isStale: boolean;
}

export interface HistoricalCandle {
  timestamp: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface MarketHistory {
  symbol: string;
  range: string;
  interval: string;
  candles: HistoricalCandle[];
  provider: 'yahoo' | 'alphavantage' | 'finnhub' | 'cache';
  asOf: string;
  isStale: boolean;
}

const QUOTE_TTL_MS = 60_000;
const HISTORY_TTL_MS = 60_000;

export const quoteCache = new LRUCache<MarketQuote>(256, QUOTE_TTL_MS);
export const historyCache = new LRUCache<MarketHistory>(128, HISTORY_TTL_MS);

export interface HttpFetcher {
  get: <T = any>(url: string, config?: Record<string, any>) => Promise<{ data: T }>;
}

const defaultFetcher: HttpFetcher = axios;

async function fetchYahooQuote(symbol: string, fetcher: HttpFetcher): Promise<MarketQuote> {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=2d`;
  const { data } = await fetcher.get(url, { timeout: 5000 });
  const meta = data?.chart?.result?.[0]?.meta;
  if (!meta || typeof meta.regularMarketPrice !== 'number') {
    throw new Error(`Yahoo Finance returned invalid quote for ${symbol}`);
  }
  const price = meta.regularMarketPrice;
  const prevClose = meta.chartPreviousClose ?? meta.previousClose ?? price;
  const change = price - prevClose;
  const changePercent = prevClose > 0 ? (change / prevClose) * 100 : 0;

  return {
    symbol: symbol.toUpperCase(),
    price: Number(price.toFixed(2)),
    change: Number(change.toFixed(2)),
    changePercent: Number(changePercent.toFixed(2)),
    currency: meta.currency || 'USD',
    provider: 'yahoo',
    asOf: new Date().toISOString(),
    isStale: false,
  };
}

async function fetchAlphaVantageQuote(symbol: string, fetcher: HttpFetcher): Promise<MarketQuote> {
  const apiKey = process.env.ALPHA_VANTAGE_API_KEY;
  if (!apiKey) throw new Error('ALPHA_VANTAGE_API_KEY not configured');
  const url = `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${encodeURIComponent(symbol)}&apikey=${apiKey}`;
  const { data } = await fetcher.get(url, { timeout: 5000 });
  const gq = data?.['Global Quote'];
  if (!gq || !gq['05. price']) {
    throw new Error(`Alpha Vantage returned invalid quote for ${symbol}`);
  }
  const price = parseFloat(gq['05. price']);
  const change = parseFloat(gq['09. change'] || '0');
  const changePercent = parseFloat((gq['10. change percent'] || '0').replace('%', ''));

  return {
    symbol: symbol.toUpperCase(),
    price: Number(price.toFixed(2)),
    change: Number(change.toFixed(2)),
    changePercent: Number(changePercent.toFixed(2)),
    currency: 'USD',
    provider: 'alphavantage',
    asOf: new Date().toISOString(),
    isStale: false,
  };
}

async function fetchFinnhubQuote(symbol: string, fetcher: HttpFetcher): Promise<MarketQuote> {
  const apiKey = process.env.FINNHUB_API_KEY;
  if (!apiKey) throw new Error('FINNHUB_API_KEY not configured');
  const url = `https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(symbol)}&token=${apiKey}`;
  const { data } = await fetcher.get(url, { timeout: 5000 });
  if (!data || typeof data.c !== 'number' || data.c === 0) {
    throw new Error(`Finnhub returned invalid quote for ${symbol}`);
  }
  return {
    symbol: symbol.toUpperCase(),
    price: Number(data.c.toFixed(2)),
    change: Number((data.d ?? 0).toFixed(2)),
    changePercent: Number((data.dp ?? 0).toFixed(2)),
    currency: 'USD',
    provider: 'finnhub',
    asOf: new Date().toISOString(),
    isStale: false,
  };
}

/**
 * Fetches a live stock quote using Yahoo Finance (primary) -> Alpha Vantage -> Finnhub -> Stale Cache.
 */
export async function getLiveQuote(
  symbol: string,
  fetcher: HttpFetcher = defaultFetcher
): Promise<MarketQuote> {
  const key = symbol.toUpperCase().trim();
  const cached = quoteCache.get(key);
  if (cached) return cached;

  const providers = [fetchYahooQuote, fetchAlphaVantageQuote, fetchFinnhubQuote];
  for (const providerFn of providers) {
    try {
      const quote = await providerFn(key, fetcher);
      quoteCache.set(key, quote);
      return quote;
    } catch {
      // Fall through to next provider
    }
  }

  const stale = quoteCache.getStale(key);
  if (stale) {
    return {
      ...stale.value,
      provider: 'cache',
      asOf: new Date(stale.asOf).toISOString(),
      isStale: true,
    };
  }

  throw new Error(`ALL_PROVIDERS_FAILED: Unable to fetch quote for ${key}`);
}

/**
 * Fetches historical/intraday candles from Yahoo Finance with 60s LRU cache & stale fallback.
 */
export async function getHistoricalCandles(
  symbol: string,
  range = '1mo',
  interval = '1d',
  fetcher: HttpFetcher = defaultFetcher
): Promise<MarketHistory> {
  const key = `${symbol.toUpperCase().trim()}:${range}:${interval}`;
  const cached = historyCache.get(key);
  if (cached) return cached;

  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=${encodeURIComponent(range)}&interval=${encodeURIComponent(interval)}`;
    const { data } = await fetcher.get(url, { timeout: 5000 });
    const result = data?.chart?.result?.[0];
    const timestamps: number[] = result?.timestamp || [];
    const quote = result?.indicators?.quote?.[0] || {};

    const candles: HistoricalCandle[] = timestamps
      .map((ts, i) => ({
        timestamp: new Date(ts * 1000).toISOString(),
        open: Number((quote.open?.[i] ?? 0).toFixed(2)),
        high: Number((quote.high?.[i] ?? 0).toFixed(2)),
        low: Number((quote.low?.[i] ?? 0).toFixed(2)),
        close: Number((quote.close?.[i] ?? 0).toFixed(2)),
        volume: quote.volume?.[i] ?? 0,
      }))
      .filter((c) => c.close > 0);

    const history: MarketHistory = {
      symbol: symbol.toUpperCase().trim(),
      range,
      interval,
      candles,
      provider: 'yahoo',
      asOf: new Date().toISOString(),
      isStale: false,
    };
    historyCache.set(key, history);
    return history;
  } catch {
    const stale = historyCache.getStale(key);
    if (stale) {
      return {
        ...stale.value,
        provider: 'cache',
        asOf: new Date(stale.asOf).toISOString(),
        isStale: true,
      };
    }
    throw new Error(`HISTORY_FETCH_FAILED: Unable to fetch historical candles for ${symbol}`);
  }
}
