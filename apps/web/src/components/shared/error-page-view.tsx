'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  ArrowLeft,
  Compass,
  HelpCircle,
  Home,
  Lock,
  LogIn,
  RefreshCw,
  ServerCrash,
  ShieldAlert,
  WifiOff,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  AFRICOOPERS_TAGLINE,
  BrandLogo,
} from '@/components/shared/brand-logo';
import { cn } from '@/lib/utils/cn';

export type ErrorPageTone =
  | 'neutral'
  | 'warning'
  | 'danger'
  | 'locked'
  | 'offline';

export interface ErrorPageAction {
  label: string;
  href?: string;
  onClick?: () => void;
}

export interface ErrorPageViewProps {
  /** HTTP status code or short numeric indicator (e.g. '404', '500', '403', '401', '503'). */
  statusCode: string;
  /** Short category badge above the title. */
  badgeLabel: string;
  /** Layman-friendly headline. */
  title: string;
  /** Clear explanation of what happened and what the user can do next. */
  description: string;
  /** Optional helpful guidance box. */
  hint?: string;
  /** Visual tone matching semantic status tokens. */
  tone?: ErrorPageTone;
  /** Optional error reference digest for support teams. */
  digest?: string;
  /** Optional retry handler (used by Next.js error.tsx reset()). */
  onRetry?: () => void;
  /** Show "Sign In" CTA instead of / alongside Dashboard CTA (e.g. 401). */
  showSignInCta?: boolean;
  /** Show "Go Back" button using router.back(). */
  showBackButton?: boolean;
  /** Optional custom primary action. */
  primaryAction?: ErrorPageAction;
  /** Optional compact mode when rendered inside the portal shell. */
  embedded?: boolean;
}

const TONE_STYLES: Record<
  ErrorPageTone,
  {
    iconWrap: string;
    badge: string;
    code: string;
  }
> = {
  neutral: {
    iconWrap:
      'bg-primary/10 text-primary border border-primary/20 dark:bg-primary/15',
    badge: 'border-primary/25 bg-primary/10 text-primary',
    code: 'text-primary',
  },
  warning: {
    iconWrap:
      'bg-[var(--status-warning-bg)] text-[var(--status-warning-fg)] border border-[var(--status-warning-border)]',
    badge:
      'border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] text-[var(--status-warning-fg)]',
    code: 'text-[var(--status-warning-fg)]',
  },
  danger: {
    iconWrap:
      'bg-[var(--status-danger-bg)] text-[var(--status-danger-fg)] border border-[var(--status-danger-border)]',
    badge:
      'border-[var(--status-danger-border)] bg-[var(--status-danger-bg)] text-[var(--status-danger-fg)]',
    code: 'text-[var(--status-danger-fg)]',
  },
  locked: {
    iconWrap:
      'bg-[var(--status-locked-bg)] text-[var(--status-locked-fg)] border border-[var(--status-locked-border)]',
    badge:
      'border-[var(--status-locked-border)] bg-[var(--status-locked-bg)] text-[var(--status-locked-fg)]',
    code: 'text-[var(--status-locked-fg)]',
  },
  offline: {
    iconWrap:
      'bg-[var(--status-offline-bg)] text-[var(--status-offline-fg)] border border-[var(--status-offline-border)]',
    badge:
      'border-[var(--status-offline-border)] bg-[var(--status-offline-bg)] text-[var(--status-offline-fg)]',
    code: 'text-[var(--status-offline-fg)]',
  },
};

function renderStatusIcon(statusCode: string, tone: ErrorPageTone) {
  if (statusCode === '404') return <Compass className="h-7 w-7" />;
  if (statusCode === '403') return <Lock className="h-7 w-7" />;
  if (statusCode === '401') return <ShieldAlert className="h-7 w-7" />;
  if (statusCode === '503' || tone === 'offline') {
    return <WifiOff className="h-7 w-7" />;
  }
  if (statusCode === '500' || tone === 'danger') {
    return <ServerCrash className="h-7 w-7" />;
  }
  return <AlertTriangle className="h-7 w-7" />;
}

