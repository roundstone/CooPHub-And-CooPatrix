import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import {
  EnumerationQuestionnaireScreen,
  EnumerationRegisterScreen,
} from '@/features/enumeration';
import { getLanguagesForCountry } from '@/lib/i18n';
import { useAuthStore } from '@/stores/use-auth-store';
import { useUiStore } from '@/stores/use-ui-store';
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/coophub/enumeration',
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    info: vi.fn(),
    warning: vi.fn(),
    error: vi.fn(),
  },
}));

describe('Dynamic Country & 3-Level Geography Scope across Screens', () => {
  beforeEach(() => {
    useAuthStore.getState().switchRolePersona('SUPER_ADMIN');
    useKadunaDemoStore.getState().resetKadunaDemo();
    useContextScopeStore.getState().setActiveCountry('NG');
  });

  it('switches Level-2/3 labels and cooperative data dynamically when Kenya is selected', () => {
    useContextScopeStore.getState().setActiveCountry('KE');

    render(<EnumerationQuestionnaireScreen />);
    expect(screen.getByText('Sub-County *')).toBeInTheDocument();
    expect(screen.getByText('Ward *')).toBeInTheDocument();
    expect(screen.queryByText(/Kaduna Sub-County/i)).not.toBeInTheDocument();

    cleanup();
    render(<EnumerationRegisterScreen />);
    expect(
      screen.getAllByText(/Nairobi Greenbelt Dairy & SACCO Society Ltd/i).length,
    ).toBeGreaterThan(0);
    expect(
      screen.queryByText(/Zazzau Sunrise Multipurpose Cooperative Society Ltd/i),
    ).not.toBeInTheDocument();
  });

  it('switches Level-2/3 labels to District & Electoral Area when Ghana is selected', () => {
    useContextScopeStore.getState().setActiveCountry('GH');
    render(<EnumerationQuestionnaireScreen />);
    expect(screen.getByText('District *')).toBeInTheDocument();
    expect(screen.getByText('Electoral Area *')).toBeInTheDocument();
  });

  it('supports Lesotho, Botswana, and Tanzania with 3-level labels and country-scoped languages (English default)', () => {
    expect(getLanguagesForCountry('NG').map((l) => l.code)).toEqual([
      'en',
      'ha',
      'yo',
      'ig',
    ]);
    expect(getLanguagesForCountry('LS').map((l) => l.code)).toEqual([
      'en',
      'st',
    ]);
    expect(getLanguagesForCountry('BW').map((l) => l.code)).toEqual([
      'en',
      'tn',
    ]);
    expect(getLanguagesForCountry('TZ').map((l) => l.code)).toEqual([
      'en',
      'sw',
    ]);

    useContextScopeStore.getState().setActiveCountry('LS');
    render(<EnumerationQuestionnaireScreen />);
    expect(screen.getByText('Constituency *')).toBeInTheDocument();
    expect(screen.getByText('Community Council *')).toBeInTheDocument();

    cleanup();
    useContextScopeStore.getState().setActiveCountry('BW');
    render(<EnumerationQuestionnaireScreen />);
    expect(screen.getByText('Sub-District *')).toBeInTheDocument();
    expect(screen.getByText('Village / Ward *')).toBeInTheDocument();

    // Language persistence across reload
    const storageMap = new Map<string, string>();
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: (key: string) => storageMap.get(key) ?? null,
        setItem: (key: string, value: string) => {
          storageMap.set(key, value);
        },
        removeItem: (key: string) => {
          storageMap.delete(key);
        },
        clear: () => {
          storageMap.clear();
        },
      },
      configurable: true,
    });
    useUiStore.getState().setLanguage('tn');
    useUiStore.setState({ language: 'en', direction: 'ltr' });
    useUiStore.getState().hydrateLanguage();
    expect(useUiStore.getState().language).toBe('tn');
  });
});
