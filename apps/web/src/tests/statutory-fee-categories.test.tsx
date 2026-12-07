import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import { ConfigurableValuesScreen } from '@/features/shared-admin/components/configurable-values-screen';
import { CoopayLeviesScreen } from '@/features/coopay/components/coopay-levies-screen';
import { useAuthStore } from '@/stores/use-auth-store';
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
  }),
  usePathname: () => '/admin/configurable-values',
  useSearchParams: () => new URLSearchParams(),
}));

function renderWithQuery(ui: React.ReactElement) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>{ui}</QueryClientProvider>,
  );
}

describe('Admin Statutory Fee / Levy Category Management', () => {
  beforeEach(() => {
    useAuthStore.setState({
      isAuthenticated: true,
      user: {
        id: 'USR-ADMIN',
        fullName: 'Super Administrator',
        email: 'admin@coophub.gov',
        phone: '+234 800 000 0000',
        role: 'SUPER_ADMIN',
        roleLabel: 'Super Admin',
        defaultPlatform: 'coophub',
        allowedPlatforms: ['coophub', 'coopatrix'],
        countryId: 'NG',
        permissions: [
          'admin.configs.manage',
          'admin.roles.manage',
          'coopay.levies.configure',
          'coopay.levies.pay',
          'coopay.payments.verify',
        ],
      },
    });
    useContextScopeStore.getState().setActiveCountry('NG');
  });

  it('allows admin to add a Statutory Fee / Levy Category and reflects it in CooPay Levies', async () => {
    renderWithQuery(<ConfigurableValuesScreen />);

    const addBtn = await screen.findByRole('button', {
      name: /Add Fee \/ Levy Category/i,
    });
    fireEvent.click(addBtn);

    fireEvent.change(screen.getByLabelText(/Category Name \*/i), {
      target: { value: 'Annual Cooperative Inspection Levy' },
    });
    fireEvent.change(screen.getByLabelText(/Default Amount/i), {
      target: { value: '45000' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Add Category/i }));

    expect(
      useKadunaDemoStore
        .getState()
        .statutoryFeeCategories.some(
          (c) =>
            c.name === 'Annual Cooperative Inspection Levy' &&
            c.defaultAmount === 45000,
        ),
    ).toBe(true);

    renderWithQuery(<CoopayLeviesScreen />);
    fireEvent.click(
      screen.getByRole('button', { name: /Issue New Statutory Levy Invoice/i }),
    );
    expect(
      screen.getByRole('link', { name: /Manage Categories/i }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('combobox', { name: /Statutory Fee Category/i }),
    );
    expect(
      screen.getByRole('option', {
        name: /Annual Cooperative Inspection Levy/i,
      }),
    ).toBeInTheDocument();
  });

  it('allows DEPUTY_REGISTRAR and LOCAL_CAO to issue invoices and syncs target cooperative with active country/state scope', () => {
    useKadunaDemoStore.getState().resetKadunaDemo();
    useAuthStore.getState().switchRolePersona('LOCAL_CAO');
    useContextScopeStore.getState().setActiveCountry('KE');

    renderWithQuery(<CoopayLeviesScreen />);

    const issueBtn = screen.getByRole('button', {
      name: /Issue New Statutory Levy Invoice/i,
    });
    expect(issueBtn).toBeInTheDocument();
    fireEvent.click(issueBtn);

    const beforeCount = useKadunaDemoStore.getState().levyInvoices.length;
    fireEvent.click(
      screen.getByRole('button', { name: /^Issue Invoice$/i }),
    );

    const afterInvoices = useKadunaDemoStore.getState().levyInvoices;
    expect(afterInvoices.length).toBe(beforeCount + 1);
    // Should match Kenya cooperative scope, not stale Nigeria default
    expect(afterInvoices[0].cooperativeId).toContain('KE');

    // Deputy Registrar also has invoicing access
    useAuthStore.getState().switchRolePersona('DEPUTY_REGISTRAR');
    expect(
      useAuthStore
        .getState()
        .user?.permissions.includes('coopay.levies.configure'),
    ).toBe(true);
    expect(
      useAuthStore
        .getState()
        .user?.permissions.includes('coopay.payments.verify'),
    ).toBe(true);
  });
});
