import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { EnumerationWorkbenchScreen } from '@/features/enumeration';
import { useAuthStore } from '@/stores/use-auth-store';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/coophub/enumeration/workbench',
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    info: vi.fn(),
    warning: vi.fn(),
    error: vi.fn(),
  },
}));

describe('Phase 2 — Data Clerk 5-Stage OCR, Duplicates, Classification & DB Freeze (EN-05..EN-13)', () => {
  beforeEach(() => {
    useAuthStore.getState().switchRolePersona('SUPER_ADMIN');
    useKadunaDemoStore.getState().resetKadunaDemo();
  });

  it('verifies OCR extraction and promotes a cooperative into the 2nd Verified Database', () => {
    const initialCount = useKadunaDemoStore.getState().cooperatives.length;
    render(<EnumerationWorkbenchScreen />);

    expect(
      screen.getByText(/Data Clerk OCR Workbench, Duplicates & Database Governance/i),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: /Verify & Promote to 2nd DB/i }),
    );
    expect(useKadunaDemoStore.getState().cooperatives.length).toBe(
      initialCount + 1,
    );
  });

  it('resolves duplicate pairs, runs Active/Inactive classification sweep, and freezes 1st Database via 2FA OTP', () => {
    render(<EnumerationWorkbenchScreen />);

    // Duplicate Queue tab
    fireEvent.click(screen.getByRole('tab', { name: /Duplicate Queue/i }));
    const confirmBtns = screen.getAllByRole('button', {
      name: /Confirm Distinct/i,
    });
    fireEvent.click(confirmBtns[0]);
    expect(screen.getByText(/Confirmed Distinct/i)).toBeInTheDocument();

    // Classification Rule Engine tab
    fireEvent.click(
      screen.getByRole('tab', { name: /Active \/ Inactive Rule Engine/i }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: /Run Classification Sweep/i }),
    );
    expect(screen.getByText(/Sweep verified & tagged/i)).toBeInTheDocument();

    // 1st vs 2nd Database Freeze tab
    fireEvent.click(
      screen.getByRole('tab', { name: /1st vs\. 2nd Database Freeze/i }),
    );
    fireEvent.click(
      screen.getByRole('button', {
        name: /Freeze 1st Database at Cutoff/i,
      }),
    );
    fireEvent.click(screen.getByRole('button', { name: /Auto-fill code/i }));
    fireEvent.click(
      screen.getByRole('button', { name: /Verify OTP & Freeze 1st DB/i }),
    );
    expect(
      screen.getAllByText(/1st Database Frozen \(Read-Only\)/i).length,
    ).toBeGreaterThan(0);
  });
});
