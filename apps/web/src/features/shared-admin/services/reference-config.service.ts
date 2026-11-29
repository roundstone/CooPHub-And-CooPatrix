import { isMockApiMode } from '@/lib/api/client';
import { registerLiveTranslationOverride } from '@/lib/i18n/auto-page-translator';
import type { SupportedLanguageCode } from '@/types';
import type {
  AreaOfficeAssignmentValues,
  BankFormValues,
  CountryFormValues,
} from '../schemas/reference-config.schema';
import type {
  BankDirectoryRecord,
  ConfigurableValuesProfile,
  ConfigurableVariableField,
  CountryRecord,
  GeographyHierarchyBundle,
  LanguageOverviewItem,
  TranslationStudioEntry,
} from '../types/reference-config.types';
import {
  buildZeroInitializedConfigurableProfile,
  INITIAL_AREA_OFFICES_AND_LGAS,
  INITIAL_BANKS_DIRECTORY,
  INITIAL_CONFIGURABLE_PROFILES,
  INITIAL_COUNTRY_RECORDS,
  INITIAL_LANGUAGE_OVERVIEWS,
  INITIAL_STATES_OR_REGIONS,
  INITIAL_TRANSLATION_ENTRIES,
  INITIAL_WARDS,
} from '../mocks/reference-config.mock';

// In-memory stateful stores for Mock Mode
let countriesState: CountryRecord[] = [...INITIAL_COUNTRY_RECORDS];
let statesState = [...INITIAL_STATES_OR_REGIONS];
let areaOfficesState = [...INITIAL_AREA_OFFICES_AND_LGAS];
let wardsState = [...INITIAL_WARDS];
let banksState: BankDirectoryRecord[] = [...INITIAL_BANKS_DIRECTORY];
let configurableProfilesState: ConfigurableValuesProfile[] = [...INITIAL_CONFIGURABLE_PROFILES];
let languagesState: LanguageOverviewItem[] = [...INITIAL_LANGUAGE_OVERVIEWS];
let translationEntriesState: TranslationStudioEntry[] = [...INITIAL_TRANSLATION_ENTRIES];

