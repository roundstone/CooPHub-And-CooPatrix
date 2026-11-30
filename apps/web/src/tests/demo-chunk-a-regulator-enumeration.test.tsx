import { describe, expect, it, beforeEach } from 'vitest';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import { enumerationQuestionnaireSchema } from '@/features/enumeration/schemas/enumeration.schema';

describe('Kaduna Demo Chunk A — Regulator Dashboard Drill-Down & Enumeration', () => {
  beforeEach(() => {
    useKadunaDemoStore.getState().resetKadunaDemo();
  });

  it('defaults active geographic scope to Kaduna State (NG-KD) and Zazzau Sunrise Multipurpose Cooperative', () => {
    const scope = useContextScopeStore.getState();
    expect(scope.activeCountry.id).toBe('NG');
    expect(scope.activeCountry.currencySymbol).toBe('₦');
    expect(scope.activeStateId).toBe('NG-KD');
    expect(scope.activeCooperativeName).toContain('Zazzau Sunrise Multipurpose');
  });

  it('seeds the Golden Thread cooperative in Kaduna North LGA, Unguwan Rimi Ward with valid GPS and Naira amounts', () => {
    const { cooperatives, goldenCooperativeId } = useKadunaDemoStore.getState();
    const golden = cooperatives.find((c) => c.id === goldenCooperativeId);
    expect(golden).toBeDefined();
    expect(golden?.lgaName).toBe('Kaduna North LGA');
    expect(golden?.wardName).toBe('Unguwan Rimi Ward');
    expect(golden?.gpsLatitude).toBe('10.5264° N');
    expect(golden?.gpsLongitude).toBe('7.4388° E');
    expect(golden?.totalMembers).toBe(196);
    expect(golden?.shareCapitalNaira).toBe(19600000);
  });

  it('validates Area Officer Enumeration Questionnaire schema and adds a new Kaduna cooperative with auto-computed total members', () => {
    const payload = {
      name: 'Kawo Modern Irrigated Rice & Sorghum Farmers Cooperative Ltd',
      cooperativeType: 'Agricultural & Produce Cooperative' as const,
      lgaId: 'NG-KD-NORTH',
      wardId: 'NG-KD-NORTH-KAWO',
      physicalAddress: 'No. 27 Zaria Road, Near Kawo Flyover Market, Kaduna North',
      gpsLatitude: '10.5812° N',
      gpsLongitude: '7.4491° E',
      foundedYear: 2024,
      maleMembers: 64,
      femaleMembers: 78,
      youthMembers: 52,
      shareCapitalNaira: 14200000,
      totalSavingsNaira: 29500000,
      activeLoanPortfolioNaira: 18400000,
      annualTurnoverNaira: 51000000,
      primaryBankName: 'Jaiz Bank',
      accountNumberMasked: '0006712398',
      presidentName: 'Alhaji Nasiru Abdullahi',
      presidentPhone: '+234 803 519 4420',
      presidentNin: '51829304712',
      secretaryName: 'Hajiya Zainab Umar',
      secretaryPhone: '+234 806 210 9934',
      treasurerName: 'Mallam Bashir Lawal',
      treasurerPhone: '+234 802 881 5509',
    };

    const parsed = enumerationQuestionnaireSchema.safeParse(payload);
    expect(parsed.success).toBe(true);

    const created = useKadunaDemoStore.getState().addOrUpdateEnumeratedCooperative({
      registrationNumber: '',
      certificateControlNumber: '',
      name: payload.name,
      cooperativeType: payload.cooperativeType,
      stateId: 'NG-KD',
      stateName: 'Kaduna State',
      lgaId: payload.lgaId,
      lgaName: 'Kaduna North',
      wardId: payload.wardId,
      wardName: 'Kawo',
      physicalAddress: payload.physicalAddress,
      gpsLatitude: payload.gpsLatitude,
      gpsLongitude: payload.gpsLongitude,
      foundedYear: payload.foundedYear,
      maleMembers: payload.maleMembers,
      femaleMembers: payload.femaleMembers,
      youthMembers: payload.youthMembers,
      shareCapitalNaira: payload.shareCapitalNaira,
      totalSavingsNaira: payload.totalSavingsNaira,
      activeLoanPortfolioNaira: payload.activeLoanPortfolioNaira,
      annualTurnoverNaira: payload.annualTurnoverNaira,
      primaryBankName: payload.primaryBankName,
      accountNumberMasked: payload.accountNumberMasked,
      captureChannel: 'Area Officer Field Tablet',
      enumeratedByOfficer: 'Mallam Musa Abdullahi',
      enumeratedAt: new Date().toISOString(),
      enumerationStatus: 'Enumerated & Verified',
      registrationStage: 'Submitted — Pending Area Officer Review',
      trustees: [],
    });

    expect(created.totalMembers).toBe(142);
    expect(useKadunaDemoStore.getState().cooperatives[0].name).toBe(payload.name);
  });

  it('imports bulk Excel/CSV Kaduna cooperatives and prevents duplicate rows on re-import', () => {
    const initialCount = useKadunaDemoStore.getState().cooperatives.length;
    const batch = [
      {
        name: 'Narayi Women Shea Butter & Groundnut Oil Processors Cooperative Ltd',
        cooperativeType: 'Women & Youth Enterprise Cooperative' as const,
        lgaId: 'NG-KD-CHIKUN',
        lgaName: 'Chikun',
        wardId: 'NG-KD-CHIKUN-NARAYI',
        wardName: 'Narayi',
        physicalAddress: 'No. 8 Bayan Dutse Street, Narayi High Cost',
        gpsLatitude: '10.4912° N',
        gpsLongitude: '7.4631° E',
        maleMembers: 12,
        femaleMembers: 138,
        shareCapitalNaira: 15000000,
        totalSavingsNaira: 32400000,
        primaryBankName: 'Zenith Bank',
        presidentName: 'Mrs. Rhoda Markus',
        presidentPhone: '+234 803 771 2904',
      },
    ];

    const firstImported = useKadunaDemoStore.getState().importBulkCooperatives(batch);
    expect(firstImported).toBe(1);
    expect(useKadunaDemoStore.getState().cooperatives.length).toBe(initialCount + 1);

    const secondImported = useKadunaDemoStore.getState().importBulkCooperatives(batch);
    expect(secondImported).toBe(0);
    expect(useKadunaDemoStore.getState().cooperatives.length).toBe(initialCount + 1);
  });
});
