import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { verifyEphemeralVoiceToken } from '@/lib/voice/ephemeral-token';
import { evaluateVoiceLiveness, decodeBase64Pcm16 } from '@/lib/voice/liveness';
import { routeVoiceCommand } from '@/lib/voice/command-router';
import { getLiveVoiceConfig, VOICE_MODELS } from '@/lib/voice/live-config';

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) {
      return NextResponse.json({ error: 'UNAUTHORIZED', message: 'Missing ephemeral voice token.' }, { status: 401 });
    }

    const claims = verifyEphemeralVoiceToken(token);
    const body = await req.json();
    const { audioBase64, transcript: clientTranscript, bargeIn } = body as {
      audioBase64?: string;
      transcript?: string;
      bargeIn?: boolean;
    };

    if (bargeIn) {
      return NextResponse.json({
        interrupted: true,
        status: 'barge_in_acknowledged',
      });
    }

    let liveness = { isLive: false, confidence: 0, reason: 'No audio provided' };
    if (audioBase64) {
      const pcm16 = decodeBase64Pcm16(audioBase64);
      liveness = evaluateVoiceLiveness(pcm16);
    }

    let transcript = clientTranscript?.trim() || '';
    const apiKey = process.env.GEMINI_API_KEY;

    // Server-side Gemini Live / Transcribe call when audio is provided and API key is configured
    if (!transcript && audioBase64 && apiKey) {
      const ai = new GoogleGenAI({ apiKey });
      const config = getLiveVoiceConfig();
      const response = await ai.models.generateContent({
        model: VOICE_MODELS.transcribeLive,
        contents: [
          {
            parts: [
              {
                inlineData: {
                  mimeType: 'audio/pcm;rate=16000',
                  data: audioBase64,
                },
              },
              {
                text: `Transcribe accurately with automatic language detection. Bias towards financial terms: ${config.vocabularyBias.join(', ')}.`,
              },
            ],
          },
        ],
      });
      transcript = response.text?.trim() || '';
    }

    if (!transcript) {
      return NextResponse.json({
        transcript: '',
        liveness,
        spokenResponse: '',
        module: 'dashboard',
      });
    }

    const routed = await routeVoiceCommand({
      transcript,
      userId: claims.sub,
      role: claims.role,
      livenessVerified: liveness.isLive,
    });

    return NextResponse.json({
      transcript,
      liveness,
      ...routed,
    });
  } catch (error: any) {
    const msg = error?.message || 'Voice session error';
    const status =
      msg.includes('TOKEN') || msg.includes('INVALID')
        ? 401
        : msg.includes('RBAC_DENIED') || msg.includes('LIVENESS_REQUIRED')
          ? 403
          : 500;
    return NextResponse.json({ error: 'VOICE_SESSION_ERROR', message: msg }, { status });
  }
}
