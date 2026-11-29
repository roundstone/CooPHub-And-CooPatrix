import { apiClient, isMockApiMode } from '@/lib/api/client';
import {
  buildHomeDashboardData,
  INITIAL_NOTIFICATIONS,
} from '../mocks/shared-shell.mock';
import type {
  HomeDashboardSummary,
  NotificationItem,
} from '../types/shared-shell.types';
import type {
  PasswordResetConfirmValues,
  PasswordResetRequestValues,
  SignInFormValues,
} from '../schemas/auth.schema';
import { DEMO_ROLE_PERSONAS } from '@/stores/use-auth-store';
import type { UserRoleCode, UserSessionProfile } from '@/types';

// In-memory mock store for notifications so mark-as-read mutations persist across navigation
let mockNotificationsStore: NotificationItem[] = [...INITIAL_NOTIFICATIONS];

export const sharedShellService = {
  /**
   * SH-01: Authenticate user with identifier + password (or demo persona)
   */
  async signIn(
    values: SignInFormValues & { demoRole?: UserRoleCode },
  ): Promise<{ user: UserSessionProfile; token: string }> {
    if (!isMockApiMode()) {
      const { data } = await apiClient.post<{
        user: UserSessionProfile;
        token: string;
      }>('/auth/login', values);
      return data;
    }

    await new Promise((r) => setTimeout(r, 250));

    if (values.identifier.toLowerCase() === 'invalid@error.test') {
      throw {
        status: 401,
        code: 'INVALID_CREDENTIALS',
        message:
          'Invalid login credentials. Check your email, phone number, or Cooperative/Member ID and try again.',
      };
    }

    const matchedPersona =
      (values.demoRole && DEMO_ROLE_PERSONAS[values.demoRole]) ||
      Object.values(DEMO_ROLE_PERSONAS).find(
        (p) =>
          p.email.toLowerCase() === values.identifier.toLowerCase() ||
          p.phone === values.identifier,
      ) ||
      DEMO_ROLE_PERSONAS.SUPER_ADMIN;

    return {
      user: matchedPersona,
      token: `mock-jwt-${matchedPersona.role}-${Date.now()}`,
    };
  },

  /**
   * SH-02 Step 1: Request password reset link / recovery code
   */
  async requestPasswordReset(
    values: PasswordResetRequestValues,
  ): Promise<{ maskedDestination: string; expiresMinutes: number }> {
    if (!isMockApiMode()) {
      const { data } = await apiClient.post('/auth/password-reset/request', values);
      return data;
    }
    await new Promise((r) => setTimeout(r, 200));
    return {
      maskedDestination:
        values.deliveryChannel === 'SMS_OTP'
          ? '+234 803 ••• 0001 (SMS)'
          : `${values.identifier.slice(0, 3)}•••@africoopers.org`,
      expiresMinutes: 15,
    };
  },

  /**
   * SH-02 Step 2: Confirm recovery code & set new password
   */
  async confirmPasswordReset(
    values: PasswordResetConfirmValues,
  ): Promise<{ success: boolean }> {
    if (!isMockApiMode()) {
      const { data } = await apiClient.post('/auth/password-reset/confirm', values);
      return data;
    }
    await new Promise((r) => setTimeout(r, 200));
    if (values.verificationCode === '000000') {
      throw {
        status: 400,
        code: 'INVALID_RECOVERY_CODE',
        message: 'The recovery code entered has expired or is invalid.',
      };
    }
    return { success: true };
  },

  /**
   * SH-04: Fetch role-aware and geography-scoped Home Dashboard summary
   */
  async getHomeDashboardSummary(params: {
    platform: 'coophub' | 'coopatrix';
    currencySymbol: string;
    countryName: string;
    level1Label: string;
    stateName?: string;
    cooperativeName?: string;
  }): Promise<HomeDashboardSummary> {
    if (!isMockApiMode()) {
      const { data } = await apiClient.get<HomeDashboardSummary>('/dashboard/home', {
        params,
      });
      return data;
    }
    await new Promise((r) => setTimeout(r, 120));
    return buildHomeDashboardData(params);
  },

  /**
   * SH-05: Fetch user notifications
   */
  async getNotifications(): Promise<NotificationItem[]> {
    if (!isMockApiMode()) {
      const { data } = await apiClient.get<NotificationItem[]>('/notifications');
      return data;
    }
    await new Promise((r) => setTimeout(r, 80));
    return [...mockNotificationsStore];
  },

  /**
   * SH-05: Mark single notification as read
   */
  async markNotificationRead(id: string): Promise<NotificationItem[]> {
    if (!isMockApiMode()) {
      await apiClient.patch(`/notifications/${id}/read`);
    }
    mockNotificationsStore = mockNotificationsStore.map((item) =>
      item.id === id ? { ...item, isRead: true } : item,
    );
    return [...mockNotificationsStore];
  },

  /**
   * SH-05: Mark all notifications as read
   */
  async markAllNotificationsRead(): Promise<NotificationItem[]> {
    if (!isMockApiMode()) {
      await apiClient.post('/notifications/read-all');
    }
    mockNotificationsStore = mockNotificationsStore.map((item) => ({
      ...item,
      isRead: true,
    }));
    return [...mockNotificationsStore];
  },
};
