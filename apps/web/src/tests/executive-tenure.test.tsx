import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { EnumerationQuestionnaireScreen } from '@/features/enumeration/components/enumeration-questionnaire-screen';
import { ExecutiveTenureScreen } from '@/features/governance/components/executive-tenure-screen';
import { useAuthStore } from '@/stores/use-auth-store';
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
  }),
  usePathname: () => '/coophub/governance/executive-tenure',
  useSearchParams: () => new URLSearchParams(),
}));

describe('Principal Executive Officers Tenure (Onboarding & Dedicated View)', () => {
  beforeEach(() => {
    useAuthStore.setState({
      isAuthenticated: true,
      user: {
        id: 'USR-ADMIN',
        fullName: 'Director of Cooperatives',
        email: 'director@coophub.gov',
        phone: '+234 800 000 0000',
        role: 'SUPER_ADMIN',
        roleLabel: 'Super Admin',
        defaultPlatform: 'coophub',
        allowedPlatforms: ['coophub', 'coopatrix'],
        countryId: 'NG',
        permissions: [
          'enumeration.entry',
          'governance.view',
          'governance.broadcast',
        ],
      },
    });
    useContextScopeStore.getState().setActiveCountry('NG');
  });

  it('renders Tenure Start Date and Tenure End Date inputs for Principal Executive Officers on onboarding', () => {
    render(<EnumerationQuestionnaireScreen />);

    expect(
      screen.getByLabelText(/Tenure Start Date \(Came In\)/i, {
        selector: '#president-tenure-start',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText(/Tenure End Date \(Goes Out\)/i, {
        selector: '#president-tenure-end',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText(/Tenure Start Date \(Came In\)/i, {
        selector: '#secretary-tenure-start',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText(/Tenure End Date \(Goes Out\)/i, {
        selector: '#treasurer-tenure-end',
      }),
    ).toBeInTheDocument();
  });

  it('displays officer entry/exit tenure dates and allows updating tenure on ExecutiveTenureScreen', () => {
    render(<ExecutiveTenureScreen />);

    expect(
      screen.getByRole('heading', {
        name: /Principal Executive Officers Tenure/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Came In \(Start Date\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Goes Out \(End Date\)/i)).toBeInTheDocument();

    const updateButtons = screen.getAllByRole('button', {
      name: /Update Tenure/i,
    });
    expect(updateButtons.length).toBeGreaterThan(0);

    fireEvent.click(updateButtons[0]);
    expect(
      screen.getByRole('heading', { name: /Update Executive Officer Tenure/i }),
    ).toBeInTheDocument();

    const startBtn = screen.getByLabelText(/Tenure Start Date \(Came In\)/i);
    fireEvent.click(startBtn);
    const dayButtonsStart = screen.getAllByRole('button', { name: /15th,/i });
    fireEvent.click(dayButtonsStart[0]);

    const endBtn = screen.getByLabelText(/Tenure End Date \(Goes Out\)/i);
    fireEvent.click(endBtn);
    const dayButtonsEnd = screen.getAllByRole('button', { name: /20th,/i });
    fireEvent.click(dayButtonsEnd[0]);

    fireEvent.click(screen.getByRole('button', { name: /Save Tenure Dates/i }));

    const firstCoop = useKadunaDemoStore.getState().cooperatives[0];
    expect(firstCoop.trustees[0].tenureStartDate).toMatch(/^\d{4}-\d{2}-15$/);
    expect(firstCoop.trustees[0].tenureEndDate).toMatch(/^\d{4}-\d{2}-20$/);
  });
});
