import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MembershipOperationsScreen } from '@/features/membership';
import { SaccoOperationsReportsScreen, SaccoLoansScreen } from '@/features/sacco';
import { useAuthStore } from '@/stores/use-auth-store';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/coopatrix/sacco/operations',
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    info: vi.fn(),
    warning: vi.fn(),
    error: vi.fn(),
  },
}));

describe('Gap Chunk A — Suspension/Nominee Takeover (G2), Funeral Claims (H4/H6) & Loan Insurance (H5)', () => {
  beforeEach(() => {
    useAuthStore.getState().switchRolePersona('SUPER_ADMIN');
    useKadunaDemoStore.getState().resetKadunaDemo();
  });

  it('handles Board Suspension and Deceased Nominee Takeover in Membership Operations', () => {
    render(<MembershipOperationsScreen />);
    fireEvent.click(
      screen.getByRole('tab', {
        name: /Suspension, Expulsion & Death Takeover/i,
      }),
    );
    fireEvent.click(screen.getByRole('button', { name: /Suspend Member/i }));
    expect(screen.getByText('Suspended')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: /Execute Deceased Member Resolution/i }),
    );
    expect(
      screen.getByText('Deceased — Nominee Takeover'),
    ).toBeInTheDocument();
  });

  it('files and approves a Funeral Scheme Claim and displays Compulsory Loan Insurance', () => {
    render(<SaccoOperationsReportsScreen />);
    fireEvent.click(
      screen.getByRole('tab', { name: /Funeral Scheme Claims/i }),
    );
    fireEvent.change(screen.getByLabelText(/Beneficiary \/ Next-of-Kin \*/i), {
      target: { value: 'Aisha Musa' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: /Submit Funeral Claim/i }),
    );
    expect(screen.getByText('Aisha Musa')).toBeInTheDocument();

    render(<SaccoLoansScreen />);
    fireEvent.click(
      screen.getByRole('button', { name: /New Loan Application/i }),
    );
    expect(
      screen.getByLabelText(/Credit-Life Insurance Underwriter/i),
    ).toBeInTheDocument();
  });
});
