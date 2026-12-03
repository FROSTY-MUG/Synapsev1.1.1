import { describe, it, expect } from 'vitest';
import { POST as issueToken } from '@/app/api/voice/token/route';
import { POST as voiceSession } from '@/app/api/voice/session/route';
import { NextRequest } from 'next/server';

function createNaturalSpeechPcm16Base64(): string {
  const samples = new Int16Array(1600);
  for (let i = 0; i < samples.length; i++) {
    const env = Math.sin((i / samples.length) * Math.PI);
    samples[i] = Math.round(env * 8000 * Math.sin(2 * Math.PI * 220 * (i / 16000)));
  }
  return Buffer.from(samples.buffer).toString('base64');
}

describe('E2E Voice Command Flow', () => {
  it('executes spoken request -> ephemeral token -> liveness -> agentic module -> response', async () => {
    // 1. Client requests ephemeral token
    const tokenReq = new NextRequest('http://localhost:3000/api/voice/token', {
      method: 'POST',
      body: JSON.stringify({ userId: 'master-admin', role: 'admin' }),
    });
    const tokenRes = await issueToken(tokenReq);
    expect(tokenRes.status).toBe(200);
    const { token, config } = await tokenRes.json();
    expect(token).toBeTruthy();
    expect(config.transcribeModel).toBe('gemini-3.5-transcribe-live');
    expect(config.conversationModel).toBe('gemini-3.8-live');

    // 2. Client streams audio + transcript to voice session
    const sessionReq = new NextRequest('http://localhost:3000/api/voice/session', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        audioBase64: createNaturalSpeechPcm16Base64(),
        transcript: 'analyze my portfolio',
      }),
    });

    const sessionRes = await voiceSession(sessionReq);
    expect(sessionRes.status).toBe(200);
    const result = await sessionRes.json();
    expect(result.liveness.isLive).toBe(true);
    expect(result.module).toBe('investiq');
    expect(result.action).toBe('analyze_portfolio');
    expect(result.spokenResponse).toContain('Portfolio analyzed');
  });

  it('routes QBurns and Stock queries and rejects unauthorized viewer role (RBAC negative test)', async () => {
    const tokenReq = new NextRequest('http://localhost:3000/api/voice/token', {
      method: 'POST',
      body: JSON.stringify({ userId: 'master-admin', role: 'admin' }),
    });
    const { token } = await (await issueToken(tokenReq)).json();

    // QBurns query
    const qburnsRes = await voiceSession(
      new NextRequest('http://localhost:3000/api/voice/session', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ audioBase64: createNaturalSpeechPcm16Base64(), transcript: 'show my cash burn' }),
      })
    );
    expect(qburnsRes.status).toBe(200);
    expect((await qburnsRes.json()).module).toBe('qburns');

    // Stock query
    const stockRes = await voiceSession(
      new NextRequest('http://localhost:3000/api/voice/session', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ audioBase64: createNaturalSpeechPcm16Base64(), transcript: 'check AAPL stock quote' }),
      })
    );
    expect(stockRes.status).toBe(200);
    expect((await stockRes.json()).module).toBe('stocks');

    // RBAC negative test: viewer cannot open voice session
    const deniedRes = await issueToken(
      new NextRequest('http://localhost:3000/api/voice/token', {
        method: 'POST',
        body: JSON.stringify({ userId: 'guest', role: 'viewer' }),
      })
    );
    expect(deniedRes.status).toBe(403);
  });
});
