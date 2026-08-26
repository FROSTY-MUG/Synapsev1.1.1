// middleware/metrics.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import client from 'prom-client';

// Enable default metrics collection (process CPU, memory, etc.)
client.collectDefaultMetrics({ prefix: 'synapse_' });

// Define custom metrics
export const httpRequestDurationSeconds = new client.Histogram({
  name: 'synapse_http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.01, 0.05, 0.1, 0.5, 1, 2, 5],
});

export const httpRequestsTotal = new client.Counter({
  name: 'synapse_http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code'],
});

export async function middleware(request: NextRequest) {
  const start = process.hrtime();
  const response = NextResponse.next();
  const route = request.nextUrl.pathname;
  const method = request.method;

  // Record metrics after response is sent
  response.headers.append('x-metrics-enabled', 'true');

  // Use a microtask to record after the response is returned
  setTimeout(() => {
    const diff = process.hrtime(start);
    const duration = diff[0] + diff[1] / 1e9;
    const status = response.status || 200;
    httpRequestDurationSeconds.labels(method, route, String(status)).observe(duration);
    httpRequestsTotal.labels(method, route, String(status)).inc();
  }, 0);

  return response;
}

export const config = {
  matcher: '/:path*', // Apply to all routes
};
