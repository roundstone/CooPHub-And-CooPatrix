import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { NonFinancialSectorsScreen } from '@/features/non-financial';
import { useAuthStore } from '@/stores/use-auth-store';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/coopatrix/sectors',
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    info: vi.fn(),
    warning: vi.fn(),
    error: vi.fn(),
  },
}));

describe('Phase 11 — Non-Financial Sector Verticals (NF-01..NF-35)', () => {
  beforeEach(() => {
    useAuthStore.getState().switchRolePersona('SUPER_ADMIN');
    useKadunaDemoStore.getState().resetKadunaDemo();
  });

  it('operates Produce deliveries, Livestock AMCU, Dairy UHT, Supermarket POS, and Consultancy tabs', () => {
    render(<NonFinancialSectorsScreen />);
    expect(
      screen.getByText(/Non-Financial Sector Verticals Workbench/i),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Commodity \/ Craft Item \*/i), {
      target: { value: 'Sesame Seed (Export Grade)' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: /Tag & Weigh Delivery/i }),
    );
    expect(
      screen.getByText(/Sesame Seed \(Export Grade\)/i),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('tab', { name: /Livestock & AMCU/i }),
    );
    expect(
      screen.getByText(/Livestock Traceability, 21-Day Quarantine & AMCU Manifests/i),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('tab', { name: /Dairy Plant & UHT/i }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: /Run UHT Pasteurisation/i }),
    );
    expect(screen.getByText('UHT Processed')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('tab', { name: /Supermarket POS & Loyalty/i }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: /Complete POS Sale & Award Points/i }),
    );
    expect(
      screen.getByText(/Till Roll & Digital Loyalty Points Ledger/i),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('tab', { name: /Consultancy & Tenders/i }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: /Award Consultancy Tender/i }),
    );
    expect(screen.getByText('Tender Awarded')).toBeInTheDocument();

    // Gap Chunk B: Extended Sectors (L1) & Dairy Data-Logger (L3)
    fireEvent.click(
      screen.getByRole('tab', { name: /Dairy Plant & UHT/i }),
    );
    expect(screen.getByLabelText(/Data-Logger CSV:/i)).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('tab', { name: /Extended Sectors \(11\)/i }),
    );
    fireEvent.change(
      screen.getByLabelText(/Activity \/ Batch \/ Wet-Stock Dip Summary \*/i),
      { target: { value: 'Kafanchan Sawmill Timber Batch 04' } },
    );
    fireEvent.click(
      screen.getByRole('button', { name: /Record Sector Operation/i }),
    );
    expect(
      screen.getByText('Kafanchan Sawmill Timber Batch 04'),
    ).toBeInTheDocument();
  });
});
