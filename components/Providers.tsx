'use client';

import { useEffect } from 'react';
import { useUtmTracking } from '@/hooks/useUtmTracking';
import { CookieConsent } from './ui/CookieConsent';

export function ClientProviders() {
  useUtmTracking();

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      'serviceWorker' in navigator &&
      process.env.NODE_ENV === 'production'
    ) {
      navigator.serviceWorker.register('/sw.js').catch(() => undefined);
    }
  }, []);

  return <CookieConsent />;
}
