import { create } from 'zustand';
import type {
  AreaOfficeAndLga,
  CooperativeBranch,
  CooperativeHierarchyLevel,
  CooperativeTypeCode,
  CountryConfig,
  PlatformContext,
  StateOrRegionUnit,
} from '@/types';

/**
 * Representative ICA Africa Member Countries seed data (Section 4 & SH-10)
 */
export const SEED_COUNTRIES: CountryConfig[] = [
  {
    id: 'NG',
    isoCode: 'NG',
    name: 'Nigeria',
    isIcaAfricaMember: true,
    currencyCode: 'NGN',
    currencySymbol: '₦',
    addressLabels: { level1: 'State', level2: 'LGA', level3: 'Ward' },
    defaultThresholds: {
      minFoundingMembersPrimary: 10,
      minFoundingMembersUnion: 5,
      minFoundingMembersFederation: 5,
      minFoundingMembersConfederation: 3,
      minPreRegistrationMeetings: 3,
      supervisionPeriodMonths: 6,
      annualAccountTurnaroundDays: 21,
    },
    introQuestionnaireText: {
      backgroundAndRationale:
        'The Nigerian National Cooperative Data Enumeration establishes the first unified, verified digital register of primary, secondary, and apex cooperatives across all 36 States, the FCT, and the Federal Department of Cooperatives.',
      projectObjectives:
        'Eliminate duplicate certificate numbers, enable transparent access to government and donor revolving funds on CooPay, and strengthen cooperative governance.',
      platformUrl: 'https://coop.bluflamingo.online',
    },
  },
  {
    id: 'KE',
    isoCode: 'KE',
    name: 'Kenya',
    isIcaAfricaMember: true,
    currencyCode: 'KES',
    currencySymbol: 'KSh',
    addressLabels: { level1: 'County', level2: 'Sub-County', level3: 'Ward' },
    defaultThresholds: {
      minFoundingMembersPrimary: 10,
      minFoundingMembersUnion: 2,
      minFoundingMembersFederation: 3,
      minFoundingMembersConfederation: 2,
      minPreRegistrationMeetings: 2,
      supervisionPeriodMonths: 3,
      annualAccountTurnaroundDays: 14,
    },
    introQuestionnaireText: {
      backgroundAndRationale:
        'National County-by-County Cooperative Census & Digital Registry for Kenyan SACCOs, Dairy, and Agricultural Marketing Cooperatives.',
      projectObjectives:
        'Provide real-time regulatory visibility, unique digital certification, and direct fund traceability.',
      platformUrl: 'https://ke.coophub.africa',
    },
  },
  {
    id: 'GH',
    isoCode: 'GH',
    name: 'Ghana',
    isIcaAfricaMember: true,
    currencyCode: 'GHS',
    currencySymbol: 'GH₵',
    addressLabels: { level1: 'Region', level2: 'District', level3: 'Electoral Area' },
    defaultThresholds: {
      minFoundingMembersPrimary: 15,
      minFoundingMembersUnion: 5,
      minFoundingMembersFederation: 4,
      minFoundingMembersConfederation: 2,
      minPreRegistrationMeetings: 3,
      supervisionPeriodMonths: 6,
      annualAccountTurnaroundDays: 21,
    },
    introQuestionnaireText: {
      backgroundAndRationale:
        'Department of Co-operatives National Electronic Register & Enumeration Portal for Ghana.',
      projectObjectives:
        'Digitalize registration, annual account audits, and agricultural marketing clusters.',
      platformUrl: 'https://gh.coophub.africa',
    },
  },
  {
    id: 'EG',
    isoCode: 'EG',
    name: 'Egypt',
    isIcaAfricaMember: true,
    currencyCode: 'EGP',
    currencySymbol: 'E£',
    addressLabels: { level1: 'Governorate', level2: 'Markaz / District', level3: 'Shiyakha / Village' },
    defaultThresholds: {
      minFoundingMembersPrimary: 10,
      minFoundingMembersUnion: 5,
      minFoundingMembersFederation: 3,
      minFoundingMembersConfederation: 2,
      minPreRegistrationMeetings: 2,
      supervisionPeriodMonths: 6,
      annualAccountTurnaroundDays: 30,
    },
    introQuestionnaireText: {
      backgroundAndRationale:
        'Egyptian Cooperative Enumeration and Digital Certification Platform.',
      projectObjectives:
        'Modernize cooperative records, certificates, and financial compliance across all governorates.',
      platformUrl: 'https://eg.coophub.africa',
    },
  },
  {
    id: 'SN',
    isoCode: 'SN',
    name: 'Senegal',
    isIcaAfricaMember: true,
    currencyCode: 'XOF',
    currencySymbol: 'CFA',
    addressLabels: { level1: 'Région', level2: 'Département', level3: 'Commune' },
    defaultThresholds: {
      minFoundingMembersPrimary: 7,
      minFoundingMembersUnion: 3,
      minFoundingMembersFederation: 3,
      minFoundingMembersConfederation: 2,
      minPreRegistrationMeetings: 2,
      supervisionPeriodMonths: 3,
      annualAccountTurnaroundDays: 21,
    },
    introQuestionnaireText: {
      backgroundAndRationale:
        'Registre Électronique National des Coopératives du Sénégal.',
      projectObjectives:
        'Recensement, certification à numéro unique et suivi des financements.',
      platformUrl: 'https://sn.coophub.africa',
    },
  },
];

