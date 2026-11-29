import axios, { type AxiosError, type AxiosInstance } from 'axios';
import { useAuthStore } from '@/stores/use-auth-store';
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import { useUiStore } from '@/stores/use-ui-store';

export interface NormalizedApiError {
  status: number;
  code: string;
  message: string;
  fieldErrors?: Record<string, string[]>;
}

/**
 * Single configured Axios instance attaching Auth, Platform, Geographic Jurisdiction,
 * Cooperative/Branch Scope, and Active Language headers automatically.
 */
export const apiClient: AxiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || '/api/v1',
  timeout: 20_000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const { user } = useAuthStore.getState();
  const {
    activePlatform,
    activeCountry,
    activeStateId,
    activeLgaId,
    activeCooperativeId,
    activeBranchId,
  } = useContextScopeStore.getState();
  const { language } = useUiStore.getState();

  config.headers.set('X-User-Id', user.id);
  config.headers.set('X-User-Role', user.role);
  config.headers.set('X-Platform-Context', activePlatform);
  config.headers.set('X-Country-Id', activeCountry.id);
  if (activeStateId) config.headers.set('X-State-Id', activeStateId);
  if (activeLgaId) config.headers.set('X-Lga-Id', activeLgaId);
  if (activeCooperativeId) config.headers.set('X-Cooperative-Id', activeCooperativeId);
  if (activeBranchId) config.headers.set('X-Branch-Id', activeBranchId);
  config.headers.set('Accept-Language', language);

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string; code?: string; errors?: Record<string, string[]> }>) => {
    const normalized: NormalizedApiError = {
      status: error.response?.status ?? 500,
      code: error.response?.data?.code ?? 'NETWORK_OR_SERVER_ERROR',
      message:
        error.response?.data?.message ??
        error.message ??
        'An unexpected error occurred while communicating with the platform.',
      fieldErrors: error.response?.data?.errors,
    };
    return Promise.reject(normalized);
  },
);

export function isMockApiMode(): boolean {
  return process.env.NEXT_PUBLIC_API_MODE !== 'live';
}
