import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import {
  DeregistrationScreen,
  RegistrationSettingsScreen,
} from '@/features/registration';
import { useAuthStore } from '@/stores/use-auth-store';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/coophub/registration/deregistration',
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    info: vi.fn(),
    warning: vi.fn(),
    error: vi.fn(),
  },
}));

describe('Phase 3 — Configurable Registration Steps & 9-Step De-Registration (RG-11..RG-18)', () => {
  beforeEach(() => {
    useAuthStore.getState().switchRolePersona('SUPER_ADMIN');
    useKadunaDemoStore.getState().resetKadunaDemo();
  });

  it('RG-11: renders State Registration Step Configurator, adds a custom step, and toggles Super Admin waiver', () => {
    render(<RegistrationSettingsScreen />);
    expect(
      screen.getByText(/Configurable Registration Steps & Multi-State FDC Routing/i),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Add State-Specific Step/i), {
      target: { value: 'Ward Chief Attestation Letter' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Add Step/i }));
    expect(
      screen.getByText('Ward Chief Attestation Letter'),
    ).toBeInTheDocument();

    const waiverBtns = screen.getAllByRole('button', { name: /Grant Waiver/i });
    fireEvent.click(waiverBtns[0]);
    expect(screen.getByText(/Super Admin Waived/i)).toBeInTheDocument();
  });

  it('RG-14..RG-18: prepares de-registration dossier, authorises via Director 2FA OTP, nullifies certificate, and supports appeal reinstatement', () => {
    render(<DeregistrationScreen />);
    expect(
      screen.getByText(/Statutory De-Registration & Certificate Nullification/i),
    ).toBeInTheDocument();

    // Stage 1: Processor prepares dossier
    fireEvent.click(
      screen.getByRole('button', {
        name: /Submit Dossier to State Director for 2FA OTP Approval/i,
      }),
    );

    // Stage 2: Director 2FA OTP sign-off
    fireEvent.click(
      screen.getByRole('button', {
        name: /Enter Director 2FA OTP & Nullify Certificate/i,
      }),
    );
    fireEvent.click(screen.getByRole('button', { name: /Auto-fill code/i }));
    fireEvent.click(
      screen.getByRole('button', { name: /Verify OTP & Nullify Certificate/i }),
    );

    expect(
      screen.getAllByText(/De-Registered & Certificate Nullified/i).length,
    ).toBeGreaterThan(0);

    // Appeal Reinstatement via 2FA OTP
    fireEvent.click(
      screen.getByRole('button', {
        name: /Uphold Statutory Appeal & Reinstate/i,
      }),
    );
    fireEvent.click(screen.getByRole('button', { name: /Auto-fill code/i }));
    fireEvent.click(
      screen.getByRole('button', {
        name: /Verify OTP & Reinstate Cooperative/i,
      }),
    );
    expect(
      screen.getAllByText(/Active \(Certified\)/i).length,
    ).toBeGreaterThan(0);
  });
});
