'use client';

import React, { useEffect } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import Link from 'next/link';

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Application error:', error.digest || error.message);
  }, [error]);

  return (
    <div className="min-h-dvh w-full bg-[#090b10] text-zinc-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full macos-glass rounded-2xl p-6 sm:p-8 border border-white/15 shadow-2xl text-center space-y-5">
        <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6 text-rose-400" />
        </div>
        <div className="space-y-2">
          <h2 className="text-lg font-bold tracking-tight text-white">
            Something went wrong
          </h2>
          <p className="text-sm text-zinc-400 leading-relaxed">
            Synapse OS encountered an unexpected error. You can retry the current view or return to the desktop.
          </p>
          {error.digest && (
            <p className="text-xs font-mono text-zinc-500 pt-1">
              Reference: {error.digest}
            </p>
          )}
        </div>
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            onClick={() => reset()}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-semibold text-sm transition-colors min-h-[44px]"
          >
            <RefreshCw className="w-4 h-4" />
            Try Again
          </button>
          <Link
            href="/"
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-sm transition-colors min-h-[44px]"
          >
            <Home className="w-4 h-4" />
            Desktop
          </Link>
        </div>
      </div>
    </div>
  );
}
