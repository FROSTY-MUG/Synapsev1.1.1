import { NextResponse } from 'next/server';
import client from 'prom-client';

// Ensure default metrics are collected (if not already)
client.collectDefaultMetrics({ prefix: 'synapse_' });

export async function GET() {
  try {
    const metrics = await client.register.metrics();
    return new NextResponse(metrics, {
      headers: {
        'Content-Type': client.register.contentType,
      },
    });
  } catch (err) {
    return new NextResponse('Failed to collect metrics', { status: 500 });
  }
}
