import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { sharedShellService } from '../services/shared-shell.service';
import {
  SEED_STATES_OR_REGIONS,
  useContextScopeStore,
} from '@/stores/use-context-scope-store';
import { useAuthStore } from '@/stores/use-auth-store';
import type { UserRoleCode } from '@/types';
import type {
  PasswordResetConfirmValues,
  PasswordResetRequestValues,
  SignInFormValues,
} from '../schemas/auth.schema';

export const sharedShellKeys = {
  all: ['shared-shell'] as const,
  dashboard: (
    platform: 'coophub' | 'coopatrix',
    countryId: string,
    stateId?: string,
    cooperativeId?: string,
  ) =>
    [
      ...sharedShellKeys.all,
      'dashboard',
      platform,
      countryId,
      stateId ?? 'ALL',
      cooperativeId ?? 'DEFAULT',
    ] as const,
  notifications: () => [...sharedShellKeys.all, 'notifications'] as const,
};

/**
 * SH-04 Home Dashboard Query Hook
 */
export function useHomeDashboard() {
  const {
    activePlatform,
    activeCountry,
    activeStateId,
    activeCooperativeId,
    activeCooperativeName,
  } = useContextScopeStore();

  const stateUnit = SEED_STATES_OR_REGIONS.find((s) => s.id === activeStateId);

  return useQuery({
    queryKey: sharedShellKeys.dashboard(
      activePlatform,
      activeCountry.id,
      activeStateId,
      activeCooperativeId,
    ),
    queryFn: () =>
      sharedShellService.getHomeDashboardSummary({
        platform: activePlatform,
        currencySymbol: activeCountry.currencySymbol,
        countryName: activeCountry.name,
        level1Label: activeCountry.addressLabels.level1,
        stateName: stateUnit?.name,
        cooperativeName: activeCooperativeName,
      }),
  });
}

/**
 * SH-05 Notifications Query & Mutation Hooks
 */
export function useNotifications() {
  return useQuery({
    queryKey: sharedShellKeys.notifications(),
    queryFn: () => sharedShellService.getNotifications(),
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => sharedShellService.markNotificationRead(id),
    onSuccess: (updated) => {
      queryClient.setQueryData(sharedShellKeys.notifications(), updated);
    },
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => sharedShellService.markAllNotificationsRead(),
    onSuccess: (updated) => {
      queryClient.setQueryData(sharedShellKeys.notifications(), updated);
    },
  });
}

/**
 * SH-01 Sign-In Mutation Hook
 */
export function useSignInMutation() {
  const loginAs = useAuthStore((s) => s.loginAs);
  const setActivePlatform = useContextScopeStore((s) => s.setActivePlatform);

  return useMutation({
    mutationFn: (values: SignInFormValues & { demoRole?: UserRoleCode }) =>
      sharedShellService.signIn(values),
    onSuccess: ({ user }) => {
      loginAs(user.role);
      setActivePlatform(user.defaultPlatform);
    },
  });
}

/**
 * SH-02 Password Reset Mutation Hooks
 */
export function usePasswordResetRequestMutation() {
  return useMutation({
    mutationFn: (values: PasswordResetRequestValues) =>
      sharedShellService.requestPasswordReset(values),
  });
}

export function usePasswordResetConfirmMutation() {
  return useMutation({
    mutationFn: (values: PasswordResetConfirmValues) =>
      sharedShellService.confirmPasswordReset(values),
  });
}
