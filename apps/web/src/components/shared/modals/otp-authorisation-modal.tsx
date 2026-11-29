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

/**
 * One-Time Code (OTP) Security Authorisation Prompt
 * Spec Ref: Section 5.6 (RG-16 De-registration Director/Registrar phone OTP) & Doc 1 Section 8
 */
export function OtpAuthorisationModal({
  open,
  onOpenChange,
  title = 'Director / Registrar One-Time Code Authorisation',
  recipientDescription = 'State Director of Cooperatives (+234 802 ••• 0101)',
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
  const [code, setCode] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.trim().length < 6) {
      setError('Please enter the 6-digit authorisation code.');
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

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="otp-code-input" required>
              Enter 6-Digit One-Time Code
            </Label>
            <div className="relative">
              <KeyRound className="absolute start-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                id="otp-code-input"
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder={expectedDemoCode}
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.replace(/[^0-9]/g, ''));
                  setError(null);
                }}
                className="ps-9 font-tabular text-base tracking-widest"
                aria-invalid={Boolean(error)}
              />
            </div>
            <p className="text-[11px] text-muted-foreground">
              Demo verification code:{' '}
              <button
                type="button"
                onClick={() => setCode(expectedDemoCode)}
                className="font-tabular font-semibold text-primary underline"
              >
                {expectedDemoCode} (click to auto-fill)
              </button>
            </p>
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
              onClick={() => onOpenChange(false)}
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
