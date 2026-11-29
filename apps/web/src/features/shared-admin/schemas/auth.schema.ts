import { z } from 'zod';

/**
 * Zod Validation Schemas for SH-01 (Sign In) and SH-02 (Password Reset)
 * Spec Ref: Document 1, Section 7 (SH-01, SH-02) & Section 8 (Form error flags)
 */

export const signInSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(3, 'Enter a valid email address, phone number, or Cooperative/Member ID'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters'),
  rememberDevice: z.boolean(),
});

export type SignInFormValues = z.infer<typeof signInSchema>;

export const passwordResetRequestSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(3, 'Enter the email address, phone number, or user ID linked to your account'),
  deliveryChannel: z.enum(['EMAIL', 'SMS_OTP']),
});

export type PasswordResetRequestValues = z.infer<typeof passwordResetRequestSchema>;

export const passwordResetConfirmSchema = z
  .object({
    verificationCode: z
      .string()
      .trim()
      .length(6, 'Enter the 6-digit recovery code sent to your account'),
    newPassword: z
      .string()
      .min(8, 'New password must be at least 8 characters')
      .regex(/[A-Z]/, 'Include at least one uppercase letter')
      .regex(/[0-9]/, 'Include at least one number'),
    confirmPassword: z.string().min(8, 'Please confirm your new password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type PasswordResetConfirmValues = z.infer<typeof passwordResetConfirmSchema>;
