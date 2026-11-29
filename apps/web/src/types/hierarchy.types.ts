/**
 * Cooperative 4-Tier Hierarchy & Appendix B Cooperative Types
 * Spec Ref: Section 4, Section 6.2, Appendix A1 & Appendix B
 */

export type CooperativeHierarchyLevel =
  | 'PRIMARY'        // Members are individuals; regulator counterpart: District Office
  | 'UNION'          // Members are primaries (set up as branches); counterpart: Zone Office
  | 'FEDERATION'     // Members are unions (set up as branches); counterpart: Regional Bureau
  | 'CONFEDERATION'; // Members are federations (set up as branches); counterpart: Federal Cooperative Agency

export type CooperativeMacroCategory = 'SERVICE' | 'PRODUCER_WORKER';

export type CooperativeTypeCode =
  | 'CONSUMER'
  | 'MARKETING'
  | 'MULTIPURPOSE'
  | 'SAVINGS_AND_CREDIT' // SACCO / Thrift & Credit
  | 'RESOURCE_SOCIETIES'
  | 'HOUSING'
  | 'PROCESSING'
  | 'PRODUCER'
  | 'AGRICULTURAL'
  | 'LIVESTOCK_AND_ANIMAL'
  | 'DAIRY'
  | 'FOOD_AND_RETAIL'
  | 'ARTS_CRAFTS_NATURAL_RESOURCES'
  | 'FARMING'
  | 'INSURANCE'
  | 'TRANSPORTATION'
  | 'CONSULTANCY'
  | 'GENERAL';

export type NonFinancialProcessModel =
  | 'MEMBERS_DEPOSITS'
  | 'LIVESTOCK_MC_AMCU'
  | 'PRODUCE_MARKETING'
  | 'ARTS_CRAFTS'
  | 'POULTRY_BROILERS_LAYERS_HATCHERY'
  | 'SMALL_STOCK'
  | 'PIGGERY'
  | 'DAIRY_COLLECTION_PLANT'
  | 'RETAIL_SUPERMARKET_POS'
  | 'SERVICES_CONSULTANCY'
  | 'FISHERY'
  | 'TOURISM'
  | 'FORESTRY_TREE_NURSERY'
  | 'ENTERTAINMENT'
  | 'MANUFACTURING'
  | 'BUTCHERY'
  | 'BAKERY_CAFETERIA'
  | 'TRUCK_HIRE'
  | 'FILLING_STATION'
  | 'HOUSING_PROPERTY';

export interface CooperativeTypeDefinition {
  code: CooperativeTypeCode;
  macroCategory: CooperativeMacroCategory;
  label: string;
  shortQuestionnaireAlias: string; // Maps Appendix A1 shortlist to Appendix B
  subTypes: string[];
  enabledCoopatrixModules: string[];
  /** True for Multipurpose Cooperatives, allowing custom module selection ("Bouquet of Preference") at setup */
  supportsBouquetOfPreference?: boolean;
  nonFinancialModels?: NonFinancialProcessModel[];
}

export interface CooperativeBranch {
  id: string;
  cooperativeId: string;
  code: string;
  name: string; // Every cooperative gets a default "Head Office" branch
  isHeadOffice: boolean;
  memberCooperativeId?: string; // When a Union/Federation sets up a member primary/union as a branch
  status: 'AWAITING_ACTIVATION' | 'ACTIVE' | 'INACTIVE';
  branchAdminId?: string;
  branchAdminStatus?: 'AWAITING_CHECKER_APPROVAL' | 'ACTIVE' | 'REJECTED';
}
