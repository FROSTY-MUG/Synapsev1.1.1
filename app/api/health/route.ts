import { NextResponse } from 'next/server';
import { query } from '@/lib/pg';

export async function GET() {
  let dbStatus: 'connected' | 'not_configured' | 'error' = 'not_configured';
  if (process.env.POSTGRES_URL) {
    try {
      await query('SELECT 1');
      dbStatus = 'connected';
    } catch {
      dbStatus = 'error';
    }
  }

  return NextResponse.json({
    status: 'ok',
    service: 'synapse-os',
    version: '2.0.0',
    database: dbStatus,
    timestamp: new Date().toISOString(),
  });
}
