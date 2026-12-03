import { describe, it, expect, afterEach } from 'vitest';
import http from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import { attachVoiceWebSocketServer } from '@/lib/voice/ws-server';
import { createEphemeralVoiceToken } from '@/lib/voice/ephemeral-token';
import { GET as getQuoteRoute } from '@/app/api/market/quote/route';
import { GET as getQBurnsRoute } from '@/app/api/finance/qburns/route';
import { NextRequest } from 'next/server';

function createNaturalSpeechPcm16Base64(): string {
  const samples = new Int16Array(1600); // 100ms at 16kHz
  for (let i = 0; i < samples.length; i++) {
    // Modulated speech-like waveform
    const env = Math.sin((i / samples.length) * Math.PI);
    samples[i] = Math.round(env * 8000 * Math.sin(2 * Math.PI * 220 * (i / 16000)));
  }
  return Buffer.from(samples.buffer).toString('base64');
}

describe('Voice WebSocket Handshake & Liveness Integration', () => {
  let server: http.Server | null = null;

  afterEach(async () => {
    if (server) {
      await new Promise<void>((resolve) => server!.close(() => resolve()));
      server = null;
    }
  });

  it('rejects unauthenticated WebSocket connections', async () => {
    server = http.createServer();
    const wss = new WebSocketServer({ server });
    attachVoiceWebSocketServer(wss);

    await new Promise<void>((resolve) => server!.listen(0, resolve));
    const port = (server.address() as any).port;

    const closeCode = await new Promise<number>((resolve) => {
      const ws = new WebSocket(`ws://127.0.0.1:${port}/api/voice/ws`);
      ws.on('close', (code) => resolve(code));
    });

    expect(closeCode).toBe(4001);
  });

  it('authenticates with ephemeral token, verifies liveness, and routes command', async () => {
    server = http.createServer();
    const wss = new WebSocketServer({ server });
    attachVoiceWebSocketServer(wss, {
      fetchModuleData: async (mod) => {
        if (mod === 'qburns') return { monthlyBurn: 25000, runwayMonths: 14 };
        return {};
      },
    });

    await new Promise<void>((resolve) => server!.listen(0, resolve));
    const port = (server.address() as any).port;
    const { token } = createEphemeralVoiceToken('master-admin', 'admin');

    const messages: any[] = [];
    await new Promise<void>((resolve, reject) => {
      const ws = new WebSocket(`ws://127.0.0.1:${port}/api/voice/ws?token=${token}`);
      ws.on('error', reject);
      ws.on('message', (data) => {
        const parsed = JSON.parse(data.toString());
        messages.push(parsed);

        if (parsed.type === 'session_ready') {
          ws.send(JSON.stringify({ type: 'audio_chunk', audioBase64: createNaturalSpeechPcm16Base64() }));
        } else if (parsed.type === 'liveness') {
          ws.send(JSON.stringify({ type: 'transcript', transcript: 'show my cash burn' }));
        } else if (parsed.type === 'command_result') {
          ws.close();
          resolve();
        }
      });
    });

    const livenessMsg = messages.find((m) => m.type === 'liveness');
    const cmdMsg = messages.find((m) => m.type === 'command_result');

    expect(livenessMsg?.isLive).toBe(true);
    expect(cmdMsg?.module).toBe('qburns');
    expect(cmdMsg?.spokenResponse).toContain('14 months of runway');
  });
});

describe('Live Data API Endpoints Integration', () => {
  it('GET /api/market/quote returns 400 when symbol is missing', async () => {
    const req = new NextRequest('http://localhost:3000/api/market/quote');
    const res = await getQuoteRoute(req);
    expect(res.status).toBe(400);
  });

  it('GET /api/finance/qburns returns live runway calculation', async () => {
    const req = new NextRequest('http://localhost:3000/api/finance/qburns?userId=master-admin');
    const res = await getQBurnsRoute(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(typeof body.monthlyBurn).toBe('number');
    expect(typeof body.runwayMonths).toBe('number');
    expect(body.asOf).toBeTruthy();
  });
});
