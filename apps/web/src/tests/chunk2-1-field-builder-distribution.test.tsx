import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import {
  EnumerationDistributionScreen,
  EnumerationFieldBuilderScreen,
} from '@/features/enumeration';
import { useAuthStore } from '@/stores/use-auth-store';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/coophub/enumeration/field-builder',
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    info: vi.fn(),
    warning: vi.fn(),
    error: vi.fn(),
  },
}));

describe('Chunk 2.1 — Dynamic Questionnaire Field Builder & Distribution (EN-10, EN-09)', () => {
  beforeEach(() => {
    useAuthStore.getState().switchRolePersona('SUPER_ADMIN');
  });

  it('EN-10: renders Field Builder, adds a new custom field, and updates live preview', () => {
    render(<EnumerationFieldBuilderScreen />);
    expect(
      screen.getByText(/Dynamic Questionnaire Field Builder/i),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Field Label/i), {
      target: { value: 'Solar Cold-Chain Capacity' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Add Field/i }));

    expect(
      screen.getAllByText(/Solar Cold-Chain Capacity/i).length,
    ).toBeGreaterThan(0);
  });

  it('EN-09: renders Questionnaire Distribution and logs WhatsApp/Email dispatches', () => {
    render(<EnumerationDistributionScreen />);
    expect(
      screen.getByText(/Questionnaire Distribution/i),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Recipient/i), {
      target: { value: '+234 809 111 2233' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Send via WhatsApp/i }));
    expect(screen.getByText('+234 809 111 2233')).toBeInTheDocument();
  });
});
