import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { useAuthStore } from '@/stores/use-auth-store';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';
import { CoopayLeviesScreen } from '@/features/coopay/components/coopay-levies-screen';
import { AccountSubmissionScreen } from '@/features/account-submission/components/account-submission-screen';

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
  }),
  usePathname: () => '/coophub/coopay',
}));

describe('Kaduna Demo Chunk C — CooPay Levies/Collections & Annual Account Submissions', () => {
  beforeEach(() => {
    useAuthStore.getState().switchRolePersona('SUPER_ADMIN');
    useKadunaDemoStore.getState().resetKadunaDemo();
  });

  it('pays a pending CooPay statutory levy invoice and generates an official receipt reference', () => {
    // INV-KD-2026-002 is Pending Payment (₦125,000 for Zazzau Sunrise)
    const pendingBefore = useKadunaDemoStore
      .getState()
      .levyInvoices.find((i) => i.id === 'INV-KD-2026-002');
    expect(pendingBefore?.status).toBe('Pending Payment');

    useKadunaDemoStore
      .getState()
      .payLevyInvoice(
        'INV-KD-2026-002',
        'CooPay Online Instant Transfer',
        'First Bank of Nigeria Limited',
      );

    const paidAfter = useKadunaDemoStore
      .getState()
      .levyInvoices.find((i) => i.id === 'INV-KD-2026-002');
    expect(paidAfter?.status).toBe('Paid & Verified');
    expect(paidAfter?.receiptNumber).toMatch(/^RCP-KD-2026-/);
    expect(paidAfter?.paymentReference).toMatch(/^COOPAY-NG-KD-/);
  });

  it('supports bank teller evidence upload and subsequent regulator treasury verification', () => {
    useKadunaDemoStore
      .getState()
      .payLevyInvoice(
        'INV-KD-2026-002',
        'Bank Branch Teller Upload',
        'Zenith Bank Plc',
        'ZEN-KD-99401',
        true,
      );

    const uploaded = useKadunaDemoStore
      .getState()
      .levyInvoices.find((i) => i.id === 'INV-KD-2026-002');
    expect(uploaded?.status).toBe('Bank Teller Evidence Uploaded');
    expect(uploaded?.tellerNumber).toBe('ZEN-KD-99401');

    useKadunaDemoStore.getState().verifyTellerInvoice('INV-KD-2026-002');
    const verified = useKadunaDemoStore
      .getState()
      .levyInvoices.find((i) => i.id === 'INV-KD-2026-002');
    expect(verified?.status).toBe('Paid & Verified');
    expect(verified?.receiptNumber).toBeDefined();
  });

  it('transitions Annual Account Submissions across Submitted, Under Review, Accepted, and Queried states', () => {
    const targetSubId = 'AS-KD-2026-001';
    expect(
      useKadunaDemoStore
        .getState()
        .accountSubmissions.find((s) => s.id === targetSubId)?.status,
    ).toBe('Under Review');

    useKadunaDemoStore
      .getState()
      .updateAccountSubmissionStatus(
        targetSubId,
        'Accepted',
        'Alhaji Suleiman Abdulkadir',
        'Statutory reserve and audit report verified.',
      );

    expect(
      useKadunaDemoStore
        .getState()
        .accountSubmissions.find((s) => s.id === targetSubId)?.status,
    ).toBe('Accepted');

    useKadunaDemoStore
      .getState()
      .updateAccountSubmissionStatus(
        targetSubId,
        'Queried',
        'Hajiya Zainab Lawal',
        'Attach signed fixed-asset depreciation schedule.',
      );

    expect(
      useKadunaDemoStore
        .getState()
        .accountSubmissions.find((s) => s.id === targetSubId)?.status,
    ).toBe('Queried');
  });

  it('renders CoopayLeviesScreen and AccountSubmissionScreen and allows authorizing payment in UI', () => {
    render(<CoopayLeviesScreen />);
    expect(
      screen.getByText(
        /CooPay Statutory Levies, Payments & Regulator Collections/i,
      ),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/CP-KD-2026-8894/i).length).toBeGreaterThan(0);

    const payBtn = screen.getByRole('button', {
      name: /Authorize Instant Payment/i,
    });
    fireEvent.click(payBtn);

    expect(
      screen.getByText(/Official CooPay Receipt Issued/i),
    ).toBeInTheDocument();

    render(<AccountSubmissionScreen />);
    expect(
      screen.getByText(
        /Annual Account Submissions & Regulator Audit Workbench/i,
      ),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/RET-KD-2026-00142/i).length).toBeGreaterThan(0);
  });

  it('enforces RBAC permission boundaries when an unauthorized role accesses CooPay or Account Submission', () => {
    useAuthStore.getState().switchRolePersona('DATA_CLERK');

    render(<CoopayLeviesScreen />);
    expect(
      screen.getByText(/Access Restricted for Current Role or Jurisdiction/i),
    ).toBeInTheDocument();
  });
});
