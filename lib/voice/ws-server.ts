import { WebSocketServer, WebSocket } from 'ws';
import type { IncomingMessage } from 'http';
import { verifyEphemeralVoiceToken, type EphemeralTokenPayload } from '@/lib/voice/ephemeral-token';
import { evaluateVoiceLiveness, decodeBase64Pcm16 } from '@/lib/voice/liveness';
import { routeVoiceCommand, type AgenticModuleId } from '@/lib/voice/command-router';
import { getLiveVoiceConfig } from '@/lib/voice/live-config';

export interface VoiceWSMessage {
  type: 'audio_chunk' | 'transcript' | 'barge_in' | 'ping';
  audioBase64?: string;
  transcript?: string;
}

export interface VoiceWSServerOptions {
  fetchModuleData?: (module: AgenticModuleId) => Promise<Record<string, unknown>>;
}

/**
 * Attaches a WebSocket server for bidirectional Gemini Live voice streaming,
 * enforcing ephemeral token authentication on handshake.
 */
export function attachVoiceWebSocketServer(
  wss: WebSocketServer,
  options: VoiceWSServerOptions = {}
): void {
  wss.on('connection', (ws: WebSocket, req: IncomingMessage) => {
    const url = new URL(req.url || '/', 'http://localhost');
    const token =
      url.searchParams.get('token') ||
      (req.headers.authorization?.startsWith('Bearer ')
        ? req.headers.authorization.slice(7)
        : null);

    if (!token) {
      ws.close(4001, 'UNAUTHORIZED: Missing ephemeral voice token');
      return;
    }

    let claims: EphemeralTokenPayload;
    try {
      claims = verifyEphemeralVoiceToken(token);
    } catch (err: any) {
      ws.close(4001, `UNAUTHORIZED: ${err?.message || 'Invalid token'}`);
      return;
    }

    const config = getLiveVoiceConfig();
    let lastLivenessVerified = false;

    ws.send(
      JSON.stringify({
        type: 'session_ready',
        userId: claims.sub,
        role: claims.role,
        models: {
          transcribe: config.transcribeModel,
          conversation: config.conversationModel,
        },
        vad: config.vad,
      })
    );

    ws.on('message', async (raw) => {
      try {
        const msg = JSON.parse(raw.toString()) as VoiceWSMessage;

        if (msg.type === 'ping') {
          ws.send(JSON.stringify({ type: 'pong', timestamp: Date.now() }));
          return;
        }

        if (msg.type === 'barge_in') {
          ws.send(JSON.stringify({ type: 'barge_in_ack', timestamp: Date.now() }));
          return;
        }

        if (msg.type === 'audio_chunk' && msg.audioBase64) {
          const pcm16 = decodeBase64Pcm16(msg.audioBase64);
          const liveness = evaluateVoiceLiveness(pcm16);
          lastLivenessVerified = liveness.isLive;
          ws.send(JSON.stringify({ type: 'liveness', ...liveness }));
          return;
        }

        if (msg.type === 'transcript' && msg.transcript) {
          const result = await routeVoiceCommand({
            transcript: msg.transcript,
            userId: claims.sub,
            role: claims.role,
            livenessVerified: lastLivenessVerified,
            fetchModuleData: options.fetchModuleData,
          });
          ws.send(JSON.stringify({ type: 'command_result', ...result }));
        }
      } catch (err: any) {
        ws.send(
          JSON.stringify({
            type: 'error',
            message: err?.message || 'Failed to process voice message',
          })
        );
      }
    });
  });
}