export const SEED_STATES_OR_REGIONS: StateOrRegionUnit[] = [
  {
    id: 'NG-LA',
    countryId: 'NG',
    code: 'LA',
    name: 'Lagos State',
    namedMinistry: 'Lagos State Ministry of Commerce, Cooperatives, Trade & Investment',
    directorName: 'Mrs. Folake Balogun',
    directorPhone: '+234 802 222 0101',
    inductionCourseLocation: 'Lagos State Cooperative College, Agege',
  },
  {
    id: 'NG-FCT',
    countryId: 'NG',
    code: 'FCT',
    name: 'Federal Capital Territory (Abuja)',
    namedMinistry: 'FCT Agriculture & Rural Development Secretariat — Cooperatives Dept',
    directorName: 'Alhaji Musa Abdullahi',
    directorPhone: '+234 803 311 0200',
    inductionCourseLocation: 'FCT Cooperative Training Centre, Gwagwalada',
  },
  {
    id: 'NG-FED',
    countryId: 'NG',
    code: 'FED',
    name: 'Federal Department of Cooperatives (Multi-State Unit #38)',
    isFederalMultiStateUnit: true,
    namedMinistry: 'Federal Ministry of Agriculture & Food Security — Federal Dept of Cooperatives',
    directorName: 'Alhaji Ibrahim Danjuma',
    directorPhone: '+234 803 100 0002',
    inductionCourseLocation: 'Federal Cooperative College, Ibadan / Kaduna / Oji River',
  },
  {
    id: 'NG-KN',
    countryId: 'NG',
    code: 'KN',
    name: 'Kano State',
    namedMinistry: 'Kano State Ministry of Commerce, Industry & Cooperatives',
    directorName: 'Hajiya Aisha Kano',
    directorPhone: '+234 803 444 9001',
    inductionCourseLocation: 'Kano Cooperative Training Institute',
  },
  {
    id: 'KE-NBO',
    countryId: 'KE',
    code: 'NBO',
    name: 'Nairobi County',
    namedMinistry: 'State Department for Co-operatives — Nairobi County Directorate',
    directorName: 'Mr. Peter Kamau',
    directorPhone: '+254 722 100 200',
    inductionCourseLocation: 'Co-operative University of Kenya, Karen',
  },
];

export const SEED_AREA_OFFICES: AreaOfficeAndLga[] = [
  {
    id: 'NG-LA-IKEJA',
    stateId: 'NG-LA',
    countryId: 'NG',
    code: 'IKJ',
    name: 'Ikeja LGA',
    areaOfficeName: 'Ikeja Cooperative Area Office (Alausa Secretariat)',
    areaOfficePhone: '+234 805 333 0202',
    caoOfficerName: 'Mr. Segun Adebayo',
    caoOfficerEmail: 'cao.ikeja@coophub.gov.ng',
    apexOfficerName: 'Ms. Kemi Lawal',
    apexOfficerEmail: 'ikeja@lascofed.coop',
  },
  {
    id: 'NG-LA-ETI',
    stateId: 'NG-LA',
    countryId: 'NG',
    code: 'ETI',
    name: 'Eti-Osa LGA',
    areaOfficeName: 'Eti-Osa Cooperative Area Office (Ikoyi / Victoria Island)',
    areaOfficePhone: '+234 805 333 0210',
    caoOfficerName: 'Mrs. Bimpe Odunsi',
    caoOfficerEmail: 'cao.etiosa@coophub.gov.ng',
    apexOfficerName: 'Mr. Lanre Ogunleye',
    apexOfficerEmail: 'etiosa@lascofed.coop',
  },
  {
    id: 'NG-LA-IKORODU',
    stateId: 'NG-LA',
    countryId: 'NG',
    code: 'IKD',
    name: 'Ikorodu LGA',
    areaOfficeName: 'Ikorodu Agro-Cooperative Area Office',
    areaOfficePhone: '+234 805 333 0240',
    caoOfficerName: 'Mr. Rasheed Benson',
    caoOfficerEmail: 'cao.ikorodu@coophub.gov.ng',
  },
];

