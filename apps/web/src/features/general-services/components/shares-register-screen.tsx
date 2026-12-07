'use client';

/**
 * Screen IDs: GS-01 & GS-04
 * Coopatrix Phase 6 — Share Subscriptions, Transfers & Printable Share Certificates.
 */

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRightLeft,
  Award,
  CheckCircle2,
  Coins,
  Plus,
} from 'lucide-react';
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
  PageHeader,
  type PrintableArtifactMetadata,
  PrintableDocumentModal,
  RequirePermission,
  StatusBadge,
  TablePagination,
  usePagination,
} from '@/components/shared';
import { formatCurrency, formatDisplayDate } from '@/lib/utils/formatters';
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';
import { toast } from 'sonner';

interface ShareLedgerAdjustment {
  memberId: string;
  extraShares: number;
}

export function SharesRegisterScreen() {
  const { activeCountry, activeCooperativeName } = useContextScopeStore();
  const { members, coopatrixSetup } = useKadunaDemoStore();
  const sharesPagination = usePagination(members, 20);
  const shareParValueNaira = coopatrixSetup.ordinaryShareParValueNaira;
  const minSharesRequired = coopatrixSetup.minimumOrdinaryShares;

  const [selectedMemberId, setSelectedMemberId] = React.useState(
    members[0]?.id ?? '',
  );
  const [additionalUnits, setAdditionalUnits] = React.useState('25');
  const [adjustments, setAdjustments] = React.useState<
    Record<string, ShareLedgerAdjustment>
  >({});
  const [certificateDoc, setCertificateDoc] =
    React.useState<PrintableArtifactMetadata | null>(null);

  const handleSubscribeShares = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Math.max(1, Number(additionalUnits) || 0);
    if (!selectedMemberId) return;

    setAdjustments((prev) => ({
      ...prev,
      [selectedMemberId]: {
        memberId: selectedMemberId,
        extraShares: (prev[selectedMemberId]?.extraShares ?? 0) + qty,
      },
    }));
    const member = members.find((m) => m.id === selectedMemberId);
    toast.success(
      `Allotted ${qty} additional ordinary shares to ${member?.fullName ?? 'member'}.`,
    );
  };

  const openShareCertificate = (
    memberName: string,
    membershipNumber: string,
    units: number,
    valueNaira: number,
  ) => {
    setCertificateDoc({
      title: 'Cooperative Ordinary Share Certificate',
      subtitle: 'Official Paid-Up Shareholding Attestation',
      documentType: 'CERTIFICATE',
      serialNumber: `SHR-${membershipNumber}`,
      controlNumber: `CTRL-${membershipNumber}`,
      issuedDate: formatDisplayDate(new Date().toISOString()),
      issuedBy: activeCooperativeName,
      recipientName: memberName,
      fields: [
        { label: 'Shareholder Name', value: memberName },
        { label: 'Membership Number', value: membershipNumber, isMono: true },
        {
          label: 'Par Value per Share',
          value: formatCurrency(shareParValueNaira, activeCountry.currencySymbol),
          isMono: true,
        },
        {
          label: 'Total Paid-Up Shares',
          value: `${units.toLocaleString()} Units`,
          isMono: true,
        },
        {
          label: 'Total Share Capital',
          value: formatCurrency(valueNaira, activeCountry.currencySymbol),
          isMono: true,
        },
      ],
    });
  };

  return (
    <RequirePermission
      anyPermissions={['general_services.manage', 'finance.manage']}
    >
      <div className="space-y-6" data-screen-id="GS-01">
        <PageHeader
          screenId="GS-01"
          title="Share Subscriptions, Transfers & Share Certificates"
          description="Manage member ordinary shareholdings against society par value rules, allot new share purchases, and issue printable Share Certificates."
          statusLabel={`Par Value: ${formatCurrency(shareParValueNaira, activeCountry.currencySymbol)} · Min ${minSharesRequired} Shares`}
          statusTone="success"
          actions={
            <Button asChild variant="outline" size="sm">
              <Link href="/coopatrix/general-services">
                <ArrowLeft className="me-1.5 h-4 w-4" />
                Back to Dividends &amp; Surplus
              </Link>
            </Button>
          }
        />

        <form
          onSubmit={handleSubscribeShares}
          className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4"
        >
          <div className="flex items-center gap-2">
            <Plus className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-bold text-foreground">
              Allot Additional Ordinary Share Subscription
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <Label className="text-xs font-semibold">Member</Label>
              <Select
                value={selectedMemberId}
                onValueChange={setSelectedMemberId}
              >
                <SelectTrigger aria-label="Select member for share purchase" className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {members.map((m) => (
                    <SelectItem key={m.id} value={m.id}>
                      {m.fullName} ({m.memberNumber})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="share-units" className="text-xs font-semibold">
                Additional Share Units
              </Label>
              <Input
                id="share-units"
                type="number"
                min={1}
                value={additionalUnits}
                onChange={(e) => setAdditionalUnits(e.target.value)}
                className="mt-1 h-9 font-mono text-xs"
              />
            </div>
            <div className="flex items-end">
              <Button type="submit" size="sm" className="w-full">
                <Coins className="me-1.5 h-4 w-4" />
                Allot Shares (
                {formatCurrency(
                  (Number(additionalUnits) || 0) * shareParValueNaira,
                  activeCountry.currencySymbol,
                )}
                )
              </Button>
            </div>
          </div>
        </form>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
          <h2 className="text-sm font-bold text-foreground">
            Member Shareholding Register &amp; Certificates
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th className="py-2.5 pe-4 text-start font-semibold">
                    Membership No.
                  </th>
                  <th className="py-2.5 pe-4 text-start font-semibold">
                    Member Name
                  </th>
                  <th className="py-2.5 pe-4 text-start font-semibold">
                    Paid-Up Units
                  </th>
                  <th className="py-2.5 pe-4 text-start font-semibold">
                    Share Capital
                  </th>
                  <th className="py-2.5 pe-4 text-start font-semibold">
                    Threshold Status
                  </th>
                  <th className="py-2.5 text-end font-semibold">
                    Certificate
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {sharesPagination.paginatedItems.map((m) => {
                  const baseUnits = Math.floor(
                    m.shareCapitalNaira / Math.max(1, shareParValueNaira),
                  );
                  const extra = adjustments[m.id]?.extraShares ?? 0;
                  const totalUnits = baseUnits + extra;
                  const totalValue = totalUnits * shareParValueNaira;
                  const meetsMin = totalUnits >= minSharesRequired;

                  return (
                    <tr key={m.id}>
                      <td className="py-3 pe-4 font-mono text-[11px] font-semibold text-primary">
                        {m.memberNumber}
                      </td>
                      <td className="py-3 pe-4 font-medium text-foreground">
                        {m.fullName}
                      </td>
                      <td className="py-3 pe-4 font-mono tabular-nums">
                        {totalUnits.toLocaleString()}
                      </td>
                      <td className="py-3 pe-4 font-mono tabular-nums font-semibold">
                        {formatCurrency(totalValue, activeCountry.currencySymbol)}
                      </td>
                      <td className="py-3 pe-4">
                        <StatusBadge
                          label={meetsMin ? 'Compliant' : 'Below Minimum'}
                          tone={meetsMin ? 'success' : 'warning'}
                        />
                      </td>
                      <td className="py-3 text-end">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            openShareCertificate(
                              m.fullName,
                              m.memberNumber,
                              totalUnits,
                              totalValue,
                            )
                          }
                        >
                          <Award className="me-1.5 h-3.5 w-3.5" />
                          Share Certificate
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <TablePagination
            page={sharesPagination.page}
            totalPages={sharesPagination.totalPages}
            totalItems={sharesPagination.totalItems}
            startIndex={sharesPagination.startIndex}
            endIndex={sharesPagination.endIndex}
            onPageChange={sharesPagination.setPage}
            itemLabel="members"
          />
        </div>

        {certificateDoc && (
          <PrintableDocumentModal
            open={Boolean(certificateDoc)}
            onOpenChange={(open) => {
              if (!open) setCertificateDoc(null);
            }}
            artifact={certificateDoc}
          />
        )}
      </div>
    </RequirePermission>
  );
}
