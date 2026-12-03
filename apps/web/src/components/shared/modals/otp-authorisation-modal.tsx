'use client';

import * as React from 'react';
import { KeyRound, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface OtpCredentialResult extends Credential {
  code: string;
}

/**
 * Platform-Wide One-Time Code (OTP) Security Authorisation Modal
 * Follows modern SMS OTP verification best practices:
 * - Single text input with inputMode="numeric", autoComplete="one-time-code", pattern="\d{6}"
 * - Instructional hint placed above the input via aria-describedby
 * - Progressively enhanced with WebOTP API (OTPCredential) + AbortController lifecycle cleanup
 */
export function OtpAuthorisationModal({
  open,
  onOpenChange,
  title = 'Director / Registrar One-Time Code Authorisation',
  recipientDescription = 'State Director of Cooperatives (+234 803 ••• 4400)',
  actionLabel = 'Verify & Authorise',
  expectedDemoCode = '246810',
  onAuthorised,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  recipientDescription?: string;
  actionLabel?: string;
  expectedDemoCode?: string;
  onAuthorised: (code: string) => void;
}) {
  const inputId = React.useId();
  const hintId = React.useId();
  const formRef = React.useRef<HTMLFormElement>(null);
  const abortControllerRef = React.useRef<AbortController | null>(null);

  const [code, setCode] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);

  const stopWebOtpListener = React.useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  }, []);

  React.useEffect(() => {
    if (!open) {
      stopWebOtpListener();
      return;
    }

    if (typeof window === 'undefined' || !('OTPCredential' in window)) {
      return;
    }

    stopWebOtpListener();
    const ac = new AbortController();
    abortControllerRef.current = ac;

    navigator.credentials
      .get({
        otp: { transport: ['sms'] },
        signal: ac.signal,
      } as CredentialRequestOptions)
      .then((cred) => {
        const otpCred = cred as OtpCredentialResult | null;
        if (!otpCred?.code) return;
        setCode(otpCred.code.replace(/[^0-9]/g, '').slice(0, 6));
        setError(null);
        requestAnimationFrame(() => {
          formRef.current?.requestSubmit();
        });
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
      });

    return () => {
      stopWebOtpListener();
    };
  }, [open, stopWebOtpListener]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    stopWebOtpListener();

    if (!/^\d{6}$/.test(code.trim())) {
      setError('Please enter the 6-digit numeric authorisation code.');
      return;
    }
    setError(null);
    onAuthorised(code.trim());
    setCode('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-[var(--status-warning-bg)] text-[var(--status-warning-fg)]">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            A 6-digit one-time authorisation code has been dispatched via SMS to{' '}
            <strong className="text-foreground">{recipientDescription}</strong>.
          </DialogDescription>
        </DialogHeader>

        <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor={inputId} required>
              Enter 6-Digit One-Time Code
            </Label>
            {/* Instructional hint placed above the input so autofill popovers and mobile keyboards never obscure it */}
            <p id={hintId} className="text-[11px] text-muted-foreground">
              Enter the 6-digit SMS verification code sent to your registered phone.{' '}
              <button
                type="button"
                onClick={() => {
                  setCode(expectedDemoCode);
                  setError(null);
                }}
                className="font-mono font-semibold text-primary underline"
              >
                Auto-fill code ({expectedDemoCode})
              </button>
            </p>
            <div className="relative">
              <KeyRound className="absolute start-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                id={inputId}
                name="otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="\d{6}"
                maxLength={6}
                required
                placeholder={expectedDemoCode}
                value={code}
                aria-describedby={hintId}
                onChange={(e) => {
                  setCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 6));
                  setError(null);
                }}
                className="min-h-12 ps-9 font-mono text-base tracking-[0.35em]"
                aria-invalid={Boolean(error)}
              />
            </div>
            {error && (
              <p role="alert" className="text-xs font-medium text-destructive">
                {error}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                stopWebOtpListener();
                onOpenChange(false);
              }}
            >
              Cancel
            </Button>
            <Button type="submit">{actionLabel}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
