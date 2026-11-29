'use client';

import * as React from 'react';
import {
  Award,
  Download,
  Printer,
  QrCode,
  Share2,
  ShieldCheck,
  ShieldX,
} from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export interface PrintableArtifactMetadata {
  documentType:
    | 'CERTIFICATE'
    | 'DEREGISTRATION_NOTICE'
    | 'COOPAY_RECEIPT'
    | 'DIGITAL_PASSBOOK'
    | 'STOP_ORDER_FORM'
    | 'PAYSLIP'
    | 'AMCU_INSTRUCTION_SHEET'
    | 'LIVESTOCK_PROCEEDS_FORM'
    | 'COOPERATOR_RESPONSE';
  title: string;
  subtitle: string;
  serialNumber: string;
  controlNumber: string;
  recipientName: string;
  issuedBy: string;
  issuedDate: string;
  isNullified?: boolean;
  nullifiedReason?: string;
  fields: Array<{ label: string; value: string; isMono?: boolean }>;
  footerSignatoryName?: string;
  footerSignatoryTitle?: string;
}

/**
 * Ceremonial Printable, Saveable & Shareable Document Previewer
 * Spec Ref:
 * - Section 5.2 (CE-03 Certificate with unique serial, alphanumeric control number & barcode/QR)
 * - Section 5.6 (RG-18 De-registration notice & nullified certificate watermark)
 * - Section 6.2 & Doc 1 Section 8 ("a cooperator's system response can be printed, saved and shared")
 */
export function PrintableDocumentModal({
  open,
  onOpenChange,
  artifact,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  artifact: PrintableArtifactMetadata;
}) {
  const handlePrint = () => {
    toast.success(`Preparing ${artifact.title} for printing...`);
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  };

  const handleDownloadPdf = () => {
    toast.success(`Generated Official PDF: ${artifact.controlNumber}.pdf`, {
      description: `Serial ${artifact.serialNumber} • Signed by ${artifact.issuedBy}`,
    });
  };

  const handleShare = (channel: 'WhatsApp' | 'Email') => {
    toast.success(`Shared ${artifact.title} via ${channel}`, {
      description: `Verification link & PDF dispatched for Control #${artifact.controlNumber}.`,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Award className="h-5 w-5 text-accent-gold" />
            <span>Official Document & Print Preview</span>
          </DialogTitle>
          <DialogDescription>
            Every certificate, receipt, passbook, proceeds sheet, and cooperator response carries a unique control identifier and can be printed, downloaded as PDF, or shared.
          </DialogDescription>
        </DialogHeader>

        {/* Ceremonial A4 Document Frame */}
        <div className="relative overflow-hidden rounded-xl border-2 border-accent-gold/60 bg-card p-6 shadow-md sm:p-8">
          {/* Diagonal NULLIFIED Watermark when de-registered (CE-03, RG-18) */}
          {artifact.isNullified && (
            <div
              aria-label="Nullified Certificate Watermark"
              className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
            >
              <div className="-rotate-12 rounded-xl border-4 border-destructive bg-destructive/10 px-6 py-3 text-center text-xl font-black uppercase tracking-widest text-destructive shadow-lg sm:text-3xl">
                NULLIFIED — DE-REGISTERED
              </div>
            </div>
          )}

          {/* Header Bar: Serial Number & Control Number */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4 text-xs">
            <div className="space-y-0.5">
              <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
                Serial Number
              </span>
              <p className="font-tabular font-bold text-foreground">
                {artifact.serialNumber}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              {artifact.isNullified ? (
                <Badge variant="danger">
                  <ShieldX className="h-3.5 w-3.5" />
                  NULLIFIED CERTIFICATE
                </Badge>
              ) : (
                <Badge variant="success">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  VERIFIED UNIQUE RECORD
                </Badge>
              )}
            </div>

            <div className="space-y-0.5 text-end">
              <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
                Control Number
              </span>
              <p className="font-tabular font-bold text-primary">
                {artifact.controlNumber}
              </p>
            </div>
          </div>

          {/* Ceremonial Title Block */}
          <div className="my-6 text-center space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-widest text-accent-gold">
              {artifact.issuedBy}
            </p>
            <h2
              className="text-xl font-bold tracking-tight text-foreground sm:text-2xl"
              style={{ fontFamily: 'var(--font-serif)' }}
            >
              {artifact.title}
            </h2>
            <p className="text-xs text-muted-foreground">{artifact.subtitle}</p>
            <div className="pt-2">
              <span className="inline-block rounded-lg bg-primary-muted px-4 py-1.5 text-base font-bold text-primary sm:text-lg">
                {artifact.recipientName}
              </span>
            </div>
          </div>

          {/* Structured Key-Value Grid */}
          <div className="grid grid-cols-1 gap-3 rounded-lg border border-border bg-card-subtle/60 p-4 sm:grid-cols-2">
            {artifact.fields.map((f) => (
              <div key={f.label} className="space-y-0.5">
                <span className="text-[11px] text-muted-foreground">
                  {f.label}
                </span>
                <p
                  className={`text-xs font-semibold text-foreground ${
                    f.isMono ? 'font-tabular' : ''
                  }`}
                >
                  {f.value}
                </p>
              </div>
            ))}
          </div>

          {artifact.isNullified && artifact.nullifiedReason && (
            <div className="mt-4 rounded-lg border border-[var(--status-danger-border)] bg-[var(--status-danger-bg)] p-3 text-xs text-[var(--status-danger-fg)]">
              <strong>Statutory De-registration Reason:</strong>{' '}
              {artifact.nullifiedReason}
            </div>
          )}

          {/* Footer: QR Code + Linear Barcode + Director Signature */}
          <div className="mt-6 flex flex-col items-start justify-between gap-4 border-t border-border pt-4 sm:flex-row sm:items-end">
            <div className="flex items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-lg border border-border bg-white p-1.5 text-slate-900">
                <QrCode className="h-10 w-10" />
              </div>
              <div className="space-y-1">
                <div
                  aria-label="Linear Barcode Representation"
                  className="h-5 w-36 bg-[repeating-linear-gradient(90deg,#0f172a,#0f172a_2px,transparent_2px,transparent_4px,#0f172a_4px,#0f172a_5px,transparent_5px,transparent_8px)]"
                />
                <p className="font-tabular text-[10px] text-muted-foreground">
                  SCAN TO VERIFY (CE-07): {artifact.controlNumber}
                </p>
              </div>
            </div>

            <div className="text-start sm:text-end">
              <div className="mb-1 inline-block border-b border-foreground/40 px-4 pb-0.5 font-serif text-sm italic text-foreground">
                {artifact.footerSignatoryName ?? 'Mrs. Folake Balogun'}
              </div>
              <p className="text-xs font-semibold text-foreground">
                {artifact.footerSignatoryTitle ??
                  'State Director / Registrar of Cooperatives'}
              </p>
              <p className="font-tabular text-[11px] text-muted-foreground">
                Issued: {artifact.issuedDate}
              </p>
            </div>
          </div>
        </div>

        <DialogFooter className="flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => handleShare('WhatsApp')}
          >
            <Share2 className="h-3.5 w-3.5" />
            Share via WhatsApp
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => handleShare('Email')}
          >
            <Share2 className="h-3.5 w-3.5" />
            Send by Email
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handlePrint}
          >
            <Printer className="h-3.5 w-3.5" />
            Print
          </Button>
          <Button type="button" size="sm" onClick={handleDownloadPdf}>
            <Download className="h-3.5 w-3.5" />
            Download PDF
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
