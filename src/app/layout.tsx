import type { Metadata, Viewport } from 'next';
import { Inter, Space_Grotesk, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import BottomNav from '@/components/layout/BottomNav';
import OnboardingGuard from '@/components/layout/OnboardingGuard';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-space-grotesk' });
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains-mono' });

export const metadata: Metadata = {
  title: 'GainTrack',
  description: 'Your personal life & muscle-building command center',
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#0A0A0F',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}>
      <body className="bg-[#0A0A0F] text-[#E8E8F0] font-[family-name:var(--font-inter)] min-h-screen">
        <OnboardingGuard>
          <main className="pb-20 max-w-lg mx-auto">
            {children}
          </main>
          <BottomNav />
        </OnboardingGuard>
      </body>
    </html>
  );
}
