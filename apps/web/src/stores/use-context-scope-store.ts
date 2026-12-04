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
  {
    id: 'TZ',
    isoCode: 'TZ',
    name: 'Tanzania',
    isIcaAfricaMember: true,
    currencyCode: 'TZS',
    currencySymbol: 'TSh',
    addressLabels: { level1: 'Region (Mkoa)', level2: 'District (Wilaya)', level3: 'Ward (Kata)' },
    defaultThresholds: {
      minFoundingMembersPrimary: 10,
      minFoundingMembersUnion: 5,
      minFoundingMembersFederation: 3,
      minFoundingMembersConfederation: 2,
      minPreRegistrationMeetings: 3,
      supervisionPeriodMonths: 6,
      annualAccountTurnaroundDays: 21,
    },
    introQuestionnaireText: {
      backgroundAndRationale:
        'Tanzania Cooperative Development Commission (TCDC) Electronic Register & SACCOS Supervision Portal.',
      projectObjectives:
        'Unify AMCOS, SACCOS, and Dairy cooperative licensing, digital certification, and statutory returns.',
      platformUrl: 'https://tz.coophub.africa',
    },
  },
  {
    id: 'RW',
    isoCode: 'RW',
    name: 'Rwanda',
    isIcaAfricaMember: true,
    currencyCode: 'RWF',
    currencySymbol: 'FRw',
    addressLabels: { level1: 'Province', level2: 'District', level3: 'Sector' },
    defaultThresholds: {
      minFoundingMembersPrimary: 10,
      minFoundingMembersUnion: 3,
      minFoundingMembersFederation: 3,
      minFoundingMembersConfederation: 2,
      minPreRegistrationMeetings: 2,
      supervisionPeriodMonths: 6,
      annualAccountTurnaroundDays: 14,
    },
    introQuestionnaireText: {
      backgroundAndRationale:
        'Rwanda Cooperative Agency (RCA) National Cooperative Digital Registry & Umurenge SACCO Oversight.',
      projectObjectives:
        'Provide real-time governance compliance, digital passbooks, and intervention fund traceability.',
      platformUrl: 'https://rw.coophub.africa',
    },
  },
  {
    id: 'LS',
    isoCode: 'LS',
    name: 'Lesotho',
    isIcaAfricaMember: true,
    currencyCode: 'LSL',
    currencySymbol: 'L',
    addressLabels: {
      level1: 'District',
      level2: 'Constituency',
      level3: 'Community Council',
    },
    defaultThresholds: {
      minFoundingMembersPrimary: 10,
      minFoundingMembersUnion: 3,
      minFoundingMembersFederation: 3,
      minFoundingMembersConfederation: 2,
      minPreRegistrationMeetings: 2,
      supervisionPeriodMonths: 6,
      annualAccountTurnaroundDays: 21,
    },
    introQuestionnaireText: {
      backgroundAndRationale:
        'Department of Co-operatives Lesotho Digital Registry for SACCOs, Wool & Mohair, and Agricultural Cooperatives.',
      projectObjectives:
        'Digitize cooperative registration, unique certification, and annual statutory audit compliance across all 10 districts.',
      platformUrl: 'https://ls.coophub.africa',
    },
  },
  {
    id: 'BW',
    isoCode: 'BW',
    name: 'Botswana',
    isIcaAfricaMember: true,
    currencyCode: 'BWP',
    currencySymbol: 'P',
    addressLabels: {
      level1: 'District',
      level2: 'Sub-District',
      level3: 'Village / Ward',
    },
    defaultThresholds: {
      minFoundingMembersPrimary: 10,
      minFoundingMembersUnion: 3,
      minFoundingMembersFederation: 3,
      minFoundingMembersConfederation: 2,
      minPreRegistrationMeetings: 2,
      supervisionPeriodMonths: 6,
      annualAccountTurnaroundDays: 21,
    },
    introQuestionnaireText: {
      backgroundAndRationale:
        'Department for Co-operative Development Botswana National Registry & AMCU Livestock Marketing Platform.',
      projectObjectives:
        'Support livestock marketing cooperatives (BMC/AMCU), SACCOs, and consumer societies across Botswana.',
      platformUrl: 'https://bw.coophub.africa',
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
  {
    id: 'KE-KSM',
    countryId: 'KE',
    code: 'KSM',
    name: 'Kisumu County',
    namedMinistry: 'Kisumu County Directorate of Co-operatives',
    directorName: 'Ms. Beatrice Ochieng',
    directorPhone: '+254 722 310 400',
    inductionCourseLocation: 'Kisumu Co-operative Training Centre',
  },
  {
    id: 'GH-AA',
    countryId: 'GH',
    code: 'AA',
    name: 'Greater Accra Region',
    namedMinistry: 'Department of Co-operatives — Greater Accra Regional Office',
    directorName: 'Mr. Kwame Mensah',
    directorPhone: '+233 24 410 2200',
    inductionCourseLocation: 'Ghana Co-operative College, Kumasi / Accra',
  },
  {
    id: 'GH-AS',
    countryId: 'GH',
    code: 'AS',
    name: 'Ashanti Region',
    namedMinistry: 'Department of Co-operatives — Ashanti Regional Office',
    directorName: 'Mrs. Abena Boateng',
    directorPhone: '+233 24 410 3300',
    inductionCourseLocation: 'Ghana Co-operative College, Kumasi',
  },
  {
    id: 'EG-C',
    countryId: 'EG',
    code: 'CAI',
    name: 'Cairo Governorate',
    namedMinistry: 'General Authority for Cooperatives — Cairo Governorate',
    directorName: 'Dr. Tarek El-Masry',
    directorPhone: '+20 100 220 3300',
    inductionCourseLocation: 'Higher Institute for Cooperative Studies, Cairo',
  },
  {
    id: 'SN-DK',
    countryId: 'SN',
    code: 'DKR',
    name: 'Dakar Région',
    namedMinistry: 'Direction des Coopératives — Région de Dakar',
    directorName: 'M. Moussa Diop',
    directorPhone: '+221 77 510 2030',
    inductionCourseLocation: 'Centre National de Formation Coopérative, Dakar',
  },
  {
    id: 'TZ-DSM',
    countryId: 'TZ',
    code: 'DSM',
    name: 'Dar es Salaam Region',
    namedMinistry: 'Tanzania Cooperative Development Commission (TCDC) — Dar es Salaam',
    directorName: 'Mrs. Neema Mwambene',
    directorPhone: '+255 754 200 110',
    inductionCourseLocation: 'Moshi Co-operative University (MoCU) Regional Hub',
  },
  {
    id: 'RW-KGL',
    countryId: 'RW',
    code: 'KGL',
    name: 'Kigali City',
    namedMinistry: 'Rwanda Cooperative Agency (RCA) — Kigali Directorate',
    directorName: 'Mr. Jean-Paul Habimana',
    directorPhone: '+250 788 300 410',
    inductionCourseLocation: 'RCA Cooperative Academy, Kigali',
  },
  {
    id: 'TZ-ARS',
    countryId: 'TZ',
    code: 'ARS',
    name: 'Arusha Region',
    namedMinistry: 'Tanzania Cooperative Development Commission (TCDC) — Arusha',
    directorName: 'Mr. Eliakim Mollel',
    directorPhone: '+255 754 310 220',
    inductionCourseLocation: 'Moshi Co-operative University (MoCU), Moshi / Arusha',
  },
  {
    id: 'LS-MSU',
    countryId: 'LS',
    code: 'MSU',
    name: 'Maseru District',
    namedMinistry: 'Ministry of Trade, Industry & Co-operatives — Maseru Directorate',
    directorName: 'Mrs. Lineo Mokoena',
    directorPhone: '+266 5888 1200',
    inductionCourseLocation: 'Lesotho Co-operative College, Maseru',
  },
  {
    id: 'LS-LRB',
    countryId: 'LS',
    code: 'LRB',
    name: 'Leribe District',
    namedMinistry: 'Department of Co-operatives — Leribe Regional Office',
    directorName: 'Mr. Thabo Letsie',
    directorPhone: '+266 5888 1245',
    inductionCourseLocation: 'Lesotho Co-operative College, Hlotse Outreach',
  },
  {
    id: 'BW-SE',
    countryId: 'BW',
    code: 'SE',
    name: 'South-East District (Gaborone)',
    namedMinistry: 'Department for Co-operative Development — Gaborone Directorate',
    directorName: 'Mr. Kabelo Kgosi',
    directorPhone: '+267 71 200 310',
    inductionCourseLocation: 'Botswana Co-operative Training Centre, Sebele',
  },
  {
    id: 'BW-CEN',
    countryId: 'BW',
    code: 'CEN',
    name: 'Central District (Serowe / Palapye)',
    namedMinistry: 'Department for Co-operative Development — Central District',
    directorName: 'Mrs. Boitumelo Modise',
    directorPhone: '+267 71 200 445',
    inductionCourseLocation: 'Sebele Co-operative Training Hub',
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
  {
    id: 'NG-FCT-AMAC',
    stateId: 'NG-FCT',
    countryId: 'NG',
    code: 'AMC',
    name: 'Abuja Municipal (AMAC) LGA',
    areaOfficeName: 'AMAC Cooperative Area Office (Garki)',
    areaOfficePhone: '+234 803 311 0210',
    caoOfficerName: 'Mrs. Hauwa Bello',
    caoOfficerEmail: 'cao.amac@fctcoops.gov.ng',
  },
  {
    id: 'NG-KN-NASARAWA',
    stateId: 'NG-KN',
    countryId: 'NG',
    code: 'NSR',
    name: 'Nasarawa LGA',
    areaOfficeName: 'Nasarawa Area Cooperative Office (Kano)',
    areaOfficePhone: '+234 803 444 9010',
    caoOfficerName: 'Alhaji Sani Danladi',
    caoOfficerEmail: 'cao.nasarawa@kanocoops.gov.ng',
  },
  {
    id: 'KE-NBO-WESTLANDS',
    stateId: 'KE-NBO',
    countryId: 'KE',
    code: 'WST',
    name: 'Westlands Sub-County',
    areaOfficeName: 'Westlands Sub-County Co-operative Office',
    areaOfficePhone: '+254 722 100 211',
    caoOfficerName: 'Ms. Grace Wanjiku',
    caoOfficerEmail: 'coops.westlands@cooperatives.go.ke',
  },
  {
    id: 'KE-NBO-KASARANI',
    stateId: 'KE-NBO',
    countryId: 'KE',
    code: 'KSR',
    name: 'Kasarani Sub-County',
    areaOfficeName: 'Kasarani Sub-County Co-operative Office',
    areaOfficePhone: '+254 722 100 212',
    caoOfficerName: 'Mr. David Mutua',
    caoOfficerEmail: 'coops.kasarani@cooperatives.go.ke',
  },
  {
    id: 'KE-KSM-CENTRAL',
    stateId: 'KE-KSM',
    countryId: 'KE',
    code: 'KSMC',
    name: 'Kisumu Central Sub-County',
    areaOfficeName: 'Kisumu Central Co-operative Desk',
    areaOfficePhone: '+254 722 310 411',
    caoOfficerName: 'Mr. George Otieno',
    caoOfficerEmail: 'coops.kisumu@cooperatives.go.ke',
  },
  {
    id: 'GH-AA-ACCRA',
    stateId: 'GH-AA',
    countryId: 'GH',
    code: 'AMA',
    name: 'Accra Metropolitan District',
    areaOfficeName: 'Accra Metro Co-operative District Office',
    areaOfficePhone: '+233 24 410 2210',
    caoOfficerName: 'Mr. Kofi Mensah',
    caoOfficerEmail: 'accra@doc.gov.gh',
  },
  {
    id: 'GH-AS-KUMASI',
    stateId: 'GH-AS',
    countryId: 'GH',
    code: 'KMA',
    name: 'Kumasi Metropolitan District',
    areaOfficeName: 'Kumasi Metro Co-operative District Office',
    areaOfficePhone: '+233 24 410 3310',
    caoOfficerName: 'Mrs. Akosua Osei',
    caoOfficerEmail: 'kumasi@doc.gov.gh',
  },
  {
    id: 'EG-C-MAADI',
    stateId: 'EG-C',
    countryId: 'EG',
    code: 'MAD',
    name: 'Maadi Markaz / District',
    areaOfficeName: 'Maadi Cooperative Supervision Desk',
    areaOfficePhone: '+20 100 220 3310',
    caoOfficerName: 'Eng. Karim Hassan',
    caoOfficerEmail: 'maadi@coop.gov.eg',
  },
  {
    id: 'SN-DK-PLATEAU',
    stateId: 'SN-DK',
    countryId: 'SN',
    code: 'PLT',
    name: 'Dakar-Plateau Département',
    areaOfficeName: 'Bureau Départemental des Coopératives — Dakar-Plateau',
    areaOfficePhone: '+221 77 510 2035',
    caoOfficerName: 'Mme. Aminata Ndiaye',
    caoOfficerEmail: 'plateau@cooperatives.sn',
  },
  {
    id: 'TZ-DSM-ILALA',
    stateId: 'TZ-DSM',
    countryId: 'TZ',
    code: 'ILL',
    name: 'Ilala District (Wilaya)',
    areaOfficeName: 'Ilala Cooperative Development Office',
    areaOfficePhone: '+255 754 200 115',
    caoOfficerName: 'Mr. Juma Mussa',
    caoOfficerEmail: 'ilala@ushirika.go.tz',
  },
  {
    id: 'RW-KGL-GASABO',
    stateId: 'RW-KGL',
    countryId: 'RW',
    code: 'GSB',
    name: 'Gasabo District',
    areaOfficeName: 'Gasabo Cooperative Inspection Desk',
    areaOfficePhone: '+250 788 300 415',
    caoOfficerName: 'Ms. Aline Uwimana',
    caoOfficerEmail: 'gasabo@rca.gov.rw',
  },
  {
    id: 'TZ-ARS-MERU',
    stateId: 'TZ-ARS',
    countryId: 'TZ',
    code: 'MRU',
    name: 'Meru District (Wilaya)',
    areaOfficeName: 'Meru Cooperative Development Office',
    areaOfficePhone: '+255 754 310 225',
    caoOfficerName: 'Mrs. Grace Pallangyo',
    caoOfficerEmail: 'meru@ushirika.go.tz',
  },
  {
    id: 'LS-MSU-CENTRAL',
    stateId: 'LS-MSU',
    countryId: 'LS',
    code: 'MSUC',
    name: 'Maseru Central Constituency',
    areaOfficeName: 'Maseru Central Co-operative Office',
    areaOfficePhone: '+266 5888 1210',
    caoOfficerName: 'Mr. Teboho Mohapi',
    caoOfficerEmail: 'maseru@coops.gov.ls',
  },
  {
    id: 'LS-LRB-HLOTSE',
    stateId: 'LS-LRB',
    countryId: 'LS',
    code: 'HLT',
    name: 'Hlotse Constituency',
    areaOfficeName: 'Hlotse Co-operative Area Desk',
    areaOfficePhone: '+266 5888 1250',
    caoOfficerName: 'Ms. Palesa Nthunya',
    caoOfficerEmail: 'hlotse@coops.gov.ls',
  },
  {
    id: 'BW-SE-GAB',
    stateId: 'BW-SE',
    countryId: 'BW',
    code: 'GAB',
    name: 'Gaborone Sub-District',
    areaOfficeName: 'Gaborone Co-operative Development Office',
    areaOfficePhone: '+267 71 200 315',
    caoOfficerName: 'Ms. Lorato Sekgoma',
    caoOfficerEmail: 'gaborone@coops.gov.bw',
  },
  {
    id: 'BW-CEN-SEROWE',
    stateId: 'BW-CEN',
    countryId: 'BW',
    code: 'SRW',
    name: 'Serowe Sub-District',
    areaOfficeName: 'Serowe AMCU & Co-operative Office',
    areaOfficePhone: '+267 71 200 450',
    caoOfficerName: 'Mr. Phenyo Khama',
    caoOfficerEmail: 'serowe@coops.gov.bw',
  },
];

export interface Level3Unit {
  id: string;
  level2Id: string;
  name: string;
}

export const SEED_LEVEL3_UNITS: Level3Unit[] = [
  { id: 'WRD-KDN-01', level2Id: 'NG-KD-NORTH', name: 'Unguwan Rimi Ward' },
  { id: 'WRD-KDN-02', level2Id: 'NG-KD-NORTH', name: 'Kawo Ward' },
  { id: 'WRD-KDN-03', level2Id: 'NG-KD-NORTH', name: 'Gabasawa / Unguwan Sarki Ward' },
  { id: 'WRD-KDS-01', level2Id: 'NG-KD-SOUTH', name: 'Barnawa Ward' },
  { id: 'WRD-KDS-02', level2Id: 'NG-KD-SOUTH', name: 'Kakuri Gwari Ward' },
  { id: 'WRD-CHK-01', level2Id: 'NG-KD-CHIKUN', name: 'Sabon Tasha Ward' },
  { id: 'WRD-ZAR-01', level2Id: 'NG-KD-ZARIA', name: 'Tudun Wada Ward' },
  { id: 'WRD-SBG-01', level2Id: 'NG-KD-SABON', name: 'Samaru Ward' },
  { id: 'WRD-IGB-01', level2Id: 'NG-KD-IGABI', name: 'Rigachikun Ward' },
  { id: 'WRD-JMA-01', level2Id: 'NG-KD-JEMAA', name: 'Kafanchan A Ward' },
  { id: 'WRD-IKJ-01', level2Id: 'NG-LA-IKEJA', name: 'Alausa Ward' },
  { id: 'WRD-ETI-01', level2Id: 'NG-LA-ETI', name: 'Victoria Island Ward' },
  { id: 'WRD-IKD-01', level2Id: 'NG-LA-IKORODU', name: 'Ikorodu Central Ward' },
  { id: 'WRD-AMC-01', level2Id: 'NG-FCT-AMAC', name: 'Garki Ward' },
  { id: 'WRD-NSR-01', level2Id: 'NG-KN-NASARAWA', name: 'Nasarawa GRA Ward' },
  { id: 'WRD-WST-01', level2Id: 'KE-NBO-WESTLANDS', name: 'Parklands / Highridge Ward' },
  { id: 'WRD-WST-02', level2Id: 'KE-NBO-WESTLANDS', name: 'Kangemi Ward' },
  { id: 'WRD-KSR-01', level2Id: 'KE-NBO-KASARANI', name: 'Roysambu Ward' },
  { id: 'WRD-KSMC-01', level2Id: 'KE-KSM-CENTRAL', name: 'Milimani Ward' },
  { id: 'WRD-AMA-01', level2Id: 'GH-AA-ACCRA', name: 'Osu Klottey Electoral Area' },
  { id: 'WRD-KMA-01', level2Id: 'GH-AS-KUMASI', name: 'Adum Electoral Area' },
  { id: 'WRD-MAD-01', level2Id: 'EG-C-MAADI', name: 'Degla Shiyakha' },
  { id: 'WRD-PLT-01', level2Id: 'SN-DK-PLATEAU', name: 'Commune de Dakar-Plateau' },
  { id: 'WRD-ILL-01', level2Id: 'TZ-DSM-ILALA', name: 'Kariakoo Kata' },
  { id: 'WRD-ARS-01', level2Id: 'TZ-ARS-MERU', name: 'Usa River Kata' },
  { id: 'WRD-GSB-01', level2Id: 'RW-KGL-GASABO', name: 'Kimihurura Sector' },
  { id: 'WRD-MSU-01', level2Id: 'LS-MSU-CENTRAL', name: 'Maseru Urban Community Council' },
  { id: 'WRD-HLT-01', level2Id: 'LS-LRB-HLOTSE', name: 'Tsikoane Community Council' },
  { id: 'WRD-GAB-01', level2Id: 'BW-SE-GAB', name: 'Gaborone Central Ward' },
  { id: 'WRD-SRW-01', level2Id: 'BW-CEN-SEROWE', name: 'Serowe Central Ward' },
];

export function getLevel3UnitsForLevel2(level2Id?: string): Level3Unit[] {
  if (!level2Id) return SEED_LEVEL3_UNITS;
  return SEED_LEVEL3_UNITS.filter((u) => u.level2Id === level2Id);
}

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

const DEFAULT_COOP_BY_COUNTRY: Record<string, { id: string; name: string }> = {
  NG: {
    id: 'COOP-NG-KD-2026-0001',
    name: 'Zazzau Sunrise Multipurpose Cooperative Society Ltd',
  },
  KE: {
    id: 'COOP-KE-NBO-2026-0001',
    name: 'Nairobi Greenbelt Dairy & SACCO Society Ltd',
  },
  GH: {
    id: 'COOP-GH-AS-2026-0001',
    name: 'Kumasi Golden Cocoa Farmers Cooperative Union',
  },
  EG: {
    id: 'COOP-EG-C-2026-0001',
    name: 'Delta Nile Agro-Processing Cooperative Society',
  },
  SN: {
    id: 'COOP-SN-DK-2026-0001',
    name: 'Coopérative Agricole Teranga de Dakar',
  },
  TZ: {
    id: 'COOP-TZ-DSM-2026-0001',
    name: 'Kilimanjaro & Ilala AMCOS Cooperative Society',
  },
  RW: {
    id: 'COOP-RW-KGL-2026-0001',
    name: 'Kigali Umurenge Coffee & SACCO Cooperative',
  },
  LS: {
    id: 'COOP-LS-MSU-2026-0001',
    name: 'Maluti Highland Wool, Mohair & SACCO Cooperative Ltd',
  },
  BW: {
    id: 'COOP-BW-SE-2026-0001',
    name: 'Gaborone Cattle & AMCU Marketing Cooperative Society',
  },
};

export function matchesContextScope(
  recordStateId: string | undefined,
  activeCountryId: string,
  activeStateId?: string,
): boolean {
  if (activeStateId) {
    return recordStateId === activeStateId;
  }
  if (!recordStateId) return true;
  return recordStateId.startsWith(`${activeCountryId}-`);
}

interface StoredContextScope {
  activePlatform?: PlatformContext;
  activeCountryId?: string;
  activeStateId?: string | 'ALL';
}

function readStoredContextScope(): StoredContextScope {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage?.getItem?.(CONTEXT_SCOPE_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as StoredContextScope;
  } catch {
    return {};
  }
}

function writeStoredContextScope(patch: StoredContextScope): void {
  if (typeof window === 'undefined') return;
  try {
    const prev = readStoredContextScope();
    window.localStorage?.setItem?.(
      CONTEXT_SCOPE_STORAGE_KEY,
      JSON.stringify({ ...prev, ...patch }),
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
    writeStoredContextScope({ activePlatform: platform });
    set({ activePlatform: platform });
  },

  hydrateContextScope: (pathname) => {
    const stored = readStoredContextScope();
    const routePlatform: PlatformContext | null = pathname?.startsWith('/coopatrix')
      ? 'coopatrix'
      : pathname?.startsWith('/coophub')
        ? 'coophub'
        : null;
    const resolvedPlatform =
      routePlatform ??
      (stored.activePlatform === 'coopatrix' || stored.activePlatform === 'coophub'
        ? stored.activePlatform
        : get().activePlatform);

    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-platform', resolvedPlatform);
    }
    if (routePlatform) {
      writeStoredContextScope({ activePlatform: routePlatform });
    }

    const nextCountry = stored.activeCountryId
      ? SEED_COUNTRIES.find((c) => c.id === stored.activeCountryId) ?? get().activeCountry
      : get().activeCountry;
    const nextStateId =
      stored.activeStateId === 'ALL'
        ? undefined
        : stored.activeStateId ?? get().activeStateId;
    const defaultCoop = DEFAULT_COOP_BY_COUNTRY[nextCountry.id];

    const currentLga = SEED_AREA_OFFICES.find((l) => l.id === get().activeLgaId);
    const lgaStillValid =
      currentLga &&
      currentLga.countryId === nextCountry.id &&
      (!nextStateId || currentLga.stateId === nextStateId);

    set({
      activePlatform: resolvedPlatform,
      activeCountry: nextCountry,
      activeStateId: nextStateId,
      activeLgaId: lgaStillValid ? get().activeLgaId : undefined,
      ...(defaultCoop
        ? {
            activeCooperativeId: defaultCoop.id,
            activeCooperativeName: defaultCoop.name,
          }
        : {}),
    });
  },

  setActiveCountry: (countryId) => {
    const found = SEED_COUNTRIES.find((c) => c.id === countryId) ?? SEED_COUNTRIES[0];
    const firstState = SEED_STATES_OR_REGIONS.find((s) => s.countryId === found.id);
    const defaultCoop = DEFAULT_COOP_BY_COUNTRY[found.id];
    writeStoredContextScope({
      activeCountryId: found.id,
      activeStateId: firstState?.id ?? 'ALL',
    });
    set({
      activeCountry: found,
      activeStateId: firstState?.id,
      activeLgaId: undefined,
      ...(defaultCoop
        ? {
            activeCooperativeId: defaultCoop.id,
            activeCooperativeName: defaultCoop.name,
          }
        : {}),
    });
  },

  setActiveState: (stateId) => {
    writeStoredContextScope({ activeStateId: stateId ?? 'ALL' });
    set({
      activeStateId: stateId,
      activeLgaId: undefined,
    });
  },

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
