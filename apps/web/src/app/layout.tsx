import type { Metadata } from 'next';
import { Fraunces, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { AppProviders } from './providers';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jetbrains',
  display: 'swap',
});

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-fraunces',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'CooPHuB & Coopatrix — Africoopers Continental Cooperative Platform',
  description:
    'Pan-African Cooperative Regulatory Administration (CooPHuB) & Cooperative Operating System ERP (Coopatrix)',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      dir="ltr"
      data-platform="coophub"
      className={`${plusJakarta.variable} ${jetbrainsMono.variable} ${fraunces.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* MANDATORY per modern-web-guidance (dark-mode) to prevent FOUC */}
        <meta name="color-scheme" content="light dark" />
      </head>
      <body className="min-h-dvh bg-background text-foreground antialiased selection:bg-primary/15 selection:text-primary">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
