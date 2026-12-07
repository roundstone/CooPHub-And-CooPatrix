'use client';

/**
 * Screen ID: SC-01, SC-03 & SC-05 | SACCO Savings & Deposits Posting, Member Statement & Target Savings
 * - Post a Member Deposit across Counter Cash, Bank Transfer, or Salary Deduction (Payroll Check-off)
 * - Supports Regular Compulsory Savings, Target Savings (Dry-Season Inputs / Equipment), and Additional Share Capital
 * - Displays Member Savings Statement with Running Balance and Printable Official Deposit Receipt / Statement
 * - Target Savings Goal Tracker across cooperative members
 */

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowDownLeft,
  Banknote,
  Building2,
  CheckCircle2,
  CreditCard,
  Landmark,
  PiggyBank,
  Printer,
  Receipt,
  Search,
  SlidersHorizontal,
  Target,
} from 'lucide-react';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  NoResultsState,
  PageHeader,
  type PrintableArtifactMetadata,
  PrintableDocumentModal,
  RequirePermission,
  StatusBadge,
  TablePagination,
  usePagination,
} from '@/components/shared';
import { usePermissions } from '@/lib/permissions/use-permissions';
import { formatCurrency, formatDisplayDate } from '@/lib/utils/formatters';
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import {
  DEFAULT_WITHDRAWAL_RULE,
  type MemberWithdrawalRule,
  computeMemberWithdrawableSavings,
  type KadunaSavingsTransaction,
  useKadunaDemoStore,
} from '@/stores/use-kaduna-demo-store';
import { toast } from 'sonner';

