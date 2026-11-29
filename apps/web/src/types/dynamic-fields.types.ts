/**
 * Dynamic Questionnaire Field Builder (EN-10) & Report Query Builder (SH-17) Contracts
 * Spec Ref: Section 5.1 (Questionnaire field builder) & Section 7 (Reporting and query)
 */

export type DynamicFieldType = 'text' | 'number' | 'date' | 'select' | 'file';

export interface DynamicQuestionnaireField {
  id: string;
  key: string; // e.g., "custom_irrigation_hectares"
  label: string;
  type: DynamicFieldType;
  required: boolean;
  position: number;
  countryId: string;
  stateId?: string; // If omitted, applies to entire country
  options?: string[]; // Used when type === 'select'
  placeholder?: string;
  helpText?: string;
  createdAt: string;
}

export type QueryOperator =
  | 'equals'
  | 'not_equals'
  | 'contains'
  | 'greater_than'
  | 'less_than'
  | 'between'
  | 'in';

export interface ReportQueryCondition {
  id: string;
  fieldKey: string;
  fieldLabel: string;
  operator: QueryOperator;
  value: string | number;
  secondaryValue?: string | number;
}

export type ReportComparisonHorizon = 'CURRENT_ONLY' | 'HISTORICAL_VS_CURRENT' | 'CURRENT_VS_PROJECTED';

export interface SavedReportDefinition {
  id: string;
  title: string;
  modulePrefix: 'EN' | 'CE' | 'RG' | 'CP' | 'AS' | 'GV' | 'MB' | 'SC' | 'FM' | 'HR' | 'GS' | 'NF';
  description: string;
  selectedColumns: string[];
  conditions: ReportQueryCondition[];
  sortByField: string;
  sortDirection: 'asc' | 'desc';
  groupByField?: string;
  comparisonHorizon: ReportComparisonHorizon;
  chartType: 'bar' | 'area' | 'pie' | 'line';
  createdAt: string;
}
