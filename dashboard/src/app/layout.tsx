import React from 'react';
import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import NavLinks from '../components/nav-links';
import { MotionProvider } from '../components/motion-primitives';
import './globals.css';

export const viewport: Viewport = {
  themeColor: '#141415',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'AI Support Platform — Operations Console',
  description:
    'Multi-tenant AI customer support console with document indexing, live agent handoff, and resolution analytics.',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: '/icon.svg',
    apple: '/icon.svg',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'AI Support',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <MotionProvider>
          <header className="app-header">
            <Link href="/" className="app-brand">
              <span className="app-brand-mark">AS</span>
              <span>AI Support Platform</span>
            </Link>
            <NavLinks />
          </header>
          <main className="app-main">{children}</main>
        </MotionProvider>
      </body>
    </html>
  );
}
