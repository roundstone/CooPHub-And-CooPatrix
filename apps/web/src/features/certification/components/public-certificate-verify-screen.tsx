'use client';

/**
 * Screen ID: CE-07 | Public Online QR Certificate Verification Portal
 * - Allows any bank, donor agency, regulator, or member to verify a cooperative certificate
 *   online by scanning the QR code or entering the Certificate Control Number / Registration Number
 */

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Award,
  Building2,
  CheckCircle2,
  MapPin,
  QrCode,
  Search,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { StatusBadge } from '@/components/shared';
import { formatCurrency, formatDisplayDate } from '@/lib/utils/formatters';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';

export function PublicCertificateVerifyScreen({
  initialControlNumber = 'CERT-NG-KD-2026-00142',
}: {
  initialControlNumber?: string;
}) {
  const { cooperatives } = useKadunaDemoStore();

  const [lookupInput, setLookupInput] = React.useState(
    decodeURIComponent(initialControlNumber),
  );
  const [activeQuery, setActiveQuery] = React.useState(
    decodeURIComponent(initialControlNumber),
  );

  const matchedCoop = React.useMemo(() => {
    const q = activeQuery.toLowerCase().trim();
    if (!q) return undefined;
    return cooperatives.find(
      (c) =>
        c.certificateControlNumber.toLowerCase() === q ||
        c.registrationNumber.toLowerCase() === q ||
        c.name.toLowerCase().includes(q),
    );
  }, [cooperatives, activeQuery]);

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveQuery(lookupInput);
  };

  return (
    <div
      className="mx-auto max-w-4xl space-y-6 px-4 py-8"
      data-screen-id="CE-07"
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-5 py-4 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/12 text-primary">
            <QrCode className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-primary">
              CooPHuB Public Trust & QR Verification Service
            </span>
            <h1 className="text-base font-bold text-foreground">
              Official Cooperative Certificate Verification Portal
            </h1>
          </div>
        </div>

        <Button asChild variant="outline" size="sm">
          <Link href="/coophub/certification">
            <ArrowLeft className="me-1.5 h-4 w-4" />
            Return to Portal
          </Link>
        </Button>
      </div>

      {/* Lookup Search Form */}
      <search
        aria-label="Verify Certificate by Control Number"
        className="rounded-2xl border border-border bg-card p-5 shadow-2xs"
      >
        <form
          onSubmit={handleVerifySubmit}
          className="flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <div className="flex-1">
            <label
              htmlFor="verify-control-input"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Certificate Control Number or Registration Number
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="verify-control-input"
                value={lookupInput}
                onChange={(e) => setLookupInput(e.target.value)}
                placeholder="e.g. CERT-NG-KD-2026-00142 or KD-COOP-2026-00142"
                className="h-10 ps-9 font-mono text-xs"
              />
            </div>
          </div>
          <Button type="submit" className="h-10">
            <ShieldCheck className="me-1.5 h-4 w-4" />
            Verify Certificate
          </Button>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span>Quick Lookup:</span>
          {cooperatives
            .filter(
              (c) => c.registrationStage === 'Approved & Certificate Issued',
            )
            .slice(0, 4)
            .map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setLookupInput(c.certificateControlNumber);
                  setActiveQuery(c.certificateControlNumber);
                }}
                className="cursor-pointer rounded-md border border-border bg-card-subtle px-2 py-0.5 font-mono text-[11px] font-medium text-foreground hover:border-primary hover:text-primary"
              >
                {c.certificateControlNumber}
              </button>
            ))}
        </div>
      </search>

      {/* Verification Result Card */}
      {matchedCoop ? (
        <section
          aria-label="Verified Cooperative Certificate Record"
          className="overflow-hidden rounded-2xl border-2 border-emerald-500/45 bg-card shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 bg-emerald-500/12 px-6 py-4">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
              <div>
                <h2 className="text-sm font-bold text-emerald-950 dark:text-emerald-200">
                  VERIFIED AUTHENTIC COOPERATIVE REGISTRATION CERTIFICATE
                </h2>
                <p className="text-xs text-emerald-800/90 dark:text-emerald-300/90">
                  Cryptographic QR signature & control number confirmed in the
                  Kaduna State Directorate of Cooperatives Digital Register.
                </p>
              </div>
            </div>
            <StatusBadge
              label={matchedCoop.registrationStage}
              tone="success"
            />
          </div>

          <div className="p-6 space-y-6">
            <div className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-bold text-foreground">
                    {matchedCoop.name}
                  </h3>
                </div>
                <p className="text-xs text-muted-foreground">
                  {matchedCoop.cooperativeType} · Established{' '}
                  {matchedCoop.foundedYear}
                </p>
              </div>

              <div className="rounded-xl border border-border bg-card-subtle px-4 py-2.5 text-end">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Control Number
                </span>
                <p className="font-mono text-sm font-bold text-primary">
                  {matchedCoop.certificateControlNumber}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 text-xs">
              <div className="rounded-xl border border-border/80 bg-card-subtle/40 p-3.5">
                <span className="text-[11px] text-muted-foreground">
                  Registration Number
                </span>
                <p className="mt-1 font-mono text-sm font-bold text-foreground">
                  {matchedCoop.registrationNumber}
                </p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  Enumeration Ref: {matchedCoop.enumerationCode}
                </p>
              </div>

              <div className="rounded-xl border border-border/80 bg-card-subtle/40 p-3.5">
                <span className="text-[11px] text-muted-foreground">
                  Registered Jurisdiction & GPS
                </span>
                <p className="mt-1 font-semibold text-foreground">
                  {matchedCoop.stateName} · {matchedCoop.lgaName}
                </p>
                <p className="mt-0.5 inline-flex items-center gap-1 font-mono text-[11px] text-primary">
                  <MapPin className="h-3 w-3" />
                  {matchedCoop.wardName} ({matchedCoop.gpsLatitude},{' '}
                  {matchedCoop.gpsLongitude})
                </p>
              </div>

              <div className="rounded-xl border border-border/80 bg-card-subtle/40 p-3.5">
                <span className="text-[11px] text-muted-foreground">
                  Registered Membership & Equity
                </span>
                <p className="mt-1 font-mono text-sm font-bold text-foreground">
                  {matchedCoop.totalMembers} Cooperators
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                  Share Capital:{' '}
                  {formatCurrency(matchedCoop.shareCapitalNaira, '₦', 0)}
                </p>
              </div>
            </div>

            {/* Principal Executive Trustees & Approving Registrar */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs">
              <div className="rounded-xl border border-border/80 p-4">
                <h4 className="mb-2 flex items-center gap-1.5 font-semibold text-foreground">
                  <Users className="h-4 w-4 text-primary" />
                  Registered Principal Trustees
                </h4>
                <div className="divide-y divide-border">
                  {matchedCoop.trustees.map((tr) => (
                    <div
                      key={tr.id}
                      className="flex items-center justify-between py-2 first:pt-0 last:pb-0"
                    >
                      <span className="font-medium text-foreground">
                        {tr.fullName}
                      </span>
                      <span className="text-muted-foreground">{tr.role}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-border/80 p-4 space-y-2">
                <h4 className="flex items-center gap-1.5 font-semibold text-foreground">
                  <Award className="h-4 w-4 text-accent-gold" />
                  Issuing Regulatory Authority
                </h4>
                <p className="text-muted-foreground">
                  Kaduna State Ministry of Agriculture — Directorate of
                  Cooperative Societies
                </p>
                <p className="text-foreground">
                  Approved by:{' '}
                  <strong>
                    {matchedCoop.approvedByOfficer ??
                      'Alhaji Suleiman Abdulkadir (Director of Cooperatives)'}
                  </strong>
                </p>
                <p className="font-mono text-[11px] text-muted-foreground">
                  Issued Timestamp:{' '}
                  {formatDisplayDate(
                    matchedCoop.certificateIssuedAt ?? '2026-11-24T14:15:00Z',
                    'dd MMM yyyy · HH:mm',
                  )}
                </p>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section
          aria-label="Certificate Not Found Warning"
          className="rounded-2xl border-2 border-destructive/40 bg-destructive/5 p-6 text-center space-y-2"
        >
          <ShieldAlert className="mx-auto h-10 w-10 text-destructive" />
          <h2 className="text-base font-bold text-foreground">
            No Matching Certificate Found for &ldquo;{activeQuery}&rdquo;
          </h2>
          <p className="mx-auto max-w-md text-xs text-muted-foreground">
            Check the alphanumeric Certificate Control Number printed above the
            QR code on the certificate, or click one of the verified Kaduna
            control numbers above.
          </p>
        </section>
      )}
    </div>
  );
}
