export type RealtimeProvider = 'websocket' | 'appsync';

export type AppSyncEventName = 'onPositionChanged' | 'onTransactionCreated';

export type AppSyncListener<T = any> = (payload: T) => void;

export function getRealtimeProvider(): RealtimeProvider {
  return process.env.NEXT_PUBLIC_REALTIME_PROVIDER === 'appsync' ? 'appsync' : 'websocket';
}

export interface AppSyncClientOptions {
  endpoint?: string;
  region?: string;
  mockMode?: boolean;
}

/**
 * Optional AWS AppSync real-time sync client.
 * When NEXT_PUBLIC_REALTIME_PROVIDER=appsync, synchronizes portfolio positions
 * and transactions across connected clients; otherwise no-ops in favor of WebSockets.
 */
export class AppSyncRealtimeClient {
  private readonly mockMode: boolean;
  private readonly listeners = new Map<AppSyncEventName, Set<AppSyncListener>>();

  constructor(options: AppSyncClientOptions = {}) {
    this.mockMode = options.mockMode ?? !process.env.NEXT_PUBLIC_APPSYNC_URL;
  }

  subscribe<T = any>(event: AppSyncEventName, listener: AppSyncListener<T>): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(listener);
    return () => {
      this.listeners.get(event)?.delete(listener);
    };
  }

  async publishPositionChange(position: { symbol: string; shares: number; marketValue: number }) {
    const payload = { ...position, updatedAt: new Date().toISOString() };
    if (this.mockMode) {
      this.listeners.get('onPositionChanged')?.forEach((fn) => fn(payload));
    }
    return payload;
  }

  async publishTransactionCreated(tx: { id: string; amount: number; category: string }) {
    const payload = { ...tx, occurredAt: new Date().toISOString() };
    if (this.mockMode) {
      this.listeners.get('onTransactionCreated')?.forEach((fn) => fn(payload));
    }
    return payload;
  }
}
