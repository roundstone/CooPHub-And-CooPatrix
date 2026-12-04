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
  title: 'Africoopers In-Tech — CooPHuB & Coopatrix',
  description:
    'Five Regions. One Africa. One Cooperative Technology Ecosystem. Pan-African Cooperative Regulatory Administration (CooPHuB) & Cooperative Operating System ERP (Coopatrix).',
  manifest: '/manifest.json',
  icons: {
    icon: '/brand/africoopers-intech-icon.jpg',
    apple: '/brand/africoopers-intech-icon.jpg',
  },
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
      data-theme="light"
      className={`${plusJakarta.variable} ${jetbrainsMono.variable} ${fraunces.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* MANDATORY per modern-web-guidance (dark-mode & dark-mode-toggle) to prevent FOUC */}
        <meta name="color-scheme" content="light dark" />
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var s=localStorage.getItem("color-scheme")||"light";var m=document.querySelector('meta[name="color-scheme"]');if(m)m.content=s;document.documentElement.setAttribute("data-theme",s==="dark"?"dark":"light");document.documentElement.classList.toggle("dark",s==="dark");}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-dvh bg-background text-foreground antialiased selection:bg-primary/15 selection:text-primary">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
