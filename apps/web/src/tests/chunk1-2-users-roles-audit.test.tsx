import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  AuditTrailScreen,
  RolesGroupsScreen,
  UserFormScreen,
  UsersScreen,
} from '@/features/shared-admin';
import { useAuthStore } from '@/stores/use-auth-store';

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
  }),
  usePathname: () => '/admin/users',
}));

function renderWithProviders(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });
  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>,
  );
}

describe('Chunk 1.2 — SH-06 Users, SH-07 User Form, SH-08 Roles & SH-09 Audit Trail', () => {
  beforeEach(() => {
    useAuthStore.getState().switchRolePersona('SUPER_ADMIN');
  });

  it('SH-06: renders Users directory, Maker-Checker Branch Admin approval queue, and approves a pending branch admin', async () => {
    renderWithProviders(<UsersScreen />);

    await waitFor(() => {
      expect(
        screen.getByText(/New Branch Administrators Awaiting Checker Approval/i),
      ).toBeInTheDocument();
      expect(
        screen.getAllByText(/Mr\. Adewale Ogunbiyi/i).length,
      ).toBeGreaterThan(0);
    });

    // Approve first pending branch administrator in Maker-Checker queue
    const approveBtns = screen.getAllByRole('button', {
      name: /Approve & Activate/i,
    });
    fireEvent.click(approveBtns[0]);

    await waitFor(() => {
      expect(
        screen.getByText(/New Branch Administrators Awaiting Checker Approval \(1\)/i),
      ).toBeInTheDocument();
    });
  });

  it('SH-07: renders User Form with format hints above inputs and validates on blur/interaction', async () => {
    renderWithProviders(<UserFormScreen />);

    const nameInput = screen.getByLabelText(/Full Official Name/i);
    expect(nameInput).toHaveAttribute('autocomplete', 'name');
    expect(nameInput).toHaveAttribute('aria-describedby', 'fullname-hint');

    // Trigger blur after short invalid input
    fireEvent.change(nameInput, { target: { value: 'A' } });
    fireEvent.blur(nameInput);

    await waitFor(() => {
      expect(
        screen.getByText(/Enter the user’s full official name/i),
      ).toBeInTheDocument();
      expect(nameInput).toHaveAttribute(
        'aria-describedby',
        'fullname-hint fullname-error',
      );
    });
  });

  it('SH-08: renders Roles & Privilege Matrix and displays grouped capabilities for selected role', async () => {
    renderWithProviders(<RolesGroupsScreen />);

    await waitFor(() => {
      expect(
        screen.getByText(/Roles, Groups & Privilege Matrix/i),
      ).toBeInTheDocument();
      expect(
        screen.getByText(/Issue & Revalidate Unique Certificates/i),
      ).toBeInTheDocument();
    });
  });

  it('SH-09: renders System-Wide Immutable Audit Trail and opens Before/After Diff Inspector', async () => {
    renderWithProviders(<AuditTrailScreen />);

    await waitFor(() => {
      expect(
        screen.getByText(
          /Approved Registration Application & Authorised Unique Certificate/i,
        ),
      ).toBeInTheDocument();
    });

    const inspectBtns = screen.getAllByRole('button', { name: /Inspect Diff/i });
    fireEvent.click(inspectBtns[0]);

    await waitFor(() => {
      expect(
        screen.getByText(/Before \/ After State Mutation Diff/i),
      ).toBeInTheDocument();
      expect(
        screen.getByText(/PENDING_APPROVAL/i),
      ).toBeInTheDocument();
    });
  });
});
