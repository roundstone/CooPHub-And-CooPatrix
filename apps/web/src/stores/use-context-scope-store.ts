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
    id: 'NG-KD',
    countryId: 'NG',
    code: 'KD',
    name: 'Kaduna State',
    namedMinistry: 'Kaduna State Ministry of Agriculture — Directorate of Cooperatives',
    directorName: 'Alhaji Suleiman Abdulkadir',
    directorPhone: '+234 803 701 4400',
    inductionCourseLocation: 'Kaduna State Cooperative Institute, Tudun Wada / Zaria',
  },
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
    id: 'NG-KD-NORTH',
    stateId: 'NG-KD',
    countryId: 'NG',
    code: 'KDN',
    name: 'Kaduna North LGA',
    areaOfficeName: 'Kaduna North Area Cooperative Office (Independence Way)',
    areaOfficePhone: '+234 803 701 4410',
    caoOfficerName: 'Mallam Musa Abdullahi',
    caoOfficerEmail: 'cao.kadunanorth@kadunacoops.gov.ng',
    apexOfficerName: 'Hajiya Zainab Lawal',
    apexOfficerEmail: 'kadunanorth@kadcofed.coop.ng',
  },
  {
    id: 'NG-KD-SOUTH',
    stateId: 'NG-KD',
    countryId: 'NG',
    code: 'KDS',
    name: 'Kaduna South LGA',
    areaOfficeName: 'Kaduna South Area Cooperative Office (Kakuri / Barnawa)',
    areaOfficePhone: '+234 803 701 4412',
    caoOfficerName: 'Mr. Yohanna Danjuma',
    caoOfficerEmail: 'cao.kadunasouth@kadunacoops.gov.ng',
    apexOfficerName: 'Alhaji Bashir Shehu',
    apexOfficerEmail: 'kadunasouth@kadcofed.coop.ng',
  },
  {
    id: 'NG-KD-CHIKUN',
    stateId: 'NG-KD',
    countryId: 'NG',
    code: 'CHK',
    name: 'Chikun LGA',
    areaOfficeName: 'Chikun Area Cooperative Office (Sabon Tasha / Kujama)',
    areaOfficePhone: '+234 803 701 4415',
    caoOfficerName: 'Mrs. Grace Auta',
    caoOfficerEmail: 'cao.chikun@kadunacoops.gov.ng',
    apexOfficerName: 'Mr. Bulus Yakubu',
    apexOfficerEmail: 'chikun@kadcofed.coop.ng',
  },
  {
    id: 'NG-KD-ZARIA',
    stateId: 'NG-KD',
    countryId: 'NG',
    code: 'ZAR',
    name: 'Zaria LGA',
    areaOfficeName: 'Zaria Zonal Cooperative Office (Tudun Wada Zaria)',
    areaOfficePhone: '+234 803 701 4420',
    caoOfficerName: 'Alhaji Nuhu Bamalli',
    caoOfficerEmail: 'cao.zaria@kadunacoops.gov.ng',
    apexOfficerName: 'Mallam Idris Aliyu',
    apexOfficerEmail: 'zaria@kadcofed.coop.ng',
  },
  {
    id: 'NG-KD-SABON',
    stateId: 'NG-KD',
    countryId: 'NG',
    code: 'SBG',
    name: 'Sabon Gari LGA',
    areaOfficeName: 'Sabon Gari Area Cooperative Office (Samaru /PZ)',
    areaOfficePhone: '+234 803 701 4425',
    caoOfficerName: 'Dr. Halima Sani',
    caoOfficerEmail: 'cao.sabongari@kadunacoops.gov.ng',
    apexOfficerName: 'Alhaji Garba Mohammed',
    apexOfficerEmail: 'sabongari@kadcofed.coop.ng',
  },
  {
    id: 'NG-KD-IGABI',
    stateId: 'NG-KD',
    countryId: 'NG',
    code: 'IGB',
    name: 'Igabi LGA',
    areaOfficeName: 'Igabi Agro-Cooperative Area Office (Rigachikun / Turunku)',
    areaOfficePhone: '+234 803 701 4430',
    caoOfficerName: 'Mallam Salisu Bello',
    caoOfficerEmail: 'cao.igabi@kadunacoops.gov.ng',
    apexOfficerName: 'Hajiya Fatima Usman',
    apexOfficerEmail: 'igabi@kadcofed.coop.ng',
  },
  {
    id: 'NG-KD-JEMAA',
    stateId: 'NG-KD',
    countryId: 'NG',
    code: 'JMA',
    name: 'Jema’a LGA (Kafanchan)',
    areaOfficeName: 'Kafanchan Southern Zonal Cooperative Office',
    areaOfficePhone: '+234 803 701 4435',
    caoOfficerName: 'Mr. Luka Bonnet',
    caoOfficerEmail: 'cao.jemaa@kadunacoops.gov.ng',
    apexOfficerName: 'Mrs. Esther Gaiya',
    apexOfficerEmail: 'jemaa@kadcofed.coop.ng',
  },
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
  hydrateContextScope: (pathname?: string | null) => void;
  setActiveCountry: (countryId: string) => void;
  setActiveState: (stateId?: string) => void;
  setActiveLga: (lgaId?: string) => void;
  setGeographyScope: (scope: { stateId?: string; lgaId?: string }) => void;
  setActiveCooperativeType: (
    type: CooperativeTypeCode,
    hierarchy?: CooperativeHierarchyLevel,
  ) => void;
  setActiveBranch: (branchId: string) => void;
}

