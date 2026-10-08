import type {Metadata} from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://synapse.dev'),
  title: 'Synapse OS — AI-Native CFO Operating System',
  description: 'Enterprise-grade AI operating system for finance teams. Real-time financial intelligence, autonomous agents, and predictive analytics.',
  alternates: {
    canonical: '/',
  }
};
import { ClientProviders } from '@/components/Providers';

const AntiDevTools = () => (
  <script
    dangerouslySetInnerHTML={{
      __html: `
        document.addEventListener('contextmenu', event => event.preventDefault());
        document.addEventListener('keydown', (e) => {
          if (e.keyCode === 123 || (e.ctrlKey && e.shiftKey && (e.keyCode === 73 || e.keyCode === 74 || e.keyCode === 67))) {
            e.preventDefault();
            return false;
          }
        });
        setInterval(() => {
          const before = new Date().getTime();
          debugger;
          const after = new Date().getTime();
          if (after - before > 100) {
            document.body.innerHTML = '<h1>UNAUTHORIZED ACCESS BLOCKED</h1>';
          }
        }, 1000);
      `
    }}
  />
);

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className={`dark ${inter.variable} ${jetbrainsMono.variable}`}>
      <head>
        <AntiDevTools />
      </head>
      <body>
        <ClientProviders />
        {children}
      </body>
    </html>
  );
}
