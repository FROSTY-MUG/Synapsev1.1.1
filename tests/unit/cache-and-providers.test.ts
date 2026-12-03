import { describe, it, expect, beforeEach } from 'vitest';
import { LRUCache } from '@/lib/cache/lru-cache';
import { getLiveQuote, quoteCache, type HttpFetcher } from '@/lib/market/providers';

describe('LRUCache TTL & eviction', () => {
  it('returns cached value before TTL and expires after TTL', () => {
    const cache = new LRUCache<string>(2, 1000);
    cache.set('AAPL', '225.00', 1000, 100);
    expect(cache.get('AAPL', 500)).toBe('225.00');
    expect(cache.get('AAPL', 1200)).toBeUndefined();
    const stale = cache.getStale('AAPL');
    expect(stale?.value).toBe('225.00');
  });

  it('evicts least recently used entry when capacity is exceeded', () => {
    const cache = new LRUCache<number>(2, 60_000);
    cache.set('A', 1);
    cache.set('B', 2);
    cache.get('A'); // A is now most recently used
    cache.set('C', 3); // B should be evicted
    expect(cache.get('B')).toBeUndefined();
    expect(cache.get('A')).toBe(1);
    expect(cache.get('C')).toBe(3);
  });
});

describe('Market Data Provider Fallback Chain', () => {
  beforeEach(() => {
    quoteCache.clear();
    process.env.ALPHA_VANTAGE_API_KEY = 'test-av-key';
    process.env.FINNHUB_API_KEY = 'test-fh-key';
  });

  it('uses Yahoo Finance as primary provider', async () => {
    const fetcher: HttpFetcher = {
      get: async <T = any>() => ({
        data: {
          chart: {
            result: [{ meta: { regularMarketPrice: 230.5, chartPreviousClose: 228.0, currency: 'USD' } }],
          },
        } as T,
      }),
    };

    const quote = await getLiveQuote('AAPL', fetcher);
    expect(quote.provider).toBe('yahoo');
    expect(quote.price).toBe(230.5);
    expect(quote.isStale).toBe(false);
  });

  it('falls back to Alpha Vantage then Finnhub when upstream fails', async () => {
    const fetcher: HttpFetcher = {
      get: async <T = any>(url: string) => {
        const host = new URL(url).hostname;
        if (host.endsWith('yahoo.com')) throw new Error('Yahoo 429');
        if (host.endsWith('alphavantage.co')) throw new Error('AV 429');
        if (host.endsWith('finnhub.io')) {
          return { data: { c: 415.2, d: 3.1, dp: 0.75 } as T };
        }
        throw new Error('Unexpected URL');
      },
    };

    const quote = await getLiveQuote('MSFT', fetcher);
    expect(quote.provider).toBe('finnhub');
    expect(quote.price).toBe(415.2);
  });

  it('falls back to stale cache when all providers fail', async () => {
    quoteCache.set(
      'NVDA',
      {
        symbol: 'NVDA',
        price: 135.0,
        change: 1.0,
        changePercent: 0.75,
        currency: 'USD',
        provider: 'yahoo',
        asOf: new Date(Date.now() - 120_000).toISOString(),
        isStale: false,
      },
      1 // 1ms TTL so it is immediately expired
    );

    // Wait 5ms to ensure expiration
    await new Promise((r) => setTimeout(r, 5));

    const failingFetcher: HttpFetcher = {
      get: async () => {
        throw new Error('Network down');
      },
    };

    const quote = await getLiveQuote('NVDA', failingFetcher);
    expect(quote.provider).toBe('cache');
    expect(quote.isStale).toBe(true);
    expect(quote.price).toBe(135.0);
  });
});
