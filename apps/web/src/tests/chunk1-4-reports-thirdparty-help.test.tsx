import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import {
  HelpCentreScreen,
  ReportBuilderScreen,
  ThirdPartySandboxScreen,
} from '@/features/shared-admin';
import { useAuthStore } from '@/stores/use-auth-store';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/reports',
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    info: vi.fn(),
    warning: vi.fn(),
    error: vi.fn(),
  },
}));

describe('Chunk 1.4 — Dynamic Report Builder, Third-Party Sandboxes & Help Centre (SH-15..SH-19)', () => {
  beforeEach(() => {
    useAuthStore.getState().switchRolePersona('SUPER_ADMIN');
    useKadunaDemoStore.getState().resetKadunaDemo();
  });

  it('SH-17: renders Dynamic Report & Query Builder, applies filter rules, and saves custom templates', () => {
    render(<ReportBuilderScreen />);
    expect(
      screen.getByText(/Dynamic Report & Query Builder/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Zazzau Sunrise Multipurpose Cooperative Society Ltd/i),
    ).toBeInTheDocument();

    // Add a filter rule matching the first column (registrationNumber)
    fireEvent.click(screen.getByRole('button', { name: /Add Filter Rule/i }));
    const filterInput = screen.getByPlaceholderText(/Filter value/i);
    fireEvent.change(filterInput, { target: { value: 'KD-COOP-2026-00142' } });
    expect(
      screen.getByText(/Zazzau Sunrise Multipurpose Cooperative Society Ltd/i),
    ).toBeInTheDocument();

    // Save custom report template
    const templateInput = screen.getByLabelText(
      /Save Current Query as Template/i,
    );
    fireEvent.change(templateInput, {
      target: { value: 'Kaduna Sunrise Audit Query' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^Save$/i }));
    expect(screen.getByText('Kaduna Sunrise Audit Query')).toBeInTheDocument();
  });

  it('SH-19: renders Third-Party Limited View Sandboxes with PII masking, audit query logging, and zero-trust banner', () => {
    render(<ThirdPartySandboxScreen />);
    expect(
      screen.getAllByText(/Third-Party Limited View Sandboxes/i).length,
    ).toBeGreaterThan(0);
    expect(
      screen.getByText(/Zero-Trust External Sandbox/i),
    ).toBeInTheDocument();

    // Verify NDPA PII masking toggle
    expect(
      screen.getByRole('button', { name: /Grant Temporary KYC Audit Unmask/i }),
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: /Grant Temporary KYC Audit Unmask/i }),
    );
    expect(
      screen.getByRole('button', { name: /Re-Mask Member PII/i }),
    ).toBeInTheDocument();

    // Post an audit query note
    fireEvent.click(
      screen.getByRole('tab', { name: /Audit Queries & Opinion/i }),
    );
    const noteInput = screen.getByPlaceholderText(/Log an Audit Query/i);
    fireEvent.change(noteInput, {
      target: { value: 'Verified statutory reserve transfer for FY 2026.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Post Audit Note/i }));
    expect(
      screen.getByText('Verified statutory reserve transfer for FY 2026.'),
    ).toBeInTheDocument();
  });

  it('SH-15: renders Help Centre & Knowledge Base and allows admin guide publishing', () => {
    render(<HelpCentreScreen />);
    expect(
      screen.getByText(/Help Centre & Knowledge Base/i),
    ).toBeInTheDocument();
    expect(
      screen.getAllByText(/How Two-Tier Cooperative Registration Approval Works/i)
        .length,
    ).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: /Publish New Guide/i }));
    fireEvent.change(screen.getByLabelText(/Guide Title/i), {
      target: { value: 'Clearing House Hub Settlement Guide' },
    });
    fireEvent.change(screen.getByLabelText(/Short Summary/i), {
      target: { value: 'How hubs weigh-in and settle cluster off-take orders.' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: /Publish Guide to Help Centre/i }),
    );
    expect(
      screen.getAllByText('Clearing House Hub Settlement Guide').length,
    ).toBeGreaterThan(0);
  });
});
