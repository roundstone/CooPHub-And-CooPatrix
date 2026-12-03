import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { CoopatrixBranchesHierarchyScreen } from '@/features/coopatrix-setup';
import { MembershipOperationsScreen } from '@/features/membership';
import { SharesRegisterScreen } from '@/features/general-services';
import { useAuthStore } from '@/stores/use-auth-store';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/coopatrix/setup/branches',
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    info: vi.fn(),
    warning: vi.fn(),
    error: vi.fn(),
  },
}));

describe('Phase 6 — Coopatrix Branches, Membership Ops & Share Register (CS-01..10, MB-05..14, GS-01..04)', () => {
  beforeEach(() => {
    useAuthStore.getState().switchRolePersona('SUPER_ADMIN');
    useKadunaDemoStore.getState().resetKadunaDemo();
  });

  it('creates a branch request as Maker and activates it as Checker', () => {
    render(<CoopatrixBranchesHierarchyScreen />);
    expect(
      screen.getByText(/Cooperative Hierarchy, Branches & Maker-Checker Admin/i),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Branch or Unit Name \*/i), {
      target: { value: 'Kafanchan Dairy Sub-Unit' },
    });
    fireEvent.change(screen.getByLabelText(/Assigned Branch Administrator \*/i), {
      target: { value: 'Yusuf Danladi' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: /Submit Branch for Checker Approval/i }),
    );
    expect(screen.getByText('Kafanchan Dairy Sub-Unit')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('tab', { name: /Maker-Checker Activation Queue/i }),
    );
    const approveBtns = screen.getAllByRole('button', {
      name: /Approve & Activate/i,
    });
    fireEvent.click(approveBtns[0]);
    expect(screen.getAllByText('Active').length).toBeGreaterThan(0);
  });

  it('assesses membership applicants, opens barcode passbook, and allots shares', () => {
    render(<MembershipOperationsScreen />);
    const approveBtns = screen.getAllByRole('button', {
      name: /Approve & Assign ID/i,
    });
    fireEvent.click(approveBtns[0]);
    expect(screen.getAllByText(/Print Decision Letter/i).length).toBeGreaterThan(0);

    fireEvent.click(
      screen.getByRole('tab', { name: /Barcode Lookup & Passbook/i }),
    );
    expect(screen.getByText(/Digital Passbook —/i)).toBeInTheDocument();

    render(<SharesRegisterScreen />);
    fireEvent.click(
      screen.getByRole('button', { name: /Allot Shares/i }),
    );
    expect(
      screen.getByText(/Member Shareholding Register & Certificates/i),
    ).toBeInTheDocument();
  });
});
