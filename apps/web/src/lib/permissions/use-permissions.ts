import type { CooperativeTypeCode, CooperativeTypeDefinition } from '@/types';
import { useAuthStore } from '@/stores/use-auth-store';
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import type { PermissionKey } from '@/types';

/**
 * Appendix B & Appendix A1 Cooperative Types Matrix
 * Dynamically drives which Coopatrix modules appear in the sidebar (CS-03 & Q-A8)
 */
export const COOPERATIVE_TYPE_CATALOG: CooperativeTypeDefinition[] = [
  {
    code: 'MULTIPURPOSE',
    macroCategory: 'SERVICE',
    label: 'Multipurpose Cooperative',
    shortQuestionnaireAlias: 'Multi-purpose',
    subTypes: [
      'Consumer Goods & Agricultural Services',
      'Staff Multipurpose & Savings',
      'Custom Bouquet of Preference (Multi-Sector)',
    ],
    enabledCoopatrixModules: ['CS', 'MB', 'SC', 'FM', 'HR', 'GS', 'MH', 'IN', 'NF'],
    supportsBouquetOfPreference: true,
    nonFinancialModels: [
      'MEMBERS_DEPOSITS',
      'PRODUCE_MARKETING',
      'RETAIL_SUPERMARKET_POS',
      'LIVESTOCK_MC_AMCU',
      'DAIRY_COLLECTION_PLANT',
      'FISHERY',
      'TOURISM',
      'FORESTRY_TREE_NURSERY',
      'ENTERTAINMENT',
      'MANUFACTURING',
      'BUTCHERY',
      'BAKERY_CAFETERIA',
      'TRUCK_HIRE',
      'FILLING_STATION',
      'HOUSING_PROPERTY',
    ],
  },
  {
    code: 'SAVINGS_AND_CREDIT',
    macroCategory: 'SERVICE',
    label: 'Savings and Credit Cooperative (SACCO)',
    shortQuestionnaireAlias: 'Thrift and credit',
    subTypes: ['Institutional SACCO (Employer Stop-Order)', 'Community-Based SACCO'],
    enabledCoopatrixModules: ['CS', 'MB', 'SC', 'FM', 'HR', 'GS', 'IN'],
    nonFinancialModels: ['MEMBERS_DEPOSITS'],
  },
  {
    code: 'AGRICULTURAL',
    macroCategory: 'PRODUCER_WORKER',
    label: 'Agricultural & Produce Marketing Cooperative',
    shortQuestionnaireAlias: 'Agricultural',
    subTypes: ['Sorghum, Beans, Millet, Groundnuts, Maize', 'Horticulture & Crop Protection'],
    enabledCoopatrixModules: ['CS', 'MB', 'FM', 'HR', 'GS', 'MH', 'IN', 'NF'],
    nonFinancialModels: ['PRODUCE_MARKETING'],
  },
  {
    code: 'LIVESTOCK_AND_ANIMAL',
    macroCategory: 'PRODUCER_WORKER',
    label: 'Livestock, Poultry, Small Stock, Piggery & Fishery',
    shortQuestionnaireAlias: 'Production',
    subTypes: [
      'Cattle Livestock Marketing (AMCU / Meat Commission)',
      'Small Stock (Goats & Sheep)',
      'Poultry (Broilers, Layers & Hatchery)',
      'Piggery, Fishery & Butchery',
    ],
    enabledCoopatrixModules: ['CS', 'MB', 'FM', 'HR', 'GS', 'MH', 'IN', 'NF'],
    nonFinancialModels: [
      'LIVESTOCK_MC_AMCU',
      'SMALL_STOCK',
      'POULTRY_BROILERS_LAYERS_HATCHERY',
      'PIGGERY',
      'FISHERY',
      'BUTCHERY',
    ],
  },
  {
    code: 'DAIRY',
    macroCategory: 'PRODUCER_WORKER',
    label: 'Dairy Collection & Processing Cooperative',
    shortQuestionnaireAlias: 'Agricultural',
    subTypes: ['Raw Milk Collection Centres', 'UHT Processing, Yoghurt, Ghee & AI Services'],
    enabledCoopatrixModules: ['CS', 'MB', 'FM', 'HR', 'GS', 'MH', 'IN', 'NF'],
    nonFinancialModels: ['DAIRY_COLLECTION_PLANT'],
  },
  {
    code: 'CONSUMER',
    macroCategory: 'SERVICE',
    label: 'Consumer, Supermarket, Bakery & Filling Station Cooperative',
    shortQuestionnaireAlias: 'Consumer',
    subTypes: [
      'Departmental Supermarket POS',
      'Bakery & Institutional Cafeteria',
      'Filling Station & Petroleum Wet-Stock',
      'Wholesale Consumer Store',
    ],
    enabledCoopatrixModules: ['CS', 'MB', 'FM', 'HR', 'GS', 'MH', 'IN', 'NF'],
    nonFinancialModels: ['RETAIL_SUPERMARKET_POS', 'BAKERY_CAFETERIA', 'FILLING_STATION'],
  },
  {
    code: 'ARTS_CRAFTS_NATURAL_RESOURCES',
    macroCategory: 'PRODUCER_WORKER',
    label: 'Arts, Crafts, Forestry, Tourism & Entertainment Cooperative',
    shortQuestionnaireAlias: 'Marketing',
    subTypes: [
      'Basket-Weaving, Grass Works & Pottery',
      'Stone Cutting, Leather Works, Knitting & Sewing',
      'Forestry & Tree Nurseries',
      'Tourism, Manufacturing & Entertainment',
    ],
    enabledCoopatrixModules: ['CS', 'MB', 'FM', 'HR', 'GS', 'MH', 'IN', 'NF'],
    nonFinancialModels: [
      'ARTS_CRAFTS',
      'FORESTRY_TREE_NURSERY',
      'TOURISM',
      'ENTERTAINMENT',
      'MANUFACTURING',
    ],
  },
  {
    code: 'TRANSPORTATION',
    macroCategory: 'SERVICE',
    label: 'Transportation & Truck Hire Cooperative',
    shortQuestionnaireAlias: 'Transportation',
    subTypes: ['Member Truck Hire & Haulage Dispatch', 'Filling Station & Fleet Depot'],
    enabledCoopatrixModules: ['CS', 'MB', 'FM', 'HR', 'GS', 'MH', 'IN', 'NF'],
    nonFinancialModels: ['TRUCK_HIRE', 'FILLING_STATION'],
  },
  {
    code: 'CONSULTANCY',
    macroCategory: 'SERVICE',
    label: 'Consultancy & Professional Services Cooperative',
    shortQuestionnaireAlias: 'Others',
    subTypes: [
      'Primary Model (Member Skill Consultants)',
      'Secondary/Union Model (Audit, Inspection, Bookkeeping & Education)',
    ],
    enabledCoopatrixModules: ['CS', 'MB', 'FM', 'HR', 'GS', 'MH', 'IN', 'NF'],
    nonFinancialModels: ['SERVICES_CONSULTANCY'],
  },
  {
    code: 'INSURANCE',
    macroCategory: 'SERVICE',
    label: 'Insurance Cooperative Society',
    shortQuestionnaireAlias: 'Insurance',
    subTypes: [
      'Cooperative Insurance Company (Life & General Underwriting)',
      'Cooperative Acting as Insurance Broker',
    ],
    enabledCoopatrixModules: ['CS', 'MB', 'FM', 'HR', 'GS', 'IC', 'IN'],
  },
  {
    code: 'HOUSING',
    macroCategory: 'SERVICE',
    label: 'Housing & Property Management Cooperative',
    shortQuestionnaireAlias: 'Housing',
    subTypes: [
      'Phase I: Formation, Land Acquisition & Unit Allocation',
      'Phase II: Lease, Tenancy & Estate Management (1-Month Security Deposit)',
      'Tenant Ownership & Co-Ownership',
    ],
    enabledCoopatrixModules: ['CS', 'MB', 'SC', 'FM', 'HR', 'GS', 'IN', 'NF'],
    nonFinancialModels: ['HOUSING_PROPERTY'],
  },
];

