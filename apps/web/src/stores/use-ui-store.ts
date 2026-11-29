'use client';

import { create } from 'zustand';
import i18n, { getLanguageMetadata } from '@/lib/i18n';
import type { SupportedLanguageCode } from '@/types';

export type ThemePreference = 'light' | 'dark' | 'system';

function applyDomTheme(resolved: 'light' | 'dark') {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.toggle('dark', resolved === 'dark');
  root.setAttribute('data-theme', resolved);
  const meta = document.querySelector<HTMLMetaElement>(
    'meta[name="color-scheme"]',
  );
  if (meta) {
    meta.content = resolved;
  }
  try {
    localStorage.setItem('color-scheme', resolved);
  } catch {
    // Ignore storage block errors
  }
}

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
  toggleTheme: () => void;
  setLanguage: (lang: SupportedLanguageCode) => void;
  toggleTranslationInspector: () => void;
}

export const useUiStore = create<UiState>((set, get) => ({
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
    const resolved: 'light' | 'dark' =
      theme === 'dark' ? 'dark' : 'light';
    applyDomTheme(resolved);
    set({ theme: resolved });
  },

  toggleTheme: () => {
    // Always invert the currently rendered scheme on the very first click
    let isCurrentlyDark = get().theme === 'dark';
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      isCurrentlyDark =
        root.classList.contains('dark') ||
        root.getAttribute('data-theme') === 'dark';
    }
    const next: 'light' | 'dark' = isCurrentlyDark ? 'light' : 'dark';
    applyDomTheme(next);
    set({ theme: next });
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
