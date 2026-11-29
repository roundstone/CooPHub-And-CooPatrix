'use client';

import { create } from 'zustand';
import i18n, { getLanguageMetadata } from '@/lib/i18n';
import type { SupportedLanguageCode } from '@/types';

export type ThemePreference = 'system' | 'light' | 'dark';

export interface UiState {
  sidebarCollapsed: boolean;
  mobileSidebarOpen: boolean;
  theme: ThemePreference;
  language: SupportedLanguageCode;
  direction: 'ltr' | 'rtl';
  translationInspectorEnabled: boolean;
  toggleSidebar: () => void;
  setMobileSidebarOpen: (open: boolean) => void;
  setTheme: (theme: ThemePreference) => void;
  setLanguage: (lang: SupportedLanguageCode) => void;
  toggleTranslationInspector: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  sidebarCollapsed: false,
  mobileSidebarOpen: false,
  theme: 'light',
  language: 'en',
  direction: 'ltr',
  translationInspectorEnabled: false,

  toggleSidebar: () =>
    set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),

  setMobileSidebarOpen: (open) => set({ mobileSidebarOpen: open }),

  setTheme: (theme) => {
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      root.classList.remove('dark');
      root.removeAttribute('data-theme');
      if (theme === 'dark') {
        root.classList.add('dark');
        root.setAttribute('data-theme', 'dark');
      } else if (theme === 'light') {
        root.setAttribute('data-theme', 'light');
      }
    }
    set({ theme });
  },

  setLanguage: (lang) => {
    const meta = getLanguageMetadata(lang);
    i18n.changeLanguage(lang);
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('lang', lang);
      document.documentElement.setAttribute('dir', meta.direction);
    }
    set({
      language: lang,
      direction: meta.direction,
    });
  },

  toggleTranslationInspector: () =>
    set((state) => ({
      translationInspectorEnabled: !state.translationInspectorEnabled,
    })),
}));
