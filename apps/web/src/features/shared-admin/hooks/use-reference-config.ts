'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { referenceConfigService } from '../services/reference-config.service';
import type {
  AreaOfficeAssignmentValues,
  BankFormValues,
  CountryFormValues,
} from '../schemas/reference-config.schema';
import type { ConfigurableVariableField } from '../types/reference-config.types';
import type { SupportedLanguageCode } from '@/types';

export const referenceConfigKeys = {
  all: ['shared-admin', 'reference-config'] as const,
  countries: () => [...referenceConfigKeys.all, 'countries'] as const,
  geographies: () => [...referenceConfigKeys.all, 'geographies'] as const,
  banks: () => [...referenceConfigKeys.all, 'banks'] as const,
  configurableProfiles: () => [...referenceConfigKeys.all, 'configurable-profiles'] as const,
  languages: () => [...referenceConfigKeys.all, 'languages-translations'] as const,
};

/** SH-10 hooks */
export function useCountriesCatalog() {
  return useQuery({
    queryKey: referenceConfigKeys.countries(),
    queryFn: () => referenceConfigService.getCountries(),
  });
}

export function useSaveCountryMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: CountryFormValues) => referenceConfigService.saveCountry(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: referenceConfigKeys.countries() });
      queryClient.invalidateQueries({ queryKey: referenceConfigKeys.geographies() });
    },
  });
}

/** SH-11 hooks */
export function useGeographyHierarchy() {
  return useQuery({
    queryKey: referenceConfigKeys.geographies(),
    queryFn: () => referenceConfigService.getGeographyHierarchy(),
  });
}

export function useAssignAreaOfficeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: AreaOfficeAssignmentValues) =>
      referenceConfigService.assignAreaOfficeOfficers(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: referenceConfigKeys.geographies() });
    },
  });
}

export function useAddWardMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (params: { lgaId: string; wardName: string }) =>
      referenceConfigService.addWard(params),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: referenceConfigKeys.geographies() });
    },
  });
}

/** SH-12 hooks */
export function useBanksDirectory() {
  return useQuery({
    queryKey: referenceConfigKeys.banks(),
    queryFn: () => referenceConfigService.getBanks(),
  });
}

export function useSaveBankMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: BankFormValues) => referenceConfigService.saveBank(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: referenceConfigKeys.banks() });
    },
  });
}

export function useToggleBankStatusMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (bankId: string) => referenceConfigService.toggleBankStatus(bankId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: referenceConfigKeys.banks() });
    },
  });
}

/** SH-13 hooks */
export function useConfigurableProfiles() {
  return useQuery({
    queryKey: referenceConfigKeys.configurableProfiles(),
    queryFn: () => referenceConfigService.getConfigurableProfiles(),
  });
}

export function useSaveConfigurableProfileMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (params: {
      profileId: string;
      countryId: string;
      stateId?: string;
      scopeLabel: string;
      fields: ConfigurableVariableField[];
      updatedBy: string;
    }) => referenceConfigService.saveConfigurableProfile(params),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: referenceConfigKeys.configurableProfiles() });
    },
  });
}

export function useResetConfigurableProfileToZeroMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (params: {
      profileId: string;
      countryId: string;
      stateId?: string;
      scopeLabel: string;
      currencySymbol: string;
      currencyCode: string;
    }) => referenceConfigService.resetProfileToZeroBaseline(params),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: referenceConfigKeys.configurableProfiles() });
    },
  });
}

/** SH-14 hooks */
export function useLanguagesAndTranslations() {
  return useQuery({
    queryKey: referenceConfigKeys.languages(),
    queryFn: () => referenceConfigService.getLanguagesAndTranslations(),
  });
}

export function useUpdateTranslationEntryMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (params: {
      entryId: string;
      locale: SupportedLanguageCode;
      localizedText: string;
      status: 'APPROVED' | 'PENDING_REVIEW' | 'DRAFT';
      updatedBy: string;
    }) => referenceConfigService.updateTranslationEntry(params),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: referenceConfigKeys.languages() });
    },
  });
}
