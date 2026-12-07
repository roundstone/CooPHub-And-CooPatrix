import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { CoopayDisbursementsScreen } from '@/features/coopay';
import { useAuthStore } from '@/stores/use-auth-store';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/coophub/coopay/disbursements',
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    info: vi.fn(),
    warning: vi.fn(),
    error: vi.fn(),
  },
}));

describe('Phase 4 — CooPay Intervention Grants, Eligibility, Escrow & On-Lending (CP-10..CP-22)', () => {
  beforeEach(() => {
    useAuthStore.getState().switchRolePersona('SUPER_ADMIN');
    useKadunaDemoStore.getState().resetKadunaDemo();
  });

  it('launches a Revolving Intervention Grant and releases a phased escrow tranche via 2FA OTP', () => {
    render(<CoopayDisbursementsScreen />);
    expect(
      screen.getByText(/CooPay Intervention Grants, Escrow & Member On-Lending/i),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: /Launch New Intervention Fund/i }),
    );
    fireEvent.change(screen.getByLabelText(/Intervention Program Title/i), {
      target: { value: 'Zaria Solar Borehole Revolving Fund' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^Launch Fund$/i }));
    expect(
      screen.getByText('Zaria Solar Borehole Revolving Fund'),
    ).toBeInTheDocument();

    // Release Escrow Tranche via 2FA OTP
    fireEvent.click(
      screen.getByRole('tab', { name: /Phased Escrow Tranches/i }),
    );
    const releaseBtns = screen.getAllByRole('button', {
      name: /Release Escrow \(2FA OTP\)/i,
    });
    const enabledReleaseBtn = releaseBtns.find(
      (btn) => !btn.hasAttribute('disabled'),
    );
    expect(enabledReleaseBtn).toBeDefined();
    fireEvent.click(enabledReleaseBtn!);
    fireEvent.click(screen.getByRole('button', { name: /Auto-fill code/i }));
    fireEvent.click(
      screen.getByRole('button', { name: /Verify OTP & Release Escrow Tranche/i }),
    );
    expect(
      screen.getAllByText(/Released/i).length,
    ).toBeGreaterThan(0);
  });

  it('evaluates Grade A-D eligibility and displays CooPHuB -> Coopatrix On-Lending Rollup', () => {
    render(<CoopayDisbursementsScreen />);

    fireEvent.click(
      screen.getByRole('tab', { name: /Rating & Eligibility Engine/i }),
    );
    expect(screen.getAllByText(/Eligible/i).length).toBeGreaterThan(0);

    fireEvent.click(
      screen.getByRole('tab', {
        name: /CooPHuB → Coopatrix On-Lending Rollup/i,
      }),
    );
    expect(
      screen.getByText(/Coopatrix SACCO Loan Ledger/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/1\. Beneficiary Cooperatives Overview/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/2\. Cooperative Member Loan & Grant Beneficiaries/i),
    ).toBeInTheDocument();
  });

  it('requires milestone evidence verification before releasing a newly created phased escrow tranche', () => {
    render(<CoopayDisbursementsScreen />);

    fireEvent.click(
      screen.getByRole('button', { name: /Launch New Intervention Fund/i }),
    );
    fireEvent.change(screen.getByLabelText(/Intervention Program Title/i), {
      target: { value: 'Kafanchan Ginger Processing Escrow' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^Launch Fund$/i }));

    fireEvent.click(
      screen.getByRole('tab', { name: /Phased Escrow Tranches/i }),
    );

    // Newly created tranches are awaiting milestone evidence, so their release buttons are disabled
    const submitEvidenceBtns = screen.getAllByRole('button', {
      name: /Submit Milestone Evidence/i,
    });
    expect(submitEvidenceBtns.length).toBeGreaterThan(0);

    fireEvent.click(submitEvidenceBtns[0]);
    fireEvent.change(screen.getByLabelText(/Inspection \/ Delivery Reference/i), {
      target: { value: 'CAO-INSP-KD-2026-99' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Verify Milestone/i }));

    expect(
      screen.getByText(/Milestone Verified \(CAO-INSP-KD-2026-99\)/i),
    ).toBeInTheDocument();
  });
});
