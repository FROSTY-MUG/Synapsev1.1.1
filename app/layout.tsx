import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { ClientProviders } from '@/components/Providers';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#090b10',
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL || 'https://synapse.dev'),
  title: 'Synapse OS — AI-Native Executive Operating System',
  description:
    'Web-native AI operating system for executive intelligence, real-time financial analytics, and modular agent skills.',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: '/icon.svg',
    apple: '/icon.svg',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Synapse OS',
  },
  alternates: {
    canonical: '/',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`dark ${inter.variable}`}>
      <body className="font-sans antialiased bg-[#0a0a0a] text-zinc-100 selection:bg-cyan-500/30">
        <ClientProviders />
        {children}
      </body>
    </html>
  );
}
