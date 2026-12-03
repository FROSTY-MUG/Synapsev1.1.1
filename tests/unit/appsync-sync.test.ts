import { describe, it, expect, beforeEach } from 'vitest';
import { AppSyncRealtimeClient, getRealtimeProvider } from '@/lib/realtime/appsync-client';

describe('AppSync Real-Time Sync (Feature-Flagged)', () => {
  beforeEach(() => {
    delete process.env.NEXT_PUBLIC_REALTIME_PROVIDER;
  });

  it('defaults to websocket when NEXT_PUBLIC_REALTIME_PROVIDER is unset', () => {
    expect(getRealtimeProvider()).toBe('websocket');
  });

  it('selects appsync when NEXT_PUBLIC_REALTIME_PROVIDER=appsync', () => {
    process.env.NEXT_PUBLIC_REALTIME_PROVIDER = 'appsync';
    expect(getRealtimeProvider()).toBe('appsync');
  });

  it('dispatches onPositionChanged and onTransactionCreated subscriptions in mock mode', async () => {
    const client = new AppSyncRealtimeClient({ mockMode: true });
    const receivedPositions: any[] = [];
    const receivedTxs: any[] = [];

    const unsubPos = client.subscribe('onPositionChanged', (event) => receivedPositions.push(event));
    const unsubTx = client.subscribe('onTransactionCreated', (event) => receivedTxs.push(event));

    await client.publishPositionChange({ symbol: 'NVDA', shares: 60, marketValue: 8100 });
    await client.publishTransactionCreated({ id: 'tx-1', amount: -12000, category: 'Cloud' });

    expect(receivedPositions).toHaveLength(1);
    expect(receivedPositions[0].symbol).toBe('NVDA');
    expect(receivedTxs).toHaveLength(1);
    expect(receivedTxs[0].id).toBe('tx-1');

    unsubPos();
    unsubTx();
  });
});
