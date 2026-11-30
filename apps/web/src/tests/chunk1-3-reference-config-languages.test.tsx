import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import {
  BanksScreen,
  ConfigurableValuesScreen,
  CountriesScreen,
  GeographiesScreen,
} from '@/features/shared-admin';
import { buildZeroInitializedConfigurableProfile } from '@/features/shared-admin/mocks/reference-config.mock';
import { translateTextAutomatically } from '@/lib/i18n/auto-page-translator';
import { useAuthStore } from '@/stores/use-auth-store';
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import { useUiStore } from '@/stores/use-ui-store';

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/countries',
  useRouter: () => ({ push: vi.fn() }),
}));

function renderWithQuery(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });
  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>,
  );
}

describe('Chunk 1.3 — Reference Data, Configurable Thresholds & 7-Language Studio (SH-10..SH-14)', () => {
  beforeEach(() => {
    useAuthStore.getState().switchRolePersona('SUPER_ADMIN');
    useContextScopeStore.getState().setActiveCountry('NG');
  });

  it('SH-10: CountriesScreen renders ICA Africa jurisdictions, measurement units (Kg, Pounds, Litre, Millilitre, Inches, Feet), and dynamic KYC rules', async () => {
    renderWithQuery(<CountriesScreen />);

    expect(
      await screen.findByText('Countries, Currencies & Measurement Systems'),
    ).toBeInTheDocument();

    expect(
      screen.getByText(/Kg • Pounds • Litre • Millilitre • Inches • Feet/i),
    ).toBeInTheDocument();

    // Expand the 34 ICA Africa roster
    fireEvent.click(
      screen.getByRole('button', { name: /View 34 ICA Africa Roster/i }),
    );
    expect(
      await screen.findByText(
        /All 34 ICA Africa Member Countries Supported by CooPHuB & Coopatrix/i,
      ),
    ).toBeInTheDocument();
  });

  it('SH-11: GeographiesScreen drills down Country -> State -> LGA -> Ward and displays Nigeria 38 registration units and CAO assignment', async () => {
    renderWithQuery(<GeographiesScreen />);

    expect(
      await screen.findByText(/States, LGAs, Wards & Area Offices/i),
    ).toBeInTheDocument();

    expect(
      screen.getByText(/Kaduna North Area Cooperative Office/i),
    ).toBeInTheDocument();

    // Inspect all 38 Nigerian Registration Units
    fireEvent.click(
      screen.getByRole('button', {
        name: /Inspect All 38 Nigerian Registration Units/i,
      }),
    );
    expect(
      await screen.findByText(
        /All 38 Cooperative Registration Units in Nigeria/i,
      ),
    ).toBeInTheDocument();
  });

  it('SH-12: BanksScreen automatically scopes financial institutions to the global Top Bar activeCountry', async () => {
    renderWithQuery(<BanksScreen />);

    expect(
      await screen.findByText(
        'Approved Financial Institutions & Banks Directory',
      ),
    ).toBeInTheDocument();

    // When Top Bar country is Nigeria (NG), Nigerian banks appear and Kenyan banks are hidden
    expect(
      screen.getByText('First Bank of Nigeria Limited'),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('The Co-operative Bank of Kenya Limited'),
    ).not.toBeInTheDocument();

    // Switching Top Bar country to Kenya (KE) automatically updates BanksScreen to Kenyan banks
    useContextScopeStore.getState().setActiveCountry('KE');
    expect(
      await screen.findByText('The Co-operative Bank of Kenya Limited'),
    ).toBeInTheDocument();
  });

  it('SH-13: ConfigurableValuesScreen renders 4-tier founding member thresholds and enforces the 0-initialized non-compulsory variable field baseline', async () => {
    const zeroBaseline = buildZeroInitializedConfigurableProfile({
      id: 'CFG-TEST-ZERO',
      countryId: 'NG',
      scopeLabel: 'Test Zero Profile',
      currencySymbol: '₦',
      currencyCode: 'NGN',
    });
    expect(
      zeroBaseline.fields.every(
        (f) => f.numericValue === 0 && f.isCompulsory === false,
      ),
    ).toBe(true);

    renderWithQuery(<ConfigurableValuesScreen />);

    expect(
      await screen.findByText(
        'Configurable Values & 4-Tier Membership Thresholds',
      ),
    ).toBeInTheDocument();

    expect(
      screen.getAllByText(
        /Tier 1: Minimum Founding Members — Primary Cooperative/i,
      ).length,
    ).toBeGreaterThan(0);

    // Click Reset All to Zero (0)
    fireEvent.click(
      screen.getByRole('button', {
        name: /Initialize \/ Reset All to Zero \(0\)/i,
      }),
    );

    await waitFor(() => {
      expect(screen.getAllByText('Optional').length).toBeGreaterThan(0);
    });
  });

  it('Automatic 7-Language & RTL Translation Engine translates UI phrases and flips direction for Arabic', () => {
    expect(
      translateTextAutomatically('Approved Financial Institutions & Banks Directory', 'fr'),
    ).toContain('Répertoire des Institutions Financières');

    expect(
      translateTextAutomatically('Countries, Currencies & Measurement Systems', 'sw'),
    ).toContain('Nchi, Sarafu');

    useUiStore.getState().setLanguage('ar');
    expect(useUiStore.getState().direction).toBe('rtl');
    useUiStore.getState().setLanguage('en');
    expect(useUiStore.getState().direction).toBe('ltr');
  });
});
