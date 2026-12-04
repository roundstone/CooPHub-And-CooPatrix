import React from 'react';
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import {
  AFRICOOPERS_BRAND_NAME,
  AFRICOOPERS_TAGLINE,
  BrandLogo,
} from '@/components/shared/brand-logo';
import { useUiStore } from '@/stores/use-ui-store';

describe('Africoopers In-Tech Brand Identity & Theme', () => {
  beforeEach(() => {
    document.documentElement.classList.remove('dark');
    document.documentElement.setAttribute('data-theme', 'light');
    useUiStore.setState({ theme: 'light' });
  });

  it('renders the full horizontal Africoopers In-Tech logo image and tagline', () => {
    render(<BrandLogo variant="full" showTagline />);
    const img = screen.getByAltText(AFRICOOPERS_BRAND_NAME) as HTMLImageElement;
    expect(img).toBeInTheDocument();
    expect(img.getAttribute('src')).toBe('/brand/africoopers-intech-logo.jpg');
    expect(screen.getByText(AFRICOOPERS_TAGLINE)).toBeInTheDocument();
  });

  it('renders the standalone icon mark with wordmark and subtitle', () => {
    render(
      <BrandLogo
        variant="icon"
        surface="dark"
        showWordmark
        subtitle="CooPHuB Regulatory"
      />,
    );
    const img = screen.getByAltText(AFRICOOPERS_BRAND_NAME) as HTMLImageElement;
    expect(img).toBeInTheDocument();
    expect(img.getAttribute('src')).toBe('/brand/africoopers-intech-icon.jpg');
    expect(screen.getByText('Africoopers')).toBeInTheDocument();
    expect(screen.getByText('In-Tech')).toBeInTheDocument();
    expect(screen.getByText('CooPHuB Regulatory')).toBeInTheDocument();
  });

  it('toggles cleanly between light mode and dark mode in DOM and store', () => {
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);

    useUiStore.getState().toggleTheme();
    expect(useUiStore.getState().theme).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    useUiStore.getState().toggleTheme();
    expect(useUiStore.getState().theme).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('defines Deep Navy (#08265C) and Vibrant Gold (#F4B400) brand tokens in globals.css for light & dark mode', () => {
    const cssPath = path.resolve(process.cwd(), 'src/app/globals.css');
    const css = fs.readFileSync(cssPath, 'utf8');
    expect(css).toContain('#08265C');
    expect(css).toContain('#F4B400');
    expect(css).toContain('[data-theme="dark"]');
    expect(css).toContain('[data-theme="light"]');
  });
});
