import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';

const inter = Inter({ subsets: ['latin'] });

/**
 * Establish root layout to support global providers and metadata configuration.
 * Best for: Consistent theming, authentication, and data fetching across all pages.
 */
export const metadata: Metadata = {
  title: 'DSP Command Central',
  description: 'Unified operations platform for Amazon DSP - streamline daily operations with real-time route monitoring, VTO management, and rescue coordination.',
  keywords: ['Amazon DSP', 'Route Management', 'Logistics', 'Operations Dashboard'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