export function SaccoSavingsScreen() {
  const { hasAnyPermission } = usePermissions();
  const canPostDeposit = hasAnyPermission([
    'sacco.teller.post',
    'sacco.products.manage',
    'finance.manage',
  ]);
  const { activeCountry, activeCooperativeName } = useContextScopeStore();
  const {
    cooperatives,
    goldenCooperativeId,
    members,
    savingsTransactions,
    postSavingsDeposit,
    postSavingsWithdrawal,
    updateMemberWithdrawalRule,
  } = useKadunaDemoStore();

  const [activeTab, setActiveTab] = React.useState<'teller' | 'goals' | 'rules'>(
    'teller',
  );
  const [ruleModalOpen, setRuleModalOpen] = React.useState(false);
  const [draftRule, setDraftRule] = React.useState<MemberWithdrawalRule>(
    DEFAULT_WITHDRAWAL_RULE,
  );

  const [tellerMode, setTellerMode] = React.useState<'DEPOSIT' | 'WITHDRAWAL'>(
    'DEPOSIT',
  );

  const activeCoop = React.useMemo(
    () =>
      cooperatives.find((c) => c.id === goldenCooperativeId) || cooperatives[0],
    [cooperatives, goldenCooperativeId],
  );

  // Deposit Posting Form State
  const [selectedMemberId, setSelectedMemberId] = React.useState<string>(
    members[0]?.id ?? '',
  );
  const [accountType, setAccountType] =
    React.useState<KadunaSavingsTransaction['accountType']>(
      'Regular Compulsory Savings',
    );
  const [channel, setChannel] =
    React.useState<KadunaSavingsTransaction['channel']>('Counter Cash');
  const [amountNaira, setAmountNaira] = React.useState<number>(50000);
  const [narration, setNarration] = React.useState<string>(
    'Monthly compulsory thrift & dry-season input deposit',
  );

  // Ledger Filter State
  const [searchQuery, setSearchQuery] = React.useState('');
  const [channelFilter, setChannelFilter] = React.useState<string>('ALL');
  const [memberStatementFilter, setMemberStatementFilter] =
    React.useState<string>('ALL');
  const [receiptModalOpen, setReceiptModalOpen] = React.useState(false);
  const [inspectedTxId, setInspectedTxId] = React.useState<string>(
    savingsTransactions[0]?.id ?? '',
  );

  const activeMember = React.useMemo(
    () =>
      members.find((m) => m.id === selectedMemberId) || members[0],
    [members, selectedMemberId],
  );

  const filteredTransactions = React.useMemo(() => {
    return savingsTransactions.filter((tx) => {
      if (
        memberStatementFilter !== 'ALL' &&
        tx.memberId !== memberStatementFilter
      ) {
        return false;
      }
      if (channelFilter !== 'ALL' && tx.channel !== channelFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          tx.memberName.toLowerCase().includes(q) ||
          tx.memberNumber.toLowerCase().includes(q) ||
          tx.reference.toLowerCase().includes(q) ||
          tx.narration.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [
    savingsTransactions,
    memberStatementFilter,
    channelFilter,
    searchQuery,
  ]);

  const txPagination = usePagination(filteredTransactions, 20);
  const goalsPagination = usePagination(members, 20);
  const rulesPagination = usePagination(members, 20);

  const inspectedTx = React.useMemo(
    () =>
      savingsTransactions.find((t) => t.id === inspectedTxId) ||
      filteredTransactions[0] ||
      savingsTransactions[0],
    [savingsTransactions, filteredTransactions, inspectedTxId],
  );

  const totalRegularSavings = members.reduce(
    (sum, m) => sum + m.regularSavingsBalanceNaira,
    0,
  );
  const totalTargetSavings = members.reduce(
    (sum, m) => sum + m.targetSavingsBalanceNaira,
    0,
  );
  const totalCombinedSavings = totalRegularSavings + totalTargetSavings;

  const handlePostDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMember || amountNaira <= 0) {
      toast.error('Enter a valid transaction amount greater than zero.');
      return;
    }

    if (tellerMode === 'WITHDRAWAL') {
      const result = postSavingsWithdrawal({
        memberId: activeMember.id,
        channel,
        amountNaira: Number(amountNaira),
        narration:
          narration.trim() || `${channel} savings withdrawal`,
        postedBy: 'Miss Hannatu Yakubu (Senior SACCO Cashier)',
      });
      if (!result.ok || !result.tx) {
        toast.error(result.error ?? 'Withdrawal blocked by 1:1 savings collateral lock.');
        return;
      }
      setInspectedTxId(result.tx.id);
      toast.success(
        `Processed withdrawal of ${formatCurrency(result.tx.amountNaira, activeCountry.currencySymbol, 0)} for ${result.tx.memberName}. New Balance: ${formatCurrency(result.tx.runningBalanceNaira, activeCountry.currencySymbol, 0)}.`,
      );
      return;
    }

    const tx = postSavingsDeposit({
      memberId: activeMember.id,
      accountType,
      channel,
      amountNaira: Number(amountNaira),
      narration:
        narration.trim() || `${channel} deposit into ${accountType}`,
      postedBy: 'Miss Hannatu Yakubu (Senior SACCO Cashier)',
    });

    setInspectedTxId(tx.id);
    toast.success(
      `Posted ${formatCurrency(tx.amountNaira, activeCountry.currencySymbol, 0)} (${tx.channel}) to ${tx.memberName}. New Running Balance: ${formatCurrency(tx.runningBalanceNaira, activeCountry.currencySymbol, 0)}.`,
    );
  };

  const receiptArtifact: PrintableArtifactMetadata | null =
    React.useMemo(() => {
      if (!inspectedTx) return null;
      return {
        documentType: 'DIGITAL_PASSBOOK',
        title: 'SACCO SAVINGS DEPOSIT VOUCHER & STATEMENT EXTRACT',
        subtitle:
          'Official Cooperator Deposit Confirmation & Running Ledger Balance Receipt',
        serialNumber: inspectedTx.reference,
        controlNumber: `SAV-${inspectedTx.reference}`,
        recipientName: `${inspectedTx.memberName} (${inspectedTx.memberNumber})`,
        issuedBy: activeCoop?.name ?? activeCooperativeName,
        issuedDate: formatDisplayDate(
          inspectedTx.postedAt,
          'dd MMMM yyyy · HH:mm',
        ),
        fields: [
          {
            label: 'Deposit Transaction Reference',
            value: inspectedTx.reference,
            isMono: true,
          },
          {
            label: 'Cooperator Name & ID',
            value: `${inspectedTx.memberName} · ${inspectedTx.memberNumber}`,
          },
          {
            label: 'Savings Product / Account',
            value: inspectedTx.accountType,
          },
          {
            label: 'Deposit Channel',
            value: inspectedTx.channel,
          },
          {
            label: 'Amount Credited',
            value: formatCurrency(
              inspectedTx.amountNaira,
              activeCountry.currencySymbol,
              2,
            ),
            isMono: true,
          },
          {
            label: 'Updated Account Running Balance',
            value: formatCurrency(
              inspectedTx.runningBalanceNaira,
              activeCountry.currencySymbol,
              2,
            ),
            isMono: true,
          },
        ],
        footerSignatoryName: inspectedTx.postedBy,
        footerSignatoryTitle: 'Authorized SACCO Treasury & Teller Desk',
      };
    }, [
      inspectedTx,
      activeCoop?.name,
      activeCooperativeName,
      activeCountry.currencySymbol,
    ]);

  return (
    <RequirePermission
      anyPermissions={[
        'sacco.teller.post',
        'sacco.products.manage',
        'sacco.loans.clerk',
        'sacco.loans.committee',
        'sacco.loans.manager',
        'finance.manage',
      ]}
    >
      <div className="space-y-6" data-screen-id="SC-01">
        <PageHeader
          screenId="SC-01"
          title="SACCO Savings, Deposit Posting & Target Savings Ledger"
          description="Post member deposits via Counter Cash, Bank Transfer, or Salary Deduction, track regular and goal-based Target Savings, and generate member account statements."
          statusLabel={`${formatCurrency(totalCombinedSavings, activeCountry.currencySymbol, 0)} Mobilized`}
          statusTone="success"
          actions={
            <div className="flex flex-wrap items-center gap-2">
              {inspectedTx && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setReceiptModalOpen(true)}
                >
                  <Printer className="me-1.5 h-4 w-4" />
                  Print Deposit Receipt
                </Button>
              )}
              <Button asChild variant="outline" size="sm">
                <Link href="/coopatrix/sacco/operations">
                  Stop Orders &amp; Aging
                </Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/coopatrix/sacco/loans">
                  <CreditCard className="me-1.5 h-4 w-4" />
                  Credit Committee & Loans →
                </Link>
              </Button>
            </div>
          }
        />

        {/* 4-Column Hairline KPI Strip */}
        <section
          aria-label="SACCO Savings Portfolio Metrics"
          className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xs"
        >
          <div className="grid grid-cols-1 divide-y divide-border sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
            <div className="p-5">
              <span className="text-xs font-medium text-muted-foreground">
                Total Mobilized Savings
              </span>
              <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-foreground">
                {formatCurrency(
                  totalCombinedSavings,
                  activeCountry.currencySymbol,
                  0,
                )}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Across {members.length} active member passbooks
              </p>
            </div>

            <div className="p-5">
              <span className="text-xs font-medium text-muted-foreground">
                Regular Compulsory Savings
              </span>
              <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                {formatCurrency(
                  totalRegularSavings,
                  activeCountry.currencySymbol,
                  0,
                )}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                5% annual patronage rebate eligible
              </p>
            </div>

            <div className="p-5">
              <span className="text-xs font-medium text-muted-foreground">
                Target Savings (Inputs & Equipment)
              </span>
              <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-foreground">
                {formatCurrency(
                  totalTargetSavings,
                  activeCountry.currencySymbol,
                  0,
                )}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Ring-fenced towards dry-season goals
              </p>
            </div>

            <div className="p-5">
              <span className="text-xs font-medium text-muted-foreground">
                Posted Deposit Vouchers
              </span>
              <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-foreground">
                {savingsTransactions.length}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Cash, Bank Transfer & Salary Check-Off
              </p>
            </div>
          </div>
        </section>

        {/* Section Tabs */}
        <div
          role="tablist"
          aria-label="SACCO savings workspace tabs"
          className="flex flex-wrap gap-2 border-b border-border pb-3"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'teller'}
            onClick={() => setActiveTab('teller')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'teller'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <PiggyBank className="h-3.5 w-3.5" />
            Teller Desk &amp; Savings Statement
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'goals'}
            onClick={() => setActiveTab('goals')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'goals'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <Target className="h-3.5 w-3.5" />
            Target Savings Goals ({members.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'rules'}
            onClick={() => setActiveTab('rules')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'rules'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Withdrawal &amp; Collateral Rules
          </button>
        </div>

        {/* TAB 1: TELLER DESK & SAVINGS STATEMENT */}
        {activeTab === 'teller' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left 5 Columns: Front-Office Teller Deposit Posting Form */}
            <div className="space-y-6 lg:col-span-5">
            {canPostDeposit ? (
              <form
                onSubmit={handlePostDeposit}
                aria-label="Post Member Savings Deposit Form"
                className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4"
              >
                <div className="flex items-center justify-between border-b border-border/70 pb-3">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-primary">
                      Front-Office Teller & Treasury Desk
                    </span>
                    <h2 className="mt-0.5 text-base font-bold text-foreground">
                      {tellerMode === 'DEPOSIT'
                        ? 'Post Cooperator Savings Deposit'
                        : 'Process Savings Withdrawal (1:1 Collateral Guard)'}
                    </h2>
                  </div>
                  <PiggyBank className="h-5 w-5 text-primary" />
                </div>

                {/* Deposit vs. Withdrawal Mode Switcher */}
                <div className="grid grid-cols-2 rounded-lg border border-border bg-muted/40 p-1">
                  <button
                    type="button"
                    onClick={() => setTellerMode('DEPOSIT')}
                    className={`rounded-md py-1.5 text-xs font-semibold transition-colors ${
                      tellerMode === 'DEPOSIT'
                        ? 'bg-primary text-primary-foreground shadow-2xs'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    Savings Deposit
                  </button>
                  <button
                    type="button"
                    onClick={() => setTellerMode('WITHDRAWAL')}
                    className={`rounded-md py-1.5 text-xs font-semibold transition-colors ${
                      tellerMode === 'WITHDRAWAL'
                        ? 'bg-primary text-primary-foreground shadow-2xs'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    Savings Withdrawal
                  </button>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-foreground">
                    Select Cooperator *
                  </label>
                  <Select
                    value={selectedMemberId}
                    onValueChange={(val) => setSelectedMemberId(val)}
                  >
                    <SelectTrigger
                      aria-label="Select Cooperator"
                      className="h-10 text-xs"
                    >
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

                {activeMember && (() => {
                  const lockInfo = computeMemberWithdrawableSavings(activeMember);
                  const openRuleModal = () => {
                    setDraftRule(
                      activeMember.withdrawalRule ?? DEFAULT_WITHDRAWAL_RULE,
                    );
                    setRuleModalOpen(true);
                  };
                  return (
                    <div className="space-y-2.5 rounded-xl border border-border/80 bg-card-subtle/40 p-3 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                          Member Liquidity &amp; Collateral Rule
                        </span>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={openRuleModal}
                          className="h-7 px-2 text-[11px]"
                        >
                          <SlidersHorizontal className="me-1 h-3 w-3" />
                          Configure Rule
                        </Button>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <span className="text-[10px] text-muted-foreground">
                            Qualifying Backing Pool
                          </span>
                          <p className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                            {formatCurrency(
                              lockInfo.qualifyingBackingNaira,
                              activeCountry.currencySymbol,
                              0,
                            )}
                          </p>
                        </div>
                        <div>
                          <span className="text-[10px] text-muted-foreground">
                            Active Loan + Guaranteed
                          </span>
                          <p className="font-mono font-bold text-foreground">
                            {formatCurrency(
                              lockInfo.activeLoanNaira +
                                lockInfo.guarantorEncumbranceNaira,
                              activeCountry.currencySymbol,
                              0,
                            )}
                          </p>
                        </div>
                      </div>

                      <div
                        className={`flex items-center justify-between rounded-lg border px-2.5 py-2 ${
                          lockInfo.isLockedByLoanRatio
                            ? 'border-destructive/40 bg-destructive/10'
                            : 'border-emerald-500/30 bg-emerald-500/5'
                        }`}
                      >
                        <div>
                          <span className="block text-[10px] font-semibold text-foreground">
                            Available Withdrawable Balance (
                            {lockInfo.appliedRule.ratioLimit > 0
                              ? `${lockInfo.appliedRule.ratioLimit}:1 Rule`
                              : 'Flexible Rule'}
                            )
                          </span>
                          <span className="font-mono text-xs font-bold text-foreground">
                            {formatCurrency(
                              lockInfo.availableWithdrawableNaira,
                              activeCountry.currencySymbol,
                              0,
                            )}
                          </span>
                        </div>
                        <StatusBadge
                          label={
                            lockInfo.isLockedByLoanRatio
                              ? `Locked (${lockInfo.loanToSavingsRatio.toFixed(2)}:1)`
                              : `Unlocked (${lockInfo.loanToSavingsRatio.toFixed(2)}:1)`
                          }
                          tone={
                            lockInfo.isLockedByLoanRatio ? 'danger' : 'success'
                          }
                        />
                      </div>
                    </div>
                  );
                })()}

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-foreground">
                    Target Savings Account *
                  </label>
                  <Select
                    value={accountType}
                    onValueChange={(val) =>
                      setAccountType(
                        val as KadunaSavingsTransaction['accountType'],
                      )
                    }
                  >
                    <SelectTrigger
                      aria-label="Target Savings Account"
                      className="h-10 text-xs"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Regular Compulsory Savings">
                        Regular Compulsory Savings
                      </SelectItem>
                      <SelectItem value="Target Savings (Dry-Season Inputs)">
                        Target Savings (Dry-Season Inputs)
                      </SelectItem>
                      <SelectItem value="Share Capital Subscription">
                        Share Capital Subscription
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <span className="mb-1.5 block text-xs font-semibold text-foreground">
                    Deposit Collection Channel *
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      {
                        value: 'Counter Cash' as const,
                        label: 'Counter Cash',
                        icon: Banknote,
                      },
                      {
                        value: 'Bank Transfer' as const,
                        label: 'Bank Transfer',
                        icon: Landmark,
                      },
                      {
                        value: 'Salary Deduction' as const,
                        label: 'Salary Check-Off',
                        icon: Building2,
                      },
                    ].map((item) => {
                      const Icon = item.icon;
                      const isActive = channel === item.value;
                      return (
                        <button
                          key={item.value}
                          type="button"
                          onClick={() => setChannel(item.value)}
                          className={`flex cursor-pointer flex-col items-center gap-1 rounded-xl border p-2.5 text-center text-xs transition-all ${
                            isActive
                              ? 'border-primary bg-primary/10 font-semibold text-primary'
                              : 'border-border bg-card-subtle/40 text-muted-foreground hover:bg-card-subtle'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="deposit-amount"
                      className="mb-1.5 block text-xs font-semibold text-foreground"
                    >
                      Deposit Amount ({activeCountry.currencySymbol}) *
                    </label>
                    <Input
                      id="deposit-amount"
                      type="number"
                      min={500}
                      value={amountNaira}
                      onChange={(e) => setAmountNaira(Number(e.target.value))}
                      className="h-10 font-mono text-xs"
                      required
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="deposit-narration"
                      className="mb-1.5 block text-xs font-semibold text-foreground"
                    >
                      Voucher Narration *
                    </label>
                    <Input
                      id="deposit-narration"
                      value={narration}
                      onChange={(e) => setNarration(e.target.value)}
                      className="h-10 text-xs"
                      required
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  variant={tellerMode === 'WITHDRAWAL' ? 'secondary' : 'default'}
                  className="w-full"
                >
                  <CheckCircle2 className="me-1.5 h-4 w-4" />
                  {tellerMode === 'DEPOSIT'
                    ? `Post Deposit (${formatCurrency(amountNaira, activeCountry.currencySymbol, 0)}) & Update Passbook`
                    : `Authorize Savings Withdrawal (${formatCurrency(amountNaira, activeCountry.currencySymbol, 0)})`}
                </Button>
              </form>
            ) : null}
          </div>

          {/* Right 7 Columns: Member Statement & Savings Transactions Ledger */}
          <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-3">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  Real-Time General & Member Sub-Ledger
                </span>
                <h2 className="mt-0.5 text-base font-bold text-foreground">
                  Savings & Deposit Statement ({filteredTransactions.length}{' '}
                  Entries)
                </h2>
              </div>

              {inspectedTx && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setReceiptModalOpen(true)}
                >
                  <Receipt className="me-1.5 h-3.5 w-3.5 text-primary" />
                  Voucher {inspectedTx.reference}
                </Button>
              )}
            </div>

            {/* Statement Filter Bar */}
            <search
              aria-label="Filter Savings Statement"
              className="grid grid-cols-1 gap-2.5 sm:grid-cols-12"
            >
              <div className="relative sm:col-span-5">
                <Search className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search reference, member, narration..."
                  className="h-9 ps-8 text-xs"
                />
              </div>

              <div className="sm:col-span-4">
                <Select
                  value={memberStatementFilter}
                  onValueChange={(val) => setMemberStatementFilter(val)}
                >
                  <SelectTrigger
                    aria-label="Filter Statement by Member"
                    className="h-9 text-xs"
                  >
                    <SelectValue placeholder="All Members" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Members Statement</SelectItem>
                    {members.map((m) => (
                      <SelectItem key={m.id} value={m.id}>
                        {m.fullName} ({m.memberNumber})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="sm:col-span-3">
                <Select
                  value={channelFilter}
                  onValueChange={(val) => setChannelFilter(val)}
                >
                  <SelectTrigger
                    aria-label="Filter by Deposit Channel"
                    className="h-9 text-xs"
                  >
                    <SelectValue placeholder="All Channels" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Channels</SelectItem>
                    <SelectItem value="Counter Cash">Counter Cash</SelectItem>
                    <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                    <SelectItem value="Salary Deduction">
                      Salary Deduction
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </search>

            {filteredTransactions.length === 0 ? (
              <NoResultsState
                searchQuery={searchQuery || channelFilter}
                onResetFilters={() => {
                  setSearchQuery('');
                  setChannelFilter('ALL');
                  setMemberStatementFilter('ALL');
                }}
              />
            ) : (
              <>
              <div
                tabIndex={0}
                role="region"
                aria-label="Member Savings Deposit Statement"
                className="overflow-x-auto"
              >
                <table className="w-full border-collapse text-start text-xs">
                  <thead>
                    <tr className="border-b border-border bg-card-subtle/60 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      <th className="py-3 ps-3 pe-2 text-start">
                        Voucher Ref & Member
                      </th>
                      <th className="px-2.5 py-3 text-start">
                        Account & Channel
                      </th>
                      <th className="px-2.5 py-3 text-end">Amount Credited</th>
                      <th className="py-3 ps-2 pe-3 text-end">
                        Running Balance
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {txPagination.paginatedItems.map((tx) => {
                      const isSelected = inspectedTx?.id === tx.id;
                      return (
                        <tr
                          key={tx.id}
                          onClick={() => setInspectedTxId(tx.id)}
                          className={`cursor-pointer transition-colors ${
                            isSelected
                              ? 'bg-primary/10'
                              : 'hover:bg-card-subtle/60'
                          }`}
                        >
                          <th
                            scope="row"
                            className="py-3.5 ps-3 pe-2 text-start font-medium text-foreground"
                          >
                            <div className="flex items-start gap-2">
                              <ArrowDownLeft className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                              <div>
                                <span className="font-mono text-xs font-bold text-primary">
                                  {tx.reference}
                                </span>
                                <p className="font-semibold text-foreground">
                                  {tx.memberName} ({tx.memberNumber})
                                </p>
                                <p className="text-[11px] text-muted-foreground">
                                  {tx.narration}
                                </p>
                              </div>
                            </div>
                          </th>
                          <td className="px-2.5 py-3.5">
                            <p className="font-medium text-foreground">
                              {tx.accountType}
                            </p>
                            <div className="mt-1 flex items-center gap-1.5">
                              <StatusBadge label={tx.channel} tone="info" />
                            </div>
                          </td>
                          <td className="px-2.5 py-3.5 text-end font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-400">
                            +
                            {formatCurrency(
                              tx.amountNaira,
                              activeCountry.currencySymbol,
                              0,
                            )}
                          </td>
                          <td className="py-3.5 ps-2 pe-3 text-end font-mono tabular-nums">
                            <span className="font-bold text-foreground">
                              {formatCurrency(
                                tx.runningBalanceNaira,
                                activeCountry.currencySymbol,
                                0,
                              )}
                            </span>
                            <p className="text-[10px] text-muted-foreground">
                              {formatDisplayDate(tx.postedAt, 'dd MMM · HH:mm')}
                            </p>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <TablePagination
                page={txPagination.page}
                totalPages={txPagination.totalPages}
                totalItems={txPagination.totalItems}
                startIndex={txPagination.startIndex}
                endIndex={txPagination.endIndex}
                onPageChange={txPagination.setPage}
                itemLabel="transactions"
              />
              </>
            )}
          </div>
          </div>
        )}

        {/* TAB 2: TARGET SAVINGS GOALS */}
        {activeTab === 'goals' && (
          <section
            aria-label="Member Target Savings Goals"
            className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-5"
          >
            <div className="flex items-center justify-between border-b border-border/70 pb-3">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  Goal-Based Accumulation
                </span>
                <h2 className="mt-0.5 text-base font-bold text-foreground">
                  Member Target Savings Goals ({members.length} Members)
                </h2>
              </div>
              <Target className="h-4 w-4 text-primary" />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {goalsPagination.paginatedItems.map((m) => {
                const pct = Math.min(
                  100,
                  Math.round(
                    (m.targetSavingsBalanceNaira /
                      Math.max(1, m.targetSavingsGoalAmountNaira)) *
                      100,
                  ),
                );
                return (
                  <div
                    key={m.id}
                    className="rounded-xl border border-border/80 bg-card-subtle/30 p-4 text-xs space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-semibold text-foreground">
                          {m.fullName}
                        </span>
                        <span className="ms-2 font-mono text-[11px] text-primary">
                          {m.memberNumber}
                        </span>
                      </div>
                      <span className="font-mono font-bold text-primary">
                        {pct}%
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      {m.targetSavingsGoalName}
                    </p>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex justify-between font-mono text-[11px] text-muted-foreground">
                      <span>
                        Saved:{' '}
                        {formatCurrency(
                          m.targetSavingsBalanceNaira,
                          activeCountry.currencySymbol,
                          0,
                        )}
                      </span>
                      <span>
                        Target:{' '}
                        {formatCurrency(
                          m.targetSavingsGoalAmountNaira,
                          activeCountry.currencySymbol,
                          0,
                        )}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <TablePagination
              page={goalsPagination.page}
              totalPages={goalsPagination.totalPages}
              totalItems={goalsPagination.totalItems}
              startIndex={goalsPagination.startIndex}
              endIndex={goalsPagination.endIndex}
              onPageChange={goalsPagination.setPage}
              itemLabel="members"
            />
          </section>
        )}

        {/* TAB 3: WITHDRAWAL & COLLATERAL RULES */}
        {activeTab === 'rules' && (
          <section
            aria-label="Member Withdrawal and Collateral Rules"
            className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4"
          >
            <div className="flex items-center justify-between border-b border-border/70 pb-3">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  Configurable Collateral Lock &amp; Liquidity
                </span>
                <h2 className="mt-0.5 text-base font-bold text-foreground">
                  Member Withdrawal &amp; Collateral Rules ({members.length} Members)
                </h2>
              </div>
              <SlidersHorizontal className="h-4 w-4 text-primary" />
            </div>

            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full border-collapse text-start text-xs">
                <thead>
                  <tr className="border-b border-border bg-card-subtle/60 text-[11px] font-semibold uppercase text-muted-foreground">
                    <th className="py-2.5 px-3 text-start">Member</th>
                    <th className="py-2.5 px-3 text-end">Regular + Target</th>
                    <th className="py-2.5 px-3 text-end">Active Loan</th>
                    <th className="py-2.5 px-3 text-end">Available Withdrawable</th>
                    <th className="py-2.5 px-3 text-end">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {rulesPagination.paginatedItems.map((m) => {
                    const calc = computeMemberWithdrawableSavings(m);
                    return (
                      <tr key={m.id} className="hover:bg-muted/20">
                        <td className="py-2.5 px-3">
                          <span className="font-semibold text-foreground">
                            {m.fullName}
                          </span>
                          <span className="block font-mono text-[11px] text-primary">
                            {m.memberNumber}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-end font-mono tabular-nums">
                          {formatCurrency(
                            m.regularSavingsBalanceNaira +
                              m.targetSavingsBalanceNaira,
                            activeCountry.currencySymbol,
                            0,
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-end font-mono tabular-nums">
                          {formatCurrency(
                            m.activeLoanBalanceNaira,
                            activeCountry.currencySymbol,
                            0,
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-end font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-400">
                          {formatCurrency(
                            calc.availableWithdrawableNaira,
                            activeCountry.currencySymbol,
                            0,
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-end">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-7 px-2.5 text-[11px]"
                            onClick={() => {
                              setSelectedMemberId(m.id);
                              setDraftRule(
                                m.withdrawalRule ?? DEFAULT_WITHDRAWAL_RULE,
                              );
                              setRuleModalOpen(true);
                            }}
                          >
                            Configure Rule
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <TablePagination
              page={rulesPagination.page}
              totalPages={rulesPagination.totalPages}
              totalItems={rulesPagination.totalItems}
              startIndex={rulesPagination.startIndex}
              endIndex={rulesPagination.endIndex}
              onPageChange={rulesPagination.setPage}
              itemLabel="members"
            />
          </section>
        )}

        {receiptArtifact && (
          <PrintableDocumentModal
            open={receiptModalOpen}
            onOpenChange={setReceiptModalOpen}
            artifact={receiptArtifact}
          />
        )}

        {activeMember && (
          <Dialog open={ruleModalOpen} onOpenChange={setRuleModalOpen}>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>
                  Configure Member Withdrawal &amp; Collateral Rule
                </DialogTitle>
                <DialogDescription>
                  Customize which savings, verified income, and guarantor
                  offsets back {activeMember.fullName}&apos;s withdrawable
                  balance.
                </DialogDescription>
              </DialogHeader>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateMemberWithdrawalRule(activeMember.id, draftRule);
                  toast.success(
                    `Updated withdrawal rule for ${activeMember.fullName}.`,
                  );
                  setRuleModalOpen(false);
                }}
                className="space-y-4 text-xs"
              >
                <div className="space-y-2 rounded-xl border border-border bg-muted/20 p-3">
                  <p className="font-semibold text-foreground">
                    1. Qualifying Backing Sources
                  </p>
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={draftRule.includeRegularSavings}
                      onChange={(e) =>
                        setDraftRule((r) => ({
                          ...r,
                          includeRegularSavings: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 rounded border-input accent-primary"
                    />
                    <span>
                      Include Regular Compulsory Savings (
                      {formatCurrency(
                        activeMember.regularSavingsBalanceNaira,
                        activeCountry.currencySymbol,
                        0,
                      )}
                      )
                    </span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={draftRule.includeTargetSavings}
                      onChange={(e) =>
                        setDraftRule((r) => ({
                          ...r,
                          includeTargetSavings: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 rounded border-input accent-primary"
                    />
                    <span>
                      Include Target Savings (
                      {formatCurrency(
                        activeMember.targetSavingsBalanceNaira,
                        activeCountry.currencySymbol,
                        0,
                      )}
                      )
                    </span>
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <Label
                      htmlFor="rule-income-allowance"
                      className="text-xs font-semibold"
                    >
                      Reliable Income Allowance ({activeCountry.currencySymbol})
                    </Label>
                    <Input
                      id="rule-income-allowance"
                      type="number"
                      min={0}
                      value={draftRule.verifiedIncomeAllowanceNaira}
                      onChange={(e) =>
                        setDraftRule((r) => ({
                          ...r,
                          verifiedIncomeAllowanceNaira: Number(e.target.value),
                        }))
                      }
                      className="mt-1 h-9 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <Label
                      htmlFor="rule-guarantor-cover"
                      className="text-xs font-semibold"
                    >
                      Guarantor Cover Offset ({activeCountry.currencySymbol})
                    </Label>
                    <Input
                      id="rule-guarantor-cover"
                      type="number"
                      min={0}
                      value={draftRule.externalGuarantorCoverNaira}
                      onChange={(e) =>
                        setDraftRule((r) => ({
                          ...r,
                          externalGuarantorCoverNaira: Number(e.target.value),
                        }))
                      }
                      className="mt-1 h-9 font-mono text-xs"
                    />
                  </div>
                </div>

                <div className="space-y-2 rounded-xl border border-border bg-muted/20 p-3">
                  <p className="font-semibold text-foreground">
                    2. Encumbrance Deductions &amp; Collateral Ratio
                  </p>
                  <div className="flex flex-wrap gap-4">
                    <label className="flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={draftRule.deductActiveLoan}
                        onChange={(e) =>
                          setDraftRule((r) => ({
                            ...r,
                            deductActiveLoan: e.target.checked,
                          }))
                        }
                        className="h-4 w-4 rounded border-input accent-primary"
                      />
                      <span>Deduct Active Loan Exposure</span>
                    </label>
                    <label className="flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={draftRule.deductGuaranteedFunds}
                        onChange={(e) =>
                          setDraftRule((r) => ({
                            ...r,
                            deductGuaranteedFunds: e.target.checked,
                          }))
                        }
                        className="h-4 w-4 rounded border-input accent-primary"
                      />
                      <span>Deduct Guaranteed Funds</span>
                    </label>
                  </div>

                  <div className="pt-1">
                    <Label className="mb-1 block text-xs font-semibold">
                      Collateral Lock Ratio
                    </Label>
                    <Select
                      value={String(draftRule.ratioLimit)}
                      onValueChange={(val) =>
                        setDraftRule((r) => ({
                          ...r,
                          ratioLimit: Number(val),
                        }))
                      }
                    >
                      <SelectTrigger
                        aria-label="Collateral Lock Ratio"
                        className="h-9 text-xs"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">
                          1:1 Standard Lock (100% Backing)
                        </SelectItem>
                        <SelectItem value="1.5">
                          1.5:1 Flexible (Loan up to 150% of Pool)
                        </SelectItem>
                        <SelectItem value="2">
                          2:1 Flexible (Loan up to 200% of Pool)
                        </SelectItem>
                        <SelectItem value="0">
                          No Ratio Lock (Net Surplus Only)
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {(() => {
                  const preview = computeMemberWithdrawableSavings({
                    ...activeMember,
                    withdrawalRule: draftRule,
                  });
                  return (
                    <div className="flex items-center justify-between rounded-xl border border-primary/30 bg-primary/5 p-3">
                      <span className="font-semibold text-foreground">
                        Preview Available Withdrawable Balance
                      </span>
                      <span className="font-mono text-sm font-bold tabular-nums text-primary">
                        {formatCurrency(
                          preview.availableWithdrawableNaira,
                          activeCountry.currencySymbol,
                          0,
                        )}
                      </span>
                    </div>
                  );
                })()}

                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setRuleModalOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit">Save Rule for Member</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </RequirePermission>
  );
}