export function ErrorPageView({
  statusCode,
  badgeLabel,
  title,
  description,
  hint,
  tone = 'neutral',
  digest,
  onRetry,
  showSignInCta = false,
  showBackButton = true,
  primaryAction,
  embedded = false,
}: ErrorPageViewProps) {
  const router = useRouter();
  const styles = TONE_STYLES[tone];

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-between bg-background text-foreground px-4 py-8 sm:px-6',
        embedded ? 'min-h-[70vh] rounded-2xl' : 'min-h-dvh',
      )}
    >
      {!embedded && (
        <header className="w-full max-w-4xl flex items-center justify-between gap-4">
          <Link href="/dashboard" aria-label="Africoopers In-Tech Home">
            <BrandLogo variant="full" size="sm" />
          </Link>
          <Button asChild variant="ghost" size="sm">
            <Link href="/help">
              <HelpCircle className="h-4 w-4" />
              <span>Help Centre</span>
            </Link>
          </Button>
        </header>
      )}

      <main className="my-auto w-full max-w-xl py-8">
        <Card className="relative overflow-hidden border-border bg-card p-6 sm:p-10 shadow-lg">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[var(--primary)] via-[var(--accent-gold)] to-[var(--primary)]"
          />

          <div className="flex flex-col items-center text-center space-y-5">
            <div
              className={cn(
                'flex h-16 w-16 items-center justify-center rounded-2xl shadow-xs',
                styles.iconWrap,
              )}
            >
              {renderStatusIcon(statusCode, tone)}
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <span
                  className={cn(
                    'rounded-full border px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider',
                    styles.badge,
                  )}
                >
                  {badgeLabel}
                </span>
                <span
                  className={cn(
                    'font-tabular text-xs font-bold tracking-widest',
                    styles.code,
                  )}
                >
                  HTTP {statusCode}
                </span>
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {title}
              </h1>

              <p className="mx-auto max-w-md text-sm leading-relaxed text-muted-foreground">
                {description}
              </p>
            </div>

            {hint && (
              <div className="w-full rounded-xl border border-border bg-card-subtle px-4 py-3 text-start text-xs leading-relaxed text-muted-foreground">
                {hint}
              </div>
            )}

            {digest && (
              <div className="w-full rounded-lg border border-border/80 bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
                Reference ID:{' '}
                <span className="font-tabular font-semibold text-foreground">
                  {digest}
                </span>
              </div>
            )}

            <div className="flex w-full flex-wrap items-center justify-center gap-2.5 pt-2">
              {onRetry && (
                <Button onClick={onRetry} size="default">
                  <RefreshCw className="h-4 w-4" />
                  <span>Try Again</span>
                </Button>
              )}

              {primaryAction &&
                (primaryAction.href ? (
                  <Button asChild size="default">
                    <Link href={primaryAction.href}>{primaryAction.label}</Link>
                  </Button>
                ) : (
                  <Button onClick={primaryAction.onClick} size="default">
                    {primaryAction.label}
                  </Button>
                ))}

              {showSignInCta && (
                <Button asChild size="default">
                  <Link href="/login">
                    <LogIn className="h-4 w-4" />
                    <span>Sign In</span>
                  </Link>
                </Button>
              )}

              <Button
                asChild
                variant={onRetry || showSignInCta || primaryAction ? 'outline' : 'default'}
                size="default"
              >
                <Link href="/dashboard">
                  <Home className="h-4 w-4" />
                  <span>Go to Dashboard</span>
                </Link>
              </Button>

              {showBackButton && (
                <Button
                  type="button"
                  variant="ghost"
                  size="default"
                  onClick={() => router.back()}
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Go Back</span>
                </Button>
              )}
            </div>
          </div>
        </Card>
      </main>

      {!embedded && (
        <footer className="w-full max-w-4xl text-center text-xs text-muted-foreground">
          {AFRICOOPERS_TAGLINE}
        </footer>
      )}
    </div>
  );
}
