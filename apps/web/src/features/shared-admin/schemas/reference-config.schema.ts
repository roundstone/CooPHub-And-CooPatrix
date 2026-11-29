import { z } from 'zod';

/**
 * SH-10: Country & Address Hierarchy Schema
 */
export const countryFormSchema = z.object({
  isoCode: z
    .string()
    .trim()
    .min(2, 'Enter a 2-letter ISO country code (e.g. NG, KE, GH).')
    .max(3, 'ISO code must be 2 or 3 uppercase letters.'),
  name: z.string().trim().min(2, 'Country name is required.'),
  regionBloc: z.enum([
    'West Africa (ECOWAS)',
    'East Africa (EAC)',
    'North Africa',
    'Southern Africa (SADC)',
    'Central Africa (ECCAS)',
  ]),
  currencyCode: z
    .string()
    .trim()
    .length(3, 'Currency code must be a 3-letter ISO 4217 code (e.g. NGN, KES).'),
  currencySymbol: z.string().trim().min(1, 'Currency symbol is required (e.g. ₦, KSh).'),
  level1Label: z.string().trim().min(2, 'Level 1 label is required (e.g. State, County, Region).'),
  level2Label: z.string().trim().min(2, 'Level 2 label is required (e.g. LGA, Sub-County, District).'),
  level3Label: z.string().trim().min(2, 'Level 3 label is required (e.g. Ward, Commune).'),
  nonLiquidWeightUnitsCsv: z
    .string()
    .trim()
    .min(2, 'Specify at least one weight unit (e.g. Kg, Pounds).'),
  liquidVolumeUnitsCsv: z
    .string()
    .trim()
    .min(2, 'Specify at least one liquid volume unit (e.g. Litre, Millilitre).'),
  lengthAndSpaceUnitsCsv: z
    .string()
    .trim()
    .min(2, 'Specify at least one length/space unit (e.g. Inches, Feet).'),
  platformUrl: z.string().trim().url('Enter a valid national portal URL (including https://).'),
});

export type CountryFormValues = z.infer<typeof countryFormSchema>;

/**
 * SH-11: LGA Area Office & CAO / Apex Officer Assignment Schema
 */
export const areaOfficeAssignmentSchema = z.object({
  lgaId: z.string().min(1, 'Select an LGA / Sub-County unit.'),
  areaOfficeName: z.string().trim().min(3, 'Area Office name is required.'),
  areaOfficePhone: z.string().trim().min(7, 'Enter a valid official phone number.'),
  caoOfficerName: z
    .string()
    .trim()
    .min(3, 'State Department Cooperative Area Officer (CAO) name is required.'),
  caoOfficerEmail: z.string().trim().email('Enter a valid official CAO email address.'),
  apexOfficerName: z.string().trim().optional(),
  apexOfficerEmail: z.string().trim().optional(),
});

export type AreaOfficeAssignmentValues = z.infer<typeof areaOfficeAssignmentSchema>;

/**
 * SH-12: Bank Create / Edit Schema
 */
export const bankFormSchema = z.object({
  countryId: z.string().min(1, 'Select a country jurisdiction.'),
  code: z
    .string()
    .trim()
    .min(2, 'Bank code is required (e.g. 011, 058, EQBL).')
    .max(12, 'Bank code cannot exceed 12 characters.'),
  name: z.string().trim().min(3, 'Official bank name is required.'),
  category: z.enum([
    'COMMERCIAL',
    'MICROFINANCE',
    'COOPERATIVE_BANK',
    'DEVELOPMENT_FINANCE',
  ]),
  cbnOrSortCode: z.string().trim().min(3, 'Central Bank sort code or SWIFT BIC is required.'),
  supportsCoopayDirectCollection: z.boolean(),
});

export type BankFormValues = z.infer<typeof bankFormSchema>;
