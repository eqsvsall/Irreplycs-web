import type { Metadata, Viewport } from 'next';
import { Fraunces, JetBrains_Mono, Space_Grotesk } from 'next/font/google';
import './globals.css';

const grotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-grotesk', display: 'swap' });
const fraunces = Fraunces({ subsets: ['latin'], variable: '--font-fraunces', display: 'swap' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap' });

export const metadata: Metadata = {
  title: 'irreplycs, pemutar musik android',
  description:
    'irreplycs, dulu clysxall. pemutar musik android dengan lirik berjalan, lirik di layar kunci, pembuat poster lagu dan streak harian. unduh apk gratis.',
  icons: { icon: '/assets/icon.png' },
};

export const viewport: Viewport = {
  themeColor: '#f3ebdd',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${grotesk.variable} ${fraunces.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
