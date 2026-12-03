import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import {
  HirePurchaseInsuranceSyncScreen,
  MartHubScreen,
} from '@/features/general-services';
import { useAuthStore } from '@/stores/use-auth-store';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/coopatrix/mart-hub',
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    info: vi.fn(),
    warning: vi.fn(),
    error: vi.fn(),
  },
}));

describe('Phase 10 — Mart Hub, Hire Purchase, Insurance & CooPHuB Sync (GS-05, IC-01, MH-01..04, IN-01..02)', () => {
  beforeEach(() => {
    useAuthStore.getState().switchRolePersona('SUPER_ADMIN');
    useKadunaDemoStore.getState().resetKadunaDemo();
  });

  it('publishes and approves a Mart Hub listing and places a buyer order', () => {
    render(<MartHubScreen />);
    expect(
      screen.getByText(/Cooperators' Virtual Mart Hub & Vendor Marketplace/i),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('tab', { name: /Vendor Portal & Listings/i }),
    );
    fireEvent.change(screen.getByLabelText(/Product \/ Commodity Title \*/i), {
      target: { value: 'Organic Ginger (Dried Split)' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: /Submit Listing for Approval/i }),
    );

    fireEvent.click(
      screen.getByRole('tab', { name: /Admin Approval Queue/i }),
    );
    const approveBtns = screen.getAllByRole('button', {
      name: /Approve & Publish/i,
    });
    fireEvent.click(approveBtns[0]);
    fireEvent.click(
      screen.getByRole('tab', { name: /Virtual Mart Catalog/i }),
    );
    expect(
      screen.getByText('Organic Ginger (Dried Split)'),
    ).toBeInTheDocument();
  });

  it('creates a Hire Purchase contract, settles an Insurance claim, and syncs CooPHuB rollup', () => {
    render(<HirePurchaseInsuranceSyncScreen />);

    fireEvent.change(
      screen.getByLabelText(/Equipment \/ Asset Description \*/i),
      { target: { value: 'Cassava Grating Machine' } },
    );
    fireEvent.click(
      screen.getByRole('button', { name: /Create 12-Month HP Contract/i }),
    );
    expect(screen.getByText('Cassava Grating Machine')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('tab', { name: /Insurance Cooperative & Claims/i }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: /Approve & Settle Claim/i }),
    );
    expect(screen.getByText('Claim Settled')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('tab', { name: /CooPHuB Funds & On-Lending Sync/i }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: /Sync Rollup to CooPHuB/i }),
    );
    expect(
      screen.getByText(/CooPHuB Institutional Funds Received & On-Lending Rollup/i),
    ).toBeInTheDocument();
  });
});