export function getCooperativeTypeDefinition(
  code: CooperativeTypeCode,
): CooperativeTypeDefinition {
  return (
    COOPERATIVE_TYPE_CATALOG.find((t) => t.code === code) ?? COOPERATIVE_TYPE_CATALOG[0]
  );
}

/**
 * Hook providing RBAC permission checks, geographic jurisdiction scope,
 * and dynamic Coopatrix module visibility.
 */
export function usePermissions() {
  const user = useAuthStore((s) => s.user);
  const activeCooperativeType = useContextScopeStore((s) => s.activeCooperativeType);

  const hasPermission = (permission?: PermissionKey): boolean => {
    if (!permission) return true;
    if (user.role === 'SUPER_ADMIN') return true;
    return user.permissions.includes(permission);
  };

  const hasAnyPermission = (permissions: PermissionKey[]): boolean => {
    if (user.role === 'SUPER_ADMIN') return true;
    return permissions.some((p) => user.permissions.includes(p));
  };

  const isCoopatrixModuleEnabled = (modulePrefix: string): boolean => {
    const typeDef = getCooperativeTypeDefinition(activeCooperativeType);
    return typeDef.enabledCoopatrixModules.includes(modulePrefix);
  };

  return {
    user,
    role: user.role,
    hasPermission,
    hasAnyPermission,
    isCoopatrixModuleEnabled,
  };
}
