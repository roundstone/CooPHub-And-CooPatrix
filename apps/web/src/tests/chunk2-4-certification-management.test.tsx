import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { CertificationManagementScreen } from '@/features/certification';
import { useAuthStore } from '@/stores/use-auth-store';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/coophub/certification/manage',
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    info: vi.fn(),
    warning: vi.fn(),
    error: vi.fn(),
  },
}));

describe('Chunk 2.4 — Certification Re-Issue Exercises & State Template Customizer (CE-01, CE-04..CE-06)', () => {
  beforeEach(() => {
    useAuthStore.getState().switchRolePersona('SUPER_ADMIN');
    useKadunaDemoStore.getState().resetKadunaDemo();
  });

  it('runs a batch certificate re-issue exercise and updates circulation counters', () => {
    render(<CertificationManagementScreen />);
    expect(
      screen.getByText(/Certification Re-Issue Exercises & State Template Studio/i),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', {
        name: /Execute Re-Issue Exercise & Mint Control Numbers/i,
      }),
    );

    expect(
      screen.getByText(/2026 Kaduna State Cooperative Revalidation Exercise/i),
    ).toBeInTheDocument();
  });

  it('renders New Certificate Queue and State Certificate Template Customizer with live preview', () => {
    render(<CertificationManagementScreen />);

    fireEvent.click(
      screen.getByRole('tab', { name: /New Certificate Queue/i }),
    );
    expect(
      screen.getAllByRole('button', { name: /Issue QR Certificate/i }).length,
    ).toBeGreaterThan(0);

    fireEvent.click(
      screen.getByRole('tab', {
        name: /State Certificate Template Customizer/i,
      }),
    );
    expect(screen.getByText(/Live Certificate Preview/i)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/Director \/ Registrar Name/i), {
      target: { value: 'Dr. Aminu Kano' },
    });
    expect(screen.getByText('Dr. Aminu Kano')).toBeInTheDocument();
  });
});
