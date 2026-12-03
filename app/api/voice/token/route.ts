import { NextRequest, NextResponse } from 'next/server';
import { createEphemeralVoiceToken } from '@/lib/voice/ephemeral-token';
import { getLiveVoiceConfig } from '@/lib/voice/live-config';
import { rbac, type RoleName } from '@/lib/auth/rbac';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const userId = typeof body.userId === 'string' && body.userId.trim() ? body.userId.trim() : 'master-admin';
    const role = (typeof body.role === 'string' ? body.role : 'admin') as RoleName;

    if (!rbac.hasPermission(role, 'voice:connect')) {
      return NextResponse.json(
        { error: 'FORBIDDEN', message: `Role "${role}" is not permitted to open a live voice session.` },
        { status: 403 }
      );
    }

    const { token, expiresAt } = createEphemeralVoiceToken(userId, role);
    const config = getLiveVoiceConfig();

    return NextResponse.json({
      token,
      expiresAt,
      wsPath: '/api/voice/ws',
      config,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: 'TOKEN_GENERATION_FAILED', message: error?.message || 'Failed to issue ephemeral voice token' },
      { status: 500 }
    );
  }
}
