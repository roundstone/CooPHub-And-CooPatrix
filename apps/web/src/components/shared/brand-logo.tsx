'use client';

import React from 'react';
import { cn } from '@/lib/utils/cn';

export const AFRICOOPERS_BRAND_NAME = 'Africoopers In-Tech';
export const AFRICOOPERS_TAGLINE =
  'Five Regions. One Africa. One Cooperative Technology Ecosystem.';

export interface BrandLogoProps {
  /** 'full' shows the horizontal lockup image; 'icon' shows the African continent + circuit emblem. */
  variant?: 'full' | 'icon';
  /** Surface context so contrast stays crisp on both light canvases and dark sidebars/panels. */
  surface?: 'light' | 'dark' | 'auto';
  /** Optional size preset. */
  size?: 'sm' | 'md' | 'lg';
  /** Optional subtitle/wordmark beside the icon when variant === 'icon'. */
  showWordmark?: boolean;
  /** Optional sub-label (e.g., "CooPHuB Regulatory" or "Coopatrix ERP") shown below the wordmark. */
  subtitle?: string;
  /** Whether to render the official tagline underneath. */
  showTagline?: boolean;
  className?: string;
}

const ICON_SIZES = {
  sm: 'h-8 w-8',
  md: 'h-9 w-9',
  lg: 'h-12 w-12',
};

const FULL_SIZES = {
  sm: 'h-9',
  md: 'h-11',
  lg: 'h-14',
};

export function BrandLogo({
  variant = 'full',
  surface = 'auto',
  size = 'md',
  showWordmark = false,
  subtitle,
  showTagline = false,
  className,
}: BrandLogoProps) {
  const isDarkSurface = surface === 'dark';

  if (variant === 'full') {
    return (
      <div className={cn('inline-flex flex-col items-start gap-1.5', className)}>
        <div
          className={cn(
            'inline-flex items-center rounded-xl bg-white px-2.5 py-1.5 shadow-xs ring-1',
            isDarkSurface
              ? 'ring-white/20'
              : 'ring-border/70 dark:ring-white/15',
          )}
        >
          <img
            src="/brand/africoopers-intech-logo.jpg"
            alt={AFRICOOPERS_BRAND_NAME}
            className={cn('w-auto object-contain', FULL_SIZES[size])}
          />
        </div>
        {showTagline && (
          <p
            className={cn(
              'text-[11px] font-medium tracking-tight',
              isDarkSurface ? 'text-white/75' : 'text-muted-foreground',
            )}
          >
            {AFRICOOPERS_TAGLINE}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className={cn('inline-flex items-center gap-2.5', className)}>
      <div
        className={cn(
          'flex shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white p-0.5 shadow-xs ring-1',
          ICON_SIZES[size],
          isDarkSurface
            ? 'ring-white/20'
            : 'ring-border/70 dark:ring-white/15',
        )}
      >
        <img
          src="/brand/africoopers-intech-icon.jpg"
          alt={AFRICOOPERS_BRAND_NAME}
          className="h-full w-full object-contain"
        />
      </div>

      {(showWordmark || subtitle) && (
        <div className="min-w-0 leading-tight">
          {showWordmark && (
            <span
              className={cn(
                'block truncate text-sm font-bold tracking-tight',
                isDarkSurface ? 'text-white' : 'text-foreground',
              )}
            >
              Africoopers{' '}
              <span className="text-[var(--accent-gold)]">In-Tech</span>
            </span>
          )}
          {subtitle && (
            <span
              className={cn(
                'block truncate text-[11px]',
                isDarkSurface
                  ? 'text-[var(--sidebar-muted)]'
                  : 'text-muted-foreground',
              )}
            >
              {subtitle}
            </span>
          )}
          {showTagline && (
            <span
              className={cn(
                'mt-0.5 block truncate text-[10px]',
                isDarkSurface ? 'text-white/70' : 'text-muted-foreground',
              )}
            >
              {AFRICOOPERS_TAGLINE}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
