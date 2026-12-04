import { z } from 'zod';

export const registrationApplicationSchema = z.object({
  proposedName: z
    .string()
    .min(5, 'Enter the proposed legal name of the cooperative society.'),
  alternateName: z
    .string()
    .min(5, 'Provide a second-choice reserve name for name-availability clearance.'),
  cooperativeType: z.enum([
    'Multipurpose Cooperative',
    'Agricultural & Produce Cooperative',
    'Thrift, Credit & SACCO',
    'Dairy & Livestock Cooperative',
    'Women & Youth Enterprise Cooperative',
    'Artisans & Crafts Cooperative',
  ]),
  lgaId: z.string().min(2, 'Select the Local Government Area.'),
  wardId: z.string().min(2, 'Select the Administrative Ward.'),
  registeredAddress: z
    .string()
    .min(8, 'Enter the registered office address or meeting venue.'),
  foundingMaleMembers: z.coerce
    .number()
    .min(0, 'Cannot be negative.'),
  foundingFemaleMembers: z.coerce
    .number()
    .min(0, 'Cannot be negative.'),
  preRegistrationMeetingsHeld: z.coerce
    .number()
    .min(3, 'A minimum of 3 pre-registration promoter meetings is required.'),
  ordinaryShareParValueNaira: z.coerce
    .number()
    .min(100, 'Minimum share par value is ₦100.'),
  subscribedShareCapitalNaira: z.coerce
    .number()
    .min(100000, 'Subscribed share capital must be at least ₦100,000.'),
  primaryBankName: z.string().min(2, 'Select the cooperative settlement bank.'),
  accountNumber: z
    .string()
    .min(10, 'Enter a valid 10-digit NUBAN account number.')
    .max(10, 'NUBAN account number must be 10 digits.'),
  presidentName: z.string().min(3, 'Enter the President full name.'),
  presidentPhone: z.string().min(7, 'Enter the President mobile phone number.'),
  presidentNin: z.string().min(11, 'Enter an 11-digit National Identification Number.'),
  presidentTenureStart: z.string().optional(),
  presidentTenureEnd: z.string().optional(),
  secretaryName: z.string().min(3, 'Enter the General Secretary full name.'),
  secretaryPhone: z.string().min(7, 'Enter the General Secretary phone number.'),
  secretaryTenureStart: z.string().optional(),
  secretaryTenureEnd: z.string().optional(),
  treasurerName: z.string().min(3, 'Enter the Treasurer full name.'),
  treasurerPhone: z.string().min(7, 'Enter the Treasurer phone number.'),
  treasurerTenureStart: z.string().optional(),
  treasurerTenureEnd: z.string().optional(),
  byelawsAttached: z.boolean(),
  promoterMinutesAttached: z.boolean(),
  feasibilityPlanAttached: z.boolean(),
  treasuryBankCertificateAttached: z.boolean(),
});

export type RegistrationApplicationFormValues = z.infer<
  typeof registrationApplicationSchema
>;
