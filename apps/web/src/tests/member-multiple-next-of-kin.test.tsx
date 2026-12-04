import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MembershipDirectoryScreen } from '@/features/membership/components/membership-directory-screen';
import { useAuthStore } from '@/stores/use-auth-store';
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
  }),
  usePathname: () => '/coopatrix/membership',
  useSearchParams: () => new URLSearchParams(),
}));

describe('Coopatrix Membership Onboarding — Multiple Next of Kin', () => {
  beforeEach(() => {
    useAuthStore.setState({
      isAuthenticated: true,
      user: {
        id: 'USR-COOP-ADMIN',
        fullName: 'Membership Secretary',
        email: 'secretary@zazzaucoop.ng',
        phone: '+234 800 000 0000',
        role: 'SUPER_ADMIN',
        roleLabel: 'Super Admin',
        defaultPlatform: 'coopatrix',
        allowedPlatforms: ['coophub', 'coopatrix'],
        countryId: 'NG',
        permissions: [
          'membership.manage',
          'membership.assess',
          'membership.teller',
        ],
      },
    });
    useContextScopeStore.getState().setActiveCountry('NG');
  });

  it('allows adding multiple Next of Kin during member onboarding and displays them in Member 360 profile', () => {
    render(<MembershipDirectoryScreen />);

    fireEvent.click(
      screen.getByRole('button', { name: /Register New Member/i }),
    );

    expect(screen.getByText(/Next of Kin \/ Nominees \(1\)/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Add Next of Kin/i }));
    expect(screen.getByText(/Next of Kin \/ Nominees \(2\)/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Next of Kin #2 Full Name \*/i), {
      target: { value: 'Zainab Suleiman' },
    });
    fireEvent.change(
      screen.getAllByLabelText(/Relationship \*/i)[1],
      { target: { value: 'Daughter' } },
    );
    fireEvent.change(
      screen.getAllByLabelText(/Mobile Phone \*/i)[1],
      { target: { value: '+234 809 111 2233' } },
    );

    fireEvent.change(screen.getByLabelText(/Member Full Name \*/i), {
      target: { value: 'Mallam Haruna Danladi' },
    });

    fireEvent.click(
      screen.getByRole('button', {
        name: /Complete Enrollment & Issue Member ID/i,
      }),
    );

    const latestMember = useKadunaDemoStore.getState().members[0];
    expect(latestMember.fullName).toBe('Mallam Haruna Danladi');
    expect(latestMember.nextOfKinList?.length).toBe(2);
    expect(latestMember.nextOfKinList?.[1].fullName).toBe('Zainab Suleiman');

    expect(screen.getByText(/Zainab Suleiman \(Daughter\)/i)).toBeInTheDocument();
  });
});
