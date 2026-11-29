'use client';

/**
 * Screen ID: SH-02 | Password reset | Spec Document 1, Section 7
 * Archetype A: Editorial Split-Canvas Account Recovery (`06_WORLD_CLASS_UI_UX_STYLE_GUIDE.md`)
 */

import * as React from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  Send,
} from 'lucide-react';
import { toast } from 'sonner';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  passwordResetConfirmSchema,
  passwordResetRequestSchema,
  type PasswordResetConfirmValues,
  type PasswordResetRequestValues,
} from '../schemas/auth.schema';
import {
  usePasswordResetConfirmMutation,
  usePasswordResetRequestMutation,
} from '../hooks/use-shared-shell';

type ResetStepState = 'DEFAULT_REQUEST' | 'REQUEST_SENT' | 'SUCCESS';

export function PasswordResetScreen() {
  const [step, setStep] = React.useState<ResetStepState>('DEFAULT_REQUEST');
  const [maskedTarget, setMaskedTarget] = React.useState<string>('');
  const [showNewPassword, setShowNewPassword] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const requestMutation = usePasswordResetRequestMutation();
  const confirmMutation = usePasswordResetConfirmMutation();

  const requestForm = useForm<PasswordResetRequestValues>({
    resolver: zodResolver(passwordResetRequestSchema),
    defaultValues: {
      identifier: '',
      deliveryChannel: 'EMAIL',
    },
  });

  const confirmForm = useForm<PasswordResetConfirmValues>({
    resolver: zodResolver(passwordResetConfirmSchema),
    defaultValues: {
      verificationCode: '842910',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const handleRequestSubmit = async (values: PasswordResetRequestValues) => {
    setErrorMsg(null);
    try {
      const res = await requestMutation.mutateAsync(values);
      setMaskedTarget(res.maskedDestination);
      setStep('REQUEST_SENT');
      toast.success('Password recovery code dispatched', {
        description: `Sent to ${res.maskedDestination} (valid for ${res.expiresMinutes} minutes).`,
      });
    } catch (err: unknown) {
      setErrorMsg(
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message: string }).message)
          : 'Could not send reset request.',
      );
    }
  };

  const handleConfirmSubmit = async (values: PasswordResetConfirmValues) => {
    setErrorMsg(null);
    try {
      await confirmMutation.mutateAsync(values);
      setStep('SUCCESS');
      toast.success('Your password has been updated.');
    } catch (err: unknown) {
      setErrorMsg(
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message: string }).message)
          : 'Invalid recovery code or password policy error.',
      );
    }
  };

  return (
    <div
      data-screen-id="SH-02"
      className="min-h-dvh bg-background flex flex-col justify-between px-6 py-8 sm:px-12"
    >
      {/* Minimal Header */}
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-xs">
            AC
          </div>
          <span className="text-sm font-bold tracking-tight">
            Africoopers Identity Recovery
          </span>
        </div>
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Sign In (SH-01)</span>
        </Link>
      </header>

      {/* Focused Editorial Recovery Surface */}
      <main className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-10 space-y-6">
        <div className="space-y-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-primary">
            {step === 'DEFAULT_REQUEST' && 'Step 1 of 2 · Account Verification'}
            {step === 'REQUEST_SENT' && 'Step 2 of 2 · Security Credential Reset'}
            {step === 'SUCCESS' && 'Recovery Complete'}
          </span>
          <h1 className="text-2xl font-bold tracking-[-0.025em] text-foreground sm:text-3xl">
            {step === 'DEFAULT_REQUEST' && 'Reset your password'}
            {step === 'REQUEST_SENT' && 'Verify code & set new password'}
            {step === 'SUCCESS' && 'Password reset complete'}
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {step === 'DEFAULT_REQUEST' &&
              'Enter your registered email, phone number, or Cooperative/Member ID to receive a one-time recovery code.'}
            {step === 'REQUEST_SENT' &&
              `Enter the 6-digit recovery code sent to ${maskedTarget} and choose a strong password.`}
            {step === 'SUCCESS' &&
              'Your credential has been updated across CooPHuB and Coopatrix.'}
          </p>
        </div>

        {errorMsg && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Recovery Error</AlertTitle>
            <AlertDescription>{errorMsg}</AlertDescription>
          </Alert>
        )}

        <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs">
          {step === 'DEFAULT_REQUEST' && (
            <form
              onSubmit={requestForm.handleSubmit(handleRequestSubmit)}
              className="space-y-4"
              noValidate
            >
              <div className="space-y-1.5">
                <Label htmlFor="reset-identifier" required>
                  Account Email, Phone Number, or User ID
                </Label>
                <Input
                  id="reset-identifier"
                  type="text"
                  autoComplete="username"
                  spellCheck={false}
                  autoCapitalize="none"
                  autoCorrect="off"
                  required
                  placeholder="director.lagos@coophub.gov.ng"
                  aria-invalid={Boolean(
                    requestForm.formState.errors.identifier,
                  )}
                  {...requestForm.register('identifier')}
                />
                {requestForm.formState.errors.identifier && (
                  <p
                    role="alert"
                    className="text-xs font-medium text-destructive"
                  >
                    {requestForm.formState.errors.identifier.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="delivery-channel">Recovery Channel</Label>
                <Select
                  value={requestForm.watch('deliveryChannel')}
                  onValueChange={(v) =>
                    requestForm.setValue(
                      'deliveryChannel',
                      v as 'EMAIL' | 'SMS_OTP',
                    )
                  }
                >
                  <SelectTrigger id="delivery-channel" className="h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="EMAIL">
                      Email Recovery Code & Link
                    </SelectItem>
                    <SelectItem value="SMS_OTP">
                      SMS One-Time Recovery Code
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={requestMutation.isPending}
              >
                <Send className="h-4 w-4" />
                <span>
                  {requestMutation.isPending
                    ? 'Sending recovery code...'
                    : 'Request Password Reset'}
                </span>
              </Button>
            </form>
          )}

          {step === 'REQUEST_SENT' && (
            <form
              onSubmit={confirmForm.handleSubmit(handleConfirmSubmit)}
              className="space-y-4"
              noValidate
            >
              <Alert variant="info">
                <Mail className="h-4 w-4" />
                <AlertTitle>Recovery Code Dispatched</AlertTitle>
                <AlertDescription>
                  Sent to <strong>{maskedTarget}</strong>.
                </AlertDescription>
              </Alert>

              <div className="space-y-1.5">
                <Label htmlFor="recovery-code" required>
                  6-Digit Recovery Code
                </Label>
                <Input
                  id="recovery-code"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  className="font-tabular tracking-widest"
                  aria-invalid={Boolean(
                    confirmForm.formState.errors.verificationCode,
                  )}
                  {...confirmForm.register('verificationCode')}
                />
                {confirmForm.formState.errors.verificationCode && (
                  <p
                    role="alert"
                    className="text-xs font-medium text-destructive"
                  >
                    {confirmForm.formState.errors.verificationCode.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="new-password" required>
                  New Password
                </Label>
                <div className="relative">
                  <Input
                    id="new-password"
                    type={showNewPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    placeholder="Minimum 8 chars, 1 uppercase, 1 number"
                    className="pe-10"
                    aria-invalid={Boolean(
                      confirmForm.formState.errors.newPassword,
                    )}
                    {...confirmForm.register('newPassword')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((p) => !p)}
                    aria-label={
                      showNewPassword ? 'Hide password' : 'Show password'
                    }
                    className="absolute end-3 top-2.5 rounded-md p-0.5 text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    {showNewPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {confirmForm.formState.errors.newPassword && (
                  <p
                    role="alert"
                    className="text-xs font-medium text-destructive"
                  >
                    {confirmForm.formState.errors.newPassword.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="confirm-password" required>
                  Confirm New Password
                </Label>
                <Input
                  id="confirm-password"
                  type={showNewPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  aria-invalid={Boolean(
                    confirmForm.formState.errors.confirmPassword,
                  )}
                  {...confirmForm.register('confirmPassword')}
                />
                {confirmForm.formState.errors.confirmPassword && (
                  <p
                    role="alert"
                    className="text-xs font-medium text-destructive"
                  >
                    {confirmForm.formState.errors.confirmPassword.message}
                  </p>
                )}
              </div>

              <div className="flex gap-2 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep('DEFAULT_REQUEST')}
                >
                  Back
                </Button>
                <Button
                  type="submit"
                  className="flex-1"
                  disabled={confirmMutation.isPending}
                >
                  <KeyRound className="h-4 w-4" />
                  <span>
                    {confirmMutation.isPending
                      ? 'Saving...'
                      : 'Set New Password'}
                  </span>
                </Button>
              </div>
            </form>
          )}

          {step === 'SUCCESS' && (
            <div className="space-y-4 text-center py-3">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--status-success-bg)] text-[var(--status-success-fg)]">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <p className="text-sm text-muted-foreground">
                Your new password is active. You may now sign in to your workspace.
              </p>
              <Button asChild size="lg" className="w-full">
                <Link href="/login">Return to Sign In (SH-01)</Link>
              </Button>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-muted-foreground">
          Administrators can also assist users with password resets from Users Management (SH-06).
        </p>
      </main>

      <footer className="mx-auto w-full max-w-5xl border-t border-border/60 pt-4 text-center text-xs text-muted-foreground">
        Africoopers · CooPHuB & Coopatrix Security Infrastructure
      </footer>
    </div>
  );
}
