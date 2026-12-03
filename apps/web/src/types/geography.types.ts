/**
 * Multi-Country Geographic & Configurable Reference Contracts
 * Spec Ref: Section 4 (34 ICA Africa member countries, 38 Nigerian registration units) & SH-10..13
 */

export interface CountryAddressLabels {
  level1: string; // e.g., "State" (Nigeria), "County" (Kenya), "Region" (Ghana/Tanzania)
  level2: string; // e.g., "LGA" (Nigeria), "Sub-County" (Kenya), "District" (Ghana)
  level3: string; // e.g., "Ward"
}

export interface CountryConfigurableThresholds {
  minFoundingMembersPrimary: number;
  minFoundingMembersUnion: number;
  minFoundingMembersFederation: number;
  minFoundingMembersConfederation: number;
  minPreRegistrationMeetings: number;
  supervisionPeriodMonths: number;
  annualAccountTurnaroundDays: number;
}

export interface CountryConfig {
  id: string;
  isoCode: string; // e.g., "NG", "KE", "GH", "TZ", "EG", "SN"
  name: string;
  isIcaAfricaMember: boolean;
  currencyCode: string; // e.g., "NGN", "KES", "GHS", "EGP", "XOF"
  currencySymbol: string; // e.g., "₦", "KSh", "GH₵", "E£", "CFA"
  addressLabels: CountryAddressLabels;
  defaultThresholds: CountryConfigurableThresholds;
  introQuestionnaireText: {
    backgroundAndRationale: string;
    projectObjectives: string;
    platformUrl: string;
  };
}

export interface StateOrRegionUnit {
  id: string;
  countryId: string;
  code: string; // e.g., "NG-LA", "NG-FCT", "NG-FED" (38 units in Nigeria)
  name: string;
  isFederalMultiStateUnit?: boolean; // True for Federal Department of Cooperatives (Abuja)
  namedMinistry: string; // e.g., "Ministry of Commerce, Cooperatives, Trade & Investment"
  directorName?: string;
  directorPhone?: string;
  inductionCourseLocation?: string;
  thresholdsOverride?: Partial<CountryConfigurableThresholds>;
}

export interface AreaOfficeAndLga {
  id: string;
  stateId: string;
  countryId: string;
  code: string;
  name: string;
  areaOfficeName: string;
  areaOfficePhone: string;
  caoOfficerName?: string; // State Department Cooperative Area Officer
  caoOfficerEmail?: string;
  apexOfficerName?: string; // Federation/Apex LGA Cooperative Officer (where available)
  apexOfficerEmail?: string;
}

export interface WardUnit {
  id: string;
  lgaId: string;
  name: string;
}

export interface BankRecord {
  id: string;
  countryId: string;
  code: string;
  name: string;
  swiftOrSortCode?: string;
  isActive: boolean;
}

export type RegulatorOrgUnitType =
  | 'REGIONAL_BUREAU'
  | 'ZONE_OFFICE'
  | 'DISTRICT_AREA_OFFICE';

export interface RegulatorOrgUnit {
  id: string;
  countryId: string;
  stateId?: string;
  parentOrgUnitId?: string;
  type: RegulatorOrgUnitType;
  code: string;
  name: string;
  headquartersLocation: string;
  coordinatorName?: string;
  coveredLgaIds: string[];
  isActive: boolean;
}

export interface GeographicScope {
  countryId: string;
  regionalBureauId?: string;
  stateId?: string;
  zoneOfficeId?: string;
  lgaId?: string;
  wardId?: string;
}