export const SEED_COOPERATIVE_BRANCHES: CooperativeBranch[] = [
  {
    id: 'BR-HO-01',
    cooperativeId: 'COOP-NG-LA-0001',
    code: 'HO',
    name: 'Head Office',
    isHeadOffice: true,
    status: 'ACTIVE',
    branchAdminId: 'usr-coopadmin-01',
    branchAdminStatus: 'ACTIVE',
  },
  {
    id: 'BR-VI-02',
    cooperativeId: 'COOP-NG-LA-0001',
    code: 'VI',
    name: 'Victoria Island Branch',
    isHeadOffice: false,
    status: 'ACTIVE',
    branchAdminId: 'usr-branch-01',
    branchAdminStatus: 'ACTIVE',
  },
  {
    id: 'BR-LEK-03',
    cooperativeId: 'COOP-NG-LA-0001',
    code: 'LEK',
    name: 'Lekki Agro & Mart Branch',
    isHeadOffice: false,
    status: 'AWAITING_ACTIVATION',
    branchAdminId: 'usr-branch-02',
    branchAdminStatus: 'AWAITING_CHECKER_APPROVAL',
  },
];

export interface ContextScopeState {
  activePlatform: PlatformContext;
  activeCountry: CountryConfig;
  activeStateId?: string;
  activeLgaId?: string;
  activeCooperativeId: string;
  activeCooperativeName: string;
  activeCooperativeHierarchy: CooperativeHierarchyLevel;
  activeCooperativeType: CooperativeTypeCode;
  activeBranchId: string;
  setActivePlatform: (platform: PlatformContext) => void;
  setActiveCountry: (countryId: string) => void;
  setActiveState: (stateId?: string) => void;
  setActiveLga: (lgaId?: string) => void;
  setActiveCooperativeType: (
    type: CooperativeTypeCode,
    hierarchy?: CooperativeHierarchyLevel,
  ) => void;
  setActiveBranch: (branchId: string) => void;
}

export const useContextScopeStore = create<ContextScopeState>((set) => ({
  activePlatform: 'coophub',
  activeCountry: SEED_COUNTRIES[0],
  activeStateId: 'NG-LA',
  activeLgaId: 'NG-LA-IKEJA',
  activeCooperativeId: 'COOP-NG-LA-0001',
  activeCooperativeName: 'Unity Staff Multipurpose & SACCO Society Ltd',
  activeCooperativeHierarchy: 'PRIMARY',
  activeCooperativeType: 'MULTIPURPOSE',
  activeBranchId: 'BR-HO-01',

  setActivePlatform: (platform) => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-platform', platform);
    }
    set({ activePlatform: platform });
  },

  setActiveCountry: (countryId) => {
    const found = SEED_COUNTRIES.find((c) => c.id === countryId) ?? SEED_COUNTRIES[0];
    const firstState = SEED_STATES_OR_REGIONS.find((s) => s.countryId === found.id);
    set({
      activeCountry: found,
      activeStateId: firstState?.id,
      activeLgaId: undefined,
    });
  },

  setActiveState: (stateId) =>
    set({
      activeStateId: stateId,
      activeLgaId: undefined,
    }),

  setActiveLga: (lgaId) => set({ activeLgaId: lgaId }),

  setActiveCooperativeType: (type, hierarchy) =>
    set((state) => ({
      activeCooperativeType: type,
      activeCooperativeHierarchy: hierarchy ?? state.activeCooperativeHierarchy,
    })),

  setActiveBranch: (branchId) => set({ activeBranchId: branchId }),
}));