export const referenceConfigService = {
  /** SH-10: Fetch all configured ICA Africa country records */
  async getCountries(): Promise<CountryRecord[]> {
    if (isMockApiMode()) {
      return [...countriesState];
    }
    return [...countriesState];
  },

  /** SH-10: Create or update a Country Record (Currency, Measurement Units, Address Labels) */
  async saveCountry(values: CountryFormValues): Promise<CountryRecord> {
    const iso = values.isoCode.toUpperCase();
    const existingIndex = countriesState.findIndex((c) => c.isoCode === iso || c.id === iso);

    const parseCsv = (csv: string): string[] =>
      csv
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

    if (existingIndex >= 0) {
      const updated: CountryRecord = {
        ...countriesState[existingIndex],
        isoCode: iso,
        name: values.name,
        regionBloc: values.regionBloc,
        currencyCode: values.currencyCode.toUpperCase(),
        currencySymbol: values.currencySymbol,
        addressLabels: {
          level1: values.level1Label,
          level2: values.level2Label,
          level3: values.level3Label,
        },
        measurementUnits: {
          ...countriesState[existingIndex].measurementUnits,
          nonLiquidWeightUnits: parseCsv(values.nonLiquidWeightUnitsCsv),
          liquidVolumeUnits: parseCsv(values.liquidVolumeUnitsCsv),
          lengthAndSpaceUnits: parseCsv(values.lengthAndSpaceUnitsCsv),
        },
        introQuestionnaireText: {
          ...countriesState[existingIndex].introQuestionnaireText,
          platformUrl: values.platformUrl,
        },
      };
      countriesState = countriesState.map((item, idx) =>
        idx === existingIndex ? updated : item,
      );
      return updated;
    }

    const created: CountryRecord = {
      id: iso,
      isoCode: iso,
      name: values.name,
      isIcaAfricaMember: true,
      regionBloc: values.regionBloc,
      registrationUnitsCount: 1,
      currencyCode: values.currencyCode.toUpperCase(),
      currencySymbol: values.currencySymbol,
      addressLabels: {
        level1: values.level1Label,
        level2: values.level2Label,
        level3: values.level3Label,
      },
      defaultThresholds: {
        minFoundingMembersPrimary: 0,
        minFoundingMembersUnion: 0,
        minFoundingMembersFederation: 0,
        minFoundingMembersConfederation: 0,
        minPreRegistrationMeetings: 0,
        supervisionPeriodMonths: 0,
        annualAccountTurnaroundDays: 0,
      },
      measurementUnits: {
        countableUnits: ['Units / Pieces', 'Bags', 'Crates'],
        nonLiquidWeightUnits: parseCsv(values.nonLiquidWeightUnitsCsv),
        liquidVolumeUnits: parseCsv(values.liquidVolumeUnitsCsv),
        lengthAndSpaceUnits: parseCsv(values.lengthAndSpaceUnitsCsv),
      },
      membershipKycRequirements: [
        {
          id: 'req-1',
          label: '1. Completed Membership Application Form',
          isUniversal: true,
          isCompulsory: true,
        },
        {
          id: 'req-6',
          label: '6. Minimum Shares Subscription & Entrance Fee Payment',
          isUniversal: true,
          isCompulsory: true,
        },
      ],
      introQuestionnaireText: {
        backgroundAndRationale: `National Electronic Register & Cooperative Enumeration for ${values.name}.`,
        projectObjectives:
          'Issue unique certificates, track cooperative compliance, and facilitate transparent funding.',
        platformUrl: values.platformUrl,
      },
      status: 'ACTIVE',
    };

    countriesState = [created, ...countriesState];
    return created;
  },

  /** SH-11: Fetch hierarchical Geography tree (Countries -> States/38 Units -> LGAs/Area Offices -> Wards) */
  async getGeographyHierarchy(): Promise<GeographyHierarchyBundle> {
    return {
      countries: [...countriesState],
      statesOrRegions: [...statesState],
      areaOfficesAndLgas: [...areaOfficesState],
      wards: [...wardsState],
    };
  },

  /** SH-11: Update Area Office, State Dept CAO, and Federation/Apex Cooperative Officer for an LGA */
  async assignAreaOfficeOfficers(values: AreaOfficeAssignmentValues) {
    areaOfficesState = areaOfficesState.map((lga) =>
      lga.id === values.lgaId
        ? {
            ...lga,
            areaOfficeName: values.areaOfficeName,
            areaOfficePhone: values.areaOfficePhone,
            caoOfficerName: values.caoOfficerName,
            caoOfficerEmail: values.caoOfficerEmail,
            apexOfficerName: values.apexOfficerName || undefined,
            apexOfficerEmail: values.apexOfficerEmail || undefined,
          }
        : lga,
    );
    return areaOfficesState.find((l) => l.id === values.lgaId);
  },

  /** SH-11: Add a new Ward under an LGA / Sub-County */
  async addWard(params: { lgaId: string; wardName: string }) {
    const newWard = {
      id: `WRD-${Date.now()}`,
      lgaId: params.lgaId,
      name: params.wardName.trim(),
    };
    wardsState = [...wardsState, newWard];
    return newWard;
  },

  /** SH-12: Fetch Banks Directory */
  async getBanks(): Promise<BankDirectoryRecord[]> {
    return [...banksState];
  },

  /** SH-12: Add or update a Bank in the Country-Scoped Directory */
  async saveBank(values: BankFormValues): Promise<BankDirectoryRecord> {
    const country = countriesState.find((c) => c.id === values.countryId);
    const created: BankDirectoryRecord = {
      id: `BNK-${values.countryId}-${values.code.toUpperCase()}`,
      countryId: values.countryId,
      countryName: country?.name ?? values.countryId,
      code: values.code.toUpperCase(),
      name: values.name,
      category: values.category,
      cbnOrSortCode: values.cbnOrSortCode,
      swiftOrSortCode: values.cbnOrSortCode,
      supportsCoopayDirectCollection: values.supportsCoopayDirectCollection,
      isActive: true,
    };
    const existingIdx = banksState.findIndex((b) => b.id === created.id);
    if (existingIdx >= 0) {
      banksState = banksState.map((b, idx) => (idx === existingIdx ? created : b));
    } else {
      banksState = [created, ...banksState];
    }
    return created;
  },

  /** SH-12: Toggle bank active/inactive status */
  async toggleBankStatus(bankId: string): Promise<BankDirectoryRecord | undefined> {
    banksState = banksState.map((b) =>
      b.id === bankId ? { ...b, isActive: !b.isActive } : b,
    );
    return banksState.find((b) => b.id === bankId);
  },

  /** SH-13: Fetch Configurable Values Profile for a Country + optional State override */
  async getConfigurableProfiles(): Promise<ConfigurableValuesProfile[]> {
    return [...configurableProfilesState];
  },

  /** SH-13: Save or Reset (to 0-Initialized Non-Compulsory baseline) a Configurable Values Profile */
  async saveConfigurableProfile(params: {
    profileId: string;
    countryId: string;
    stateId?: string;
    scopeLabel: string;
    fields: ConfigurableVariableField[];
    updatedBy: string;
  }): Promise<ConfigurableValuesProfile> {
    const updated: ConfigurableValuesProfile = {
      id: params.profileId,
      countryId: params.countryId,
      stateId: params.stateId,
      scopeLabel: params.scopeLabel,
      lastUpdatedAt: new Date().toISOString(),
      lastUpdatedBy: params.updatedBy,
      fields: params.fields.map((f) => ({
        ...f,
        numericValue: Number.isFinite(f.numericValue) && f.numericValue >= 0 ? f.numericValue : 0,
      })),
    };

    const existingIdx = configurableProfilesState.findIndex((p) => p.id === params.profileId);
    if (existingIdx >= 0) {
      configurableProfilesState = configurableProfilesState.map((p, idx) =>
        idx === existingIdx ? updated : p,
      );
    } else {
      configurableProfilesState = [...configurableProfilesState, updated];
    }
    return updated;
  },

  /** SH-13: Reset all variable fields in a profile to 0 and non-compulsory per Excel spec */
  async resetProfileToZeroBaseline(params: {
    profileId: string;
    countryId: string;
    stateId?: string;
    scopeLabel: string;
    currencySymbol: string;
    currencyCode: string;
  }): Promise<ConfigurableValuesProfile> {
    const zeroProfile = buildZeroInitializedConfigurableProfile({
      id: params.profileId,
      countryId: params.countryId,
      stateId: params.stateId,
      scopeLabel: params.scopeLabel,
      currencySymbol: params.currencySymbol,
      currencyCode: params.currencyCode,
    });

    const existingIdx = configurableProfilesState.findIndex((p) => p.id === params.profileId);
    if (existingIdx >= 0) {
      configurableProfilesState = configurableProfilesState.map((p, idx) =>
        idx === existingIdx ? zeroProfile : p,
      );
    } else {
      configurableProfilesState = [...configurableProfilesState, zeroProfile];
    }
    return zeroProfile;
  },

  /** SH-14: Fetch Languages & Translation Studio Entries */
  async getLanguagesAndTranslations(): Promise<{
    languages: LanguageOverviewItem[];
    entries: TranslationStudioEntry[];
  }> {
    return {
      languages: [...languagesState],
      entries: [...translationEntriesState],
    };
  },

  /** SH-14: Update and optionally Approve a localized translation string */
  async updateTranslationEntry(params: {
    entryId: string;
    locale: SupportedLanguageCode;
    localizedText: string;
    status: 'APPROVED' | 'PENDING_REVIEW' | 'DRAFT';
    updatedBy: string;
  }): Promise<TranslationStudioEntry | undefined> {
    translationEntriesState = translationEntriesState.map((entry) =>
      entry.id === params.entryId
        ? {
            ...entry,
            values: {
              ...entry.values,
              [params.locale]: params.localizedText,
            },
            status: params.status,
            lastUpdatedBy: params.updatedBy,
            updatedAt: new Date().toISOString(),
          }
        : entry,
    );
    const updated = translationEntriesState.find((e) => e.id === params.entryId);
    if (updated) {
      registerLiveTranslationOverride(
        updated.englishSource,
        params.locale,
        params.localizedText,
      );
    }
    return updated;
  },
};
