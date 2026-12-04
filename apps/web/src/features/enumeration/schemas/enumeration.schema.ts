import { z } from 'zod';

export const enumerationQuestionnaireSchema = z.object({
  name: z
    .string()
    .min(5, 'Enter the full legal name of the cooperative society (at least 5 characters).'),
  cooperativeType: z.enum([
    'Multipurpose Cooperative',
    'Agricultural & Produce Cooperative',
    'Thrift, Credit & SACCO',
    'Dairy & Livestock Cooperative',
    'Women & Youth Enterprise Cooperative',
    'Artisans & Crafts Cooperative',
  ]),
  lgaId: z.string().min(2, 'Select a Kaduna Local Government Area.'),
  wardId: z.string().min(2, 'Select a Ward within the Local Government Area.'),
  physicalAddress: z
    .string()
    .min(8, 'Enter the physical street or landmark address in Kaduna.'),
  gpsLatitude: z.string().min(4, 'Acquire or enter GPS Latitude coordinates.'),
  gpsLongitude: z.string().min(4, 'Acquire or enter GPS Longitude coordinates.'),
  foundedYear: z.coerce
    .number()
    .min(1960, 'Founded year must be 1960 or later.')
    .max(2026, 'Founded year cannot be in the future.'),
  maleMembers: z.coerce.number().min(0, 'Cannot be negative.'),
  femaleMembers: z.coerce.number().min(0, 'Cannot be negative.'),
  youthMembers: z.coerce.number().min(0, 'Cannot be negative.'),
  shareCapitalNaira: z.coerce
    .number()
    .min(50000, 'Minimum share capital must be at least ₦50,000.'),
  totalSavingsNaira: z.coerce.number().min(0, 'Cannot be negative.'),
  activeLoanPortfolioNaira: z.coerce.number().min(0, 'Cannot be negative.'),
  annualTurnoverNaira: z.coerce.number().min(0, 'Cannot be negative.'),
  primaryBankName: z.string().min(2, 'Select the primary settlement bank.'),
  accountNumberMasked: z
    .string()
    .min(10, 'Enter a valid 10-digit NUBAN account number.')
    .max(10, 'NUBAN account number must be 10 digits.'),
  presidentName: z.string().min(3, 'Enter the President full name.'),
  presidentPhone: z.string().min(7, 'Enter the President mobile phone number.'),
  presidentNin: z.string().min(11, 'Enter an 11-digit National Identification Number.'),
  presidentTenureStart: z.string().optional(),
  presidentTenureEnd: z.string().optional(),
  secretaryName: z.string().min(3, 'Enter the General Secretary full name.'),
  secretaryPhone: z.string().min(7, 'Enter the General Secretary mobile phone number.'),
  secretaryTenureStart: z.string().optional(),
  secretaryTenureEnd: z.string().optional(),
  treasurerName: z.string().min(3, 'Enter the Treasurer full name.'),
  treasurerPhone: z.string().min(7, 'Enter the Treasurer mobile phone number.'),
  treasurerTenureStart: z.string().optional(),
  treasurerTenureEnd: z.string().optional(),
});

export type EnumerationQuestionnaireFormValues = z.infer<
  typeof enumerationQuestionnaireSchema
>;
