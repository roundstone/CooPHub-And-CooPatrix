'use client';

/**
 * Screen ID: GS-02 & GS-03 | Year-End Surplus Appropriation & Member Dividend Distribution Engine
 * - Set AGM-approved Dividend Rate (%) and calculate each member's Share Dividend + 5% Savings Patronage Rebate
 * - Allow per-member payout preference selection: Credit to Savings Account, Cash / Bank Payout, or Convert to Additional Shares
 * - Execute one-click Dividend Disbursement that updates member balances in real time and produces a printable Dividend Warrant
 * - RBAC enforced via RequirePermission (general_services.manage, finance.manage)
 */

import * as React from 'react';
import Link from 'next/link';
import {
  Calculator,
  CheckCircle2,
  Coins,
  Percent,
  Printer,
  Send,
  Vote,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  OtpAuthorisationModal,
  PageHeader,
  type PrintableArtifactMetadata,
  PrintableDocumentModal,
  RequirePermission,
  StatusBadge,
} from '@/components/shared';
import { formatCurrency, formatDisplayDate } from '@/lib/utils/formatters';
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import {
  type KadunaDividendAllocation,
  useKadunaDemoStore,
} from '@/stores/use-kaduna-demo-store';
import { toast } from 'sonner';

export function DividendsEngineScreen() {
  const { activeCountry, activeCooperativeName } = useContextScopeStore();
  const {
    cooperatives,
    goldenCooperativeId,
    dividendRatePercent,
    dividendAllocations,
    runYearEndDividend,
    updateMemberDividendOption,
    disburseDividends,
  } = useKadunaDemoStore();

  const activeCoop = React.useMemo(
    () =>
      cooperatives.find((c) => c.id === goldenCooperativeId) || cooperatives[0],
    [cooperatives, goldenCooperativeId],
  );

  const [rateInput, setRateInput] = React.useState<number>(dividendRatePercent);
  const [printModalOpen, setPrintModalOpen] = React.useState(false);
  const [dividendOtpOpen, setDividendOtpOpen] = React.useState(false);

  const netAuditedSurplusNaira = 14850000;
  const statutoryReserve25 = Math.round(netAuditedSurplusNaira * 0.25);
  const educationReserve5 = Math.round(netAuditedSurplusNaira * 0.05);
  const distributableSurplus =
    netAuditedSurplusNaira - statutoryReserve25 - educationReserve5;

  const totalShareDividends = dividendAllocations.reduce(
    (sum, item) => sum + item.grossDividendNaira,
    0,
  );
  const totalPatronageRebate = dividendAllocations.reduce(
    (sum, item) => sum + item.patronageRebateNaira,
    0,
  );
  const totalMemberPayout = dividendAllocations.reduce(
    (sum, item) => sum + item.totalPayoutNaira,
    0,
  );

  const allDisbursed =
    dividendAllocations.length > 0 &&
    dividendAllocations.every((a) => a.postedStatus === 'Disbursed & Posted');

  const handleRecalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const safeRate = Math.max(1, Math.min(40, Number(rateInput || 15)));
    runYearEndDividend(safeRate);
    toast.success(
      `Recalculated Year-End Dividends at ${safeRate}% AGM-approved share dividend rate + 5% savings patronage rebate.`,
    );
  };

  const handleDisburseAll = () => {
    disburseDividends();
    toast.success(
      `Disbursed ${formatCurrency(totalMemberPayout, activeCountry.currencySymbol, 0)} across ${dividendAllocations.length} members! Savings balances and share capital updated automatically.`,
    );
  };

  const dividendScheduleArtifact: PrintableArtifactMetadata = React.useMemo(
    () => ({
      documentType: 'COOPERATOR_RESPONSE',
      title: 'YEAR-END DIVIDEND & PATRONAGE REBATE DISTRIBUTION SCHEDULE',
      subtitle:
        'FY 2025/2026 AGM-Approved Surplus Appropriation & Member Payout Warrant Summary',
      serialNumber: `DIV-FY2526-${dividendRatePercent}PCT`,
      controlNumber: `DIV-KD-2026-00142`,
      recipientName: activeCoop?.name ?? activeCooperativeName,
      issuedBy: 'Coopatrix Year-End Surplus & Dividend Appropriation Engine',
      issuedDate: formatDisplayDate(new Date().toISOString(), 'dd MMMM yyyy'),
      fields: [
        {
          label: 'Net Audited Surplus (FY 2025/2026)',
          value: formatCurrency(
            netAuditedSurplusNaira,
            activeCountry.currencySymbol,
            2,
          ),
          isMono: true,
        },
        {
          label: '25% Statutory Reserve + 5% Education Fund',
          value: formatCurrency(
            statutoryReserve25 + educationReserve5,
            activeCountry.currencySymbol,
            2,
          ),
          isMono: true,
        },
        {
          label: 'AGM-Approved Share Dividend Rate',
          value: `${dividendRatePercent}% on Paid-Up Ordinary Shares`,
          isMono: true,
        },
        {
          label: 'Total Share Dividends Allocated',
          value: formatCurrency(
            totalShareDividends,
            activeCountry.currencySymbol,
            2,
          ),
          isMono: true,
        },
        {
          label: 'Total Savings Patronage Rebates (5%)',
          value: formatCurrency(
            totalPatronageRebate,
            activeCountry.currencySymbol,
            2,
          ),
          isMono: true,
        },
        {
          label: 'Grand Total Member Distribution',
          value: formatCurrency(
            totalMemberPayout,
            activeCountry.currencySymbol,
            2,
          ),
          isMono: true,
        },
      ],
      footerSignatoryName: 'Alhaji Kabiru Bello & Mr. Yohanna Auta',
      footerSignatoryTitle: 'President & Treasurer — Cooperative Management Committee',
    }),
    [
      dividendRatePercent,
      activeCoop?.name,
      activeCooperativeName,
      netAuditedSurplusNaira,
      statutoryReserve25,
      educationReserve5,
      totalShareDividends,
      totalPatronageRebate,
      totalMemberPayout,
      activeCountry.currencySymbol,
    ],
  );

  return (
    <RequirePermission
      anyPermissions={['general_services.manage', 'finance.manage']}
    >
      <div className="space-y-6" data-screen-id="GS-02">
        <PageHeader
          screenId="GS-02"
          title="Year-End Surplus Appropriation & Dividend Distribution Run"
          description="Apply the AGM-approved dividend rate after setting aside the mandatory 25% Statutory Reserve, configure each member's payout preference, and post disbursements directly to savings or share accounts."
          statusLabel={allDisbursed ? 'Disbursed & Posted' : `${dividendRatePercent}% Rate Calculated`}
          statusTone={allDisbursed ? 'success' : 'info'}
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setPrintModalOpen(true)}
              >
                <Printer className="me-1.5 h-4 w-4" />
                Print Dividend Schedule
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href="/coopatrix/general-services/shares">
                  Share Register &amp; Certificates
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href="/coopatrix/general-services/extended">
                  Hire Purchase &amp; Insurance
                </Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/coopatrix/general-services/agm">
                  <Vote className="me-1.5 h-4 w-4" />
                  AGM Notice & Live E-Voting →
                </Link>
              </Button>
            </div>
          }
        />

        {/* 4-Column Surplus Appropriation Hairline KPI Strip */}
        <section
          aria-label="Year-End Surplus Appropriation Summary"
          className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xs"
        >
          <div className="grid grid-cols-1 divide-y divide-border sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
            <div className="p-5">
              <span className="text-xs font-medium text-muted-foreground">
                FY 2025/2026 Net Audited Surplus
              </span>
              <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-foreground">
                {formatCurrency(
                  netAuditedSurplusNaira,
                  activeCountry.currencySymbol,
                  0,
                )}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Audited by Danladi, Bako & Co.
              </p>
            </div>

            <div className="p-5">
              <span className="text-xs font-medium text-muted-foreground">
                Mandatory Statutory Reserves (30%)
              </span>
              <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-foreground">
                {formatCurrency(
                  statutoryReserve25 + educationReserve5,
                  activeCountry.currencySymbol,
                  0,
                )}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                25% Statutory Reserve + 5% Education Fund
              </p>
            </div>

            <div className="p-5">
              <span className="text-xs font-medium text-muted-foreground">
                Available Distributable Pool
              </span>
              <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-foreground">
                {formatCurrency(
                  distributableSurplus,
                  activeCountry.currencySymbol,
                  0,
                )}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Approved for dividend & patronage rebate
              </p>
            </div>

            <div className="p-5">
              <span className="text-xs font-medium text-muted-foreground">
                Current Batch Member Payout
              </span>
              <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                {formatCurrency(
                  totalMemberPayout,
                  activeCountry.currencySymbol,
                  0,
                )}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Share Div:{' '}
                {formatCurrency(
                  totalShareDividends,
                  activeCountry.currencySymbol,
                  0,
                )}{' '}
                · Rebate:{' '}
                {formatCurrency(
                  totalPatronageRebate,
                  activeCountry.currencySymbol,
                  0,
                )}
              </p>
            </div>
          </div>
        </section>

        {/* Dividend Rate Control Bar & Disbursement Trigger */}
        <form
          onSubmit={handleRecalculate}
          aria-label="Configure AGM-Approved Dividend Rate"
          className="rounded-2xl border border-border bg-card p-5 shadow-2xs"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-wrap items-end gap-3">
              <div>
                <label
                  htmlFor="dividend-rate-input"
                  className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-foreground"
                >
                  <Percent className="h-3.5 w-3.5 text-primary" />
                  AGM-Approved Share Dividend Rate (%)
                </label>
                <Input
                  id="dividend-rate-input"
                  type="number"
                  min={1}
                  max={40}
                  step={0.5}
                  value={rateInput}
                  onChange={(e) => setRateInput(Number(e.target.value))}
                  className="h-10 w-44 font-mono text-sm font-bold"
                />
              </div>

              <Button type="submit" variant="outline" className="h-10">
                <Calculator className="me-1.5 h-4 w-4 text-primary" />
                Recalculate Member Allocations
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                onClick={() => setDividendOtpOpen(true)}
                disabled={allDisbursed}
                className="h-10"
              >
                {allDisbursed ? (
                  <>
                    <CheckCircle2 className="me-1.5 h-4 w-4" />
                    Dividends Disbursed & Posted to Ledger
                  </>
                ) : (
                  <>
                    <Send className="me-1.5 h-4 w-4" />
                    Execute Dividend Payout via 2FA OTP ({formatCurrency(totalMemberPayout, activeCountry.currencySymbol, 0)})
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>

        {/* Per-Member Dividend Allocation & Payout Option Table */}
        <section
          aria-label="Per-Member Dividend Allocation Schedule"
          className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                Member Payout Instructions
              </span>
              <h2 className="mt-0.5 text-base font-bold text-foreground">
                Per-Member Share Dividend ({dividendRatePercent}%) & Patronage Rebate (5%)
              </h2>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Coins className="h-4 w-4 text-primary" />
              Choose Credit to Savings, Cash Payout, or Convert to Shares per member
            </div>
          </div>

          <div
            tabIndex={0}
            role="region"
            aria-label="Member Dividend Allocation Table"
            className="overflow-x-auto"
          >
            <table className="w-full border-collapse text-start text-xs">
              <thead>
                <tr className="border-b border-border bg-card-subtle/60 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  <th className="py-3 ps-3 pe-2 text-start">
                    Cooperator & Shares Held
                  </th>
                  <th className="px-2.5 py-3 text-end">Share Capital</th>
                  <th className="px-2.5 py-3 text-end">
                    Share Dividend ({dividendRatePercent}%)
                  </th>
                  <th className="px-2.5 py-3 text-end">
                    Patronage Rebate (5%)
                  </th>
                  <th className="px-2.5 py-3 text-end">Total Payout</th>
                  <th className="px-2.5 py-3 text-start">Payout Preference</th>
                  <th className="py-3 ps-2 pe-3 text-end">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {dividendAllocations.map((item) => (
                  <tr key={item.memberId} className="hover:bg-card-subtle/40">
                    <th
                      scope="row"
                      className="py-3.5 ps-3 pe-2 text-start font-medium text-foreground"
                    >
                      <p className="font-semibold">{item.memberName}</p>
                      <p className="font-mono text-[11px] text-muted-foreground">
                        {item.memberNumber} · {item.sharesHeld} Shares
                      </p>
                    </th>
                    <td className="px-2.5 py-3.5 text-end font-mono tabular-nums">
                      {formatCurrency(
                        item.shareCapitalNaira,
                        activeCountry.currencySymbol,
                        0,
                      )}
                    </td>
                    <td className="px-2.5 py-3.5 text-end font-mono tabular-nums font-semibold">
                      {formatCurrency(
                        item.grossDividendNaira,
                        activeCountry.currencySymbol,
                        0,
                      )}
                    </td>
                    <td className="px-2.5 py-3.5 text-end font-mono tabular-nums">
                      {formatCurrency(
                        item.patronageRebateNaira,
                        activeCountry.currencySymbol,
                        0,
                      )}
                    </td>
                    <td className="px-2.5 py-3.5 text-end font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-400">
                      {formatCurrency(
                        item.totalPayoutNaira,
                        activeCountry.currencySymbol,
                        0,
                      )}
                    </td>
                    <td className="px-2.5 py-3.5">
                      <Select
                        value={item.payoutOption}
                        disabled={item.postedStatus === 'Disbursed & Posted'}
                        onValueChange={(val) =>
                          updateMemberDividendOption(
                            item.memberId,
                            val as KadunaDividendAllocation['payoutOption'],
                          )
                        }
                      >
                        <SelectTrigger
                          aria-label={`Payout option for ${item.memberName}`}
                          className="h-8 w-52 text-xs"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Credit to Savings Account">
                            Credit to Savings Account
                          </SelectItem>
                          <SelectItem value="Cash / Bank Payout">
                            Cash / Bank Payout
                          </SelectItem>
                          <SelectItem value="Convert to Additional Shares">
                            Convert to Additional Shares
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </td>
                    <td className="py-3.5 ps-2 pe-3 text-end">
                      <StatusBadge
                        label={item.postedStatus}
                        tone={
                          item.postedStatus === 'Disbursed & Posted'
                            ? 'success'
                            : 'info'
                        }
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <PrintableDocumentModal
          open={printModalOpen}
          onOpenChange={setPrintModalOpen}
          artifact={dividendScheduleArtifact}
        />

        <OtpAuthorisationModal
          open={dividendOtpOpen}
          onOpenChange={setDividendOtpOpen}
          title="Authorize Year-End Dividend Batch Disbursement (2FA OTP)"
          recipientDescription="Society President & Treasurer Dual-Mandate (+234 803 ••• 0501)"
          actionLabel={`Verify OTP & Post ${formatCurrency(totalMemberPayout, activeCountry.currencySymbol, 0)}`}
          onAuthorised={() => handleDisburseAll()}
        />
      </div>
    </RequirePermission>
  );
}
