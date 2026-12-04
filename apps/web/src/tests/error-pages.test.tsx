import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import NotFoundPage from '@/app/not-found';
import RootErrorPage from '@/app/error';
import PortalErrorPage from '@/app/(portal)/error';
import UnauthorizedPage from '@/app/(public)/401/page';
import ForbiddenPage from '@/app/(public)/403/page';
import ServerErrorPage from '@/app/(public)/server-error/page';
import ServiceUnavailablePage from '@/app/(public)/503/page';

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    back: vi.fn(),
    push: vi.fn(),
  }),
}));

describe('Error & HTTP Status Pages (404, 500, 401, 403, 503)', () => {
  it('renders the 404 Not Found page with Dashboard navigation', () => {
    render(<NotFoundPage />);
    expect(screen.getByText('HTTP 404')).toBeInTheDocument();
    expect(screen.getByText('We couldn’t find that page')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Go to Dashboard/i }),
    ).toHaveAttribute('href', '/dashboard');
  });

  it('renders the 500 Root Error boundary with digest and triggers reset on Try Again', () => {
    const reset = vi.fn();
    const err = Object.assign(new Error('Boom'), { digest: 'ERR-DIGEST-901' });
    render(<RootErrorPage error={err} reset={reset} />);
    expect(screen.getByText('HTTP 500')).toBeInTheDocument();
    expect(screen.getByText('ERR-DIGEST-901')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Try Again/i }));
    expect(reset).toHaveBeenCalledTimes(1);
  });

  it('renders the embedded Portal Error boundary and triggers reset', () => {
    const reset = vi.fn();
    render(<PortalErrorPage error={new Error('Portal fail')} reset={reset} />);
    expect(
      screen.getByText('Unable to display this workspace view'),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Try Again/i }));
    expect(reset).toHaveBeenCalledTimes(1);
  });

  it('renders 401, 403, 500, and 503 pages with appropriate CTAs', () => {
    const { rerender } = render(<UnauthorizedPage />);
    expect(screen.getByText('HTTP 401')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Sign In/i })).toHaveAttribute(
      'href',
      '/login',
    );

    rerender(<ForbiddenPage />);
    expect(screen.getByText('HTTP 403')).toBeInTheDocument();
    expect(
      screen.getByText('You do not have permission to view this page'),
    ).toBeInTheDocument();

    rerender(<ServerErrorPage />);
    expect(screen.getByText('HTTP 500')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Reload Workspace/i }),
    ).toHaveAttribute('href', '/dashboard');

    rerender(<ServiceUnavailablePage />);
    expect(screen.getByText('HTTP 503')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Open Offline Sync/i }),
    ).toHaveAttribute('href', '/offline-sync');
  });
});