const CONTEXT_SCOPE_STORAGE_KEY = 'africoopers.context_scope';

function readStoredPlatform(): PlatformContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage?.getItem?.(CONTEXT_SCOPE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { activePlatform?: PlatformContext };
    return parsed.activePlatform === 'coopatrix' ||
      parsed.activePlatform === 'coophub'
      ? parsed.activePlatform
      : null;
  } catch {
    return null;
  }
}

function writeStoredPlatform(platform: PlatformContext): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage?.setItem?.(
      CONTEXT_SCOPE_STORAGE_KEY,
      JSON.stringify({ activePlatform: platform }),
    );
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export const useContextScopeStore = create<ContextScopeState>((set, get) => ({
  activePlatform: 'coophub',
  activeCountry: SEED_COUNTRIES[0],
  activeStateId: 'NG-KD',
  activeLgaId: 'NG-KD-NORTH',
  activeCooperativeId: 'COOP-NG-KD-2026-0001',
  activeCooperativeName: 'Zazzau Sunrise Multipurpose Cooperative Society Ltd',
  activeCooperativeHierarchy: 'PRIMARY',
  activeCooperativeType: 'MULTIPURPOSE',
  activeBranchId: 'BR-HO-01',

  setActivePlatform: (platform) => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-platform', platform);
    }
    writeStoredPlatform(platform);
    set({ activePlatform: platform });
  },

  hydrateContextScope: (pathname) => {
    const routePlatform: PlatformContext | null = pathname?.startsWith('/coopatrix')
      ? 'coopatrix'
      : pathname?.startsWith('/coophub')
        ? 'coophub'
        : null;
    const resolved = routePlatform ?? readStoredPlatform() ?? get().activePlatform;
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-platform', resolved);
    }
    if (routePlatform) {
      writeStoredPlatform(routePlatform);
    }
    if (resolved !== get().activePlatform) {
      set({ activePlatform: resolved });
    }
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

  setGeographyScope: ({ stateId, lgaId }) =>
    set((state) => ({
      activeStateId: stateId !== undefined ? stateId : state.activeStateId,
      activeLgaId: lgaId !== undefined ? lgaId : state.activeLgaId,
    })),

  setActiveCooperativeType: (type, hierarchy) =>
    set((state) => ({
      activeCooperativeType: type,
      activeCooperativeHierarchy: hierarchy ?? state.activeCooperativeHierarchy,
    })),

  setActiveBranch: (branchId) => set({ activeBranchId: branchId }),
}));
