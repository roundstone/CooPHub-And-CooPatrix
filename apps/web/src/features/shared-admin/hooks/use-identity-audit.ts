import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { identityAuditService } from '../services/identity-audit.service';
import { useAuthStore } from '@/stores/use-auth-store';
import type { PermissionKey, UserRoleCode } from '@/types';
import type { UserFormValues } from '../types/identity-audit.types';

export const identityAuditKeys = {
  all: ['identity-audit'] as const,
  users: () => [...identityAuditKeys.all, 'users'] as const,
  userDetail: (id: string) => [...identityAuditKeys.all, 'users', id] as const,
  roles: () => [...identityAuditKeys.all, 'roles'] as const,
  auditTrail: () => [...identityAuditKeys.all, 'audit-trail'] as const,
};

export function useManagedUsers() {
  return useQuery({
    queryKey: identityAuditKeys.users(),
    queryFn: () => identityAuditService.getUsers(),
  });
}

export function useManagedUserDetail(id?: string) {
  return useQuery({
    queryKey: identityAuditKeys.userDetail(id ?? ''),
    queryFn: () => (id ? identityAuditService.getUserById(id) : undefined),
    enabled: Boolean(id),
  });
}

export function useSaveUserMutation() {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);

  return useMutation({
    mutationFn: (params: { id?: string; values: UserFormValues }) =>
      identityAuditService.saveUser({
        ...params,
        actorName: user.fullName,
        actorRole: user.roleLabel,
        actorEmail: user.email,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: identityAuditKeys.users() });
      queryClient.invalidateQueries({ queryKey: identityAuditKeys.auditTrail() });
    },
  });
}

export function useDecideMakerCheckerUserMutation() {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);

  return useMutation({
    mutationFn: (params: {
      userId: string;
      decision: 'APPROVE' | 'REJECT';
      notes?: string;
    }) =>
      identityAuditService.decideMakerCheckerUser({
        ...params,
        checkerName: user.fullName,
        checkerRole: user.roleLabel,
        checkerEmail: user.email,
      }),
    onSuccess: (updated) => {
      queryClient.setQueryData(identityAuditKeys.users(), updated);
      queryClient.invalidateQueries({ queryKey: identityAuditKeys.auditTrail() });
    },
  });
}

export function useAdminResetPasswordMutation() {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);

  return useMutation({
    mutationFn: (userId: string) =>
      identityAuditService.adminResetUserPassword({
        userId,
        actorName: user.fullName,
        actorRole: user.roleLabel,
        actorEmail: user.email,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: identityAuditKeys.auditTrail() });
    },
  });
}

export function useRolesAndGroups() {
  return useQuery({
    queryKey: identityAuditKeys.roles(),
    queryFn: () => identityAuditService.getRolesAndGroups(),
  });
}

export function useUpdateRolePermissionsMutation() {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);

  return useMutation({
    mutationFn: (params: { role: UserRoleCode; permissions: PermissionKey[] }) =>
      identityAuditService.updateRolePermissions({
        ...params,
        actorName: user.fullName,
        actorRole: user.roleLabel,
        actorEmail: user.email,
      }),
    onSuccess: (updated) => {
      queryClient.setQueryData(identityAuditKeys.roles(), updated);
      queryClient.invalidateQueries({ queryKey: identityAuditKeys.auditTrail() });
    },
  });
}

export function useAuditTrail() {
  return useQuery({
    queryKey: identityAuditKeys.auditTrail(),
    queryFn: () => identityAuditService.getAuditTrail(),
  });
}
