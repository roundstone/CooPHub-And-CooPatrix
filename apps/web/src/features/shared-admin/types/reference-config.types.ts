import type {
  AreaOfficeAndLga,
  BankRecord,
  CountryConfig,
  StateOrRegionUnit,
  SupportedLanguageCode,
  WardUnit,
} from '@/types';

/**
 * Measurement System Configuration (SH-10 & CS-07)
 * Covers Countable (quantity, currency) and Uncountable (non-liquid weight, liquid volume, length/space) units
 * per COOPATRIX_MODULE_AND_THEIR_FEATURES.xlsx.
 */
export interface CountryMeasurementUnits {
  countableUnits: string[]; // e.g., ["Units / Pieces", "Bags (50kg/100kg)", "Crates", "Heads of Cattle"]
  nonLiquidWeightUnits: string[]; // e.g., ["Kg", "Pounds", "Metric Tonnes"]
  liquidVolumeUnits: string[]; // e.g., ["Litre", "Millilitre"]
  lengthAndSpaceUnits: string[]; // e.g., ["Inches", "Feet", "Metres", "Hectares"]
}

export interface CountryRecord extends CountryConfig {
  regionBloc: 'West Africa (ECOWAS)' | 'East Africa (EAC)' | 'North Africa' | 'Southern Africa (SADC)' | 'Central Africa (ECCAS)';
  registrationUnitsCount: number; // e.g., 38 in Nigeria (36 States + FCT + Federal Dept)
  measurementUnits: CountryMeasurementUnits;
  /** Universal Requirements #1 & #6 + Country-specific dynamic KYC requirements (Q-G1) */
  membershipKycRequirements: {
    id: string;
    label: string;
    isUniversal: boolean;
    isCompulsory: boolean;
  }[];
  status: 'ACTIVE' | 'CONFIGURING';
}

/**
 * SH-11: Regions, LGAs, Wards & Area Office Officer Assignments
 */
export interface GeographyHierarchyBundle {
  countries: CountryRecord[];
  statesOrRegions: StateOrRegionUnit[];
  areaOfficesAndLgas: AreaOfficeAndLga[];
  wards: WardUnit[];
}

/**
 * SH-12: Country-Scoped Bank Directory Record
 */
export interface BankDirectoryRecord extends BankRecord {
  countryName: string;
  category: 'COMMERCIAL' | 'MICROFINANCE' | 'COOPERATIVE_BANK' | 'DEVELOPMENT_FINANCE';
  cbnOrSortCode: string;
  supportsCoopayDirectCollection: boolean;
}

/**
 * SH-13: Configurable Values Matrix
 * Per COOPATRIX_MODULE_AND_THEIR_FEATURES.xlsx:
 * - All variable numeric values initialize to 0 when unconfigured.
 * - All variable fields are created as non-compulsory with a checkbox to toggle Compulsory vs Optional.
 */
export interface ConfigurableVariableField {
  key: string;
  label: string;
  category: 'FOUNDING_MEMBERS_4_TIER' | 'GOVERNANCE_AND_TAT' | 'PRESCRIBED_FEES_AND_LEVIES';
  numericValue: number; // Initializes to 0
  unitLabel: string; // e.g., "Members", "Primary Coops", "Unions", "Federations", "Meetings", "Months", "Days", or Currency Symbol
  frequency?: 'ONE_OFF' | 'ANNUAL' | 'PER_SUBMISSION' | 'STATUTORY_GATE';
  isCompulsory: boolean; // Checkbox to toggle Compulsory vs Optional
  helperText: string;
}

export interface ConfigurableValuesProfile {
  id: string;
  countryId: string;
  stateId?: string; // Optional state-level override (e.g., Lagos State vs Federal Dept)
  scopeLabel: string;
  lastUpdatedAt: string;
  lastUpdatedBy: string;
  fields: ConfigurableVariableField[];
}

/**
 * SH-14: Languages & In-App Translation Studio
 */
export interface LanguageOverviewItem {
  code: SupportedLanguageCode;
  name: string;
  nativeName: string;
  dir: 'ltr' | 'rtl';
  regionCoverage: string;
  translatedCount: number;
  totalKeys: number;
  approvedPercentage: number;
  isDefault?: boolean;
}

export interface TranslationStudioEntry {
  id: string;
  translationKey: string;
  modulePrefix: 'SH' | 'EN' | 'CE' | 'RG' | 'CP' | 'AS' | 'GV' | 'CS' | 'MB' | 'SC' | 'FM' | 'HR' | 'GS' | 'MH' | 'NF';
  contextNote: string;
  englishSource: string;
  values: Partial<Record<SupportedLanguageCode, string>> & { en: string };
  status: 'APPROVED' | 'PENDING_REVIEW' | 'DRAFT';
  lastUpdatedBy: string;
  updatedAt: string;
}
