'use client';

/**
 * Screen ID: SC-09, SC-12, SC-15 & SC-18 | SACCO Loans: Application, Credit Committee Approval, Disbursement & Repayment
 * - Loan Application Form with 2-Guarantor selection, funding source filtering, and automatic interest/installment calculation
 * - Strict sequential workflow: Submitted (Pending Credit Committee) → Approved by Credit Committee → Disbursed & Active → Fully Repaid
 * - Full Amortization & Repayment Schedule with one-click installment repayment posting and printable Loan Offer / Repayment Receipt
 * - RBAC enforced via RequirePermission & usePermissions()
 */

import * as React from 'react';
import Link from 'next/link';
import { ArrowLeft, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  NoResultsState,
  PageHeader,
  RequirePermission,
  usePagination,
} from '@/components/shared';
import { usePermissions } from '@/lib/permissions/use-permissions';
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';
import {
  buildLoanDocumentArtifact,
  computeLoanKpis,
} from './loans/loan-helpers';
import { LoanKpiStrip } from './loans/loan-kpi-strip';
import { LoanWorkspaceTabs } from './loans/loan-workspace-tabs';
import { LoanFilterBar } from './loans/loan-filter-bar';
import { LoanApplicationForm } from './loans/loan-application-form';
import { LoanPortfolioTable } from './loans/loan-portfolio-table';
import { LoanAppraisalPanel } from './loans/loan-appraisal-panel';
import { LoanModals } from './loans/loan-modals';
import { InternalLoanProductsPanel } from './loans/internal-loan-products-panel';
import { InternalLoanPoliciesPanel } from './loans/internal-loan-policies-panel';
import { GrantsTrackingPanel } from './loans/grants-tracking-panel';

export function SaccoLoansScreen() {
  const { hasAnyPermission } = usePermissions();
  const canApplyLoan = hasAnyPermission(['sacco.loans.clerk', 'sacco.loans.manager', 'sacco.teller.post', 'membership.manage']);
  const canApproveCommittee = hasAnyPermission(['sacco.loans.committee']);
  const canDisburseManager = hasAnyPermission(['sacco.loans.manager', 'finance.manage']);
  const canPostRepayment = hasAnyPermission(['sacco.teller.post', 'sacco.loans.manager', 'finance.manage']);
  const canManagePolicies = hasAnyPermission(['sacco.products.manage', 'sacco.loans.manager', 'finance.manage']);

  const { activeCountry, activeCooperativeName } = useContextScopeStore();
  const {
    cooperatives,
    goldenCooperativeId,
    coopatrixSetup,
    members,
    loans,
    grants,
    collectGrant,
    recordGrantMilestoneUsage,
    distributeGrantToMember,
    internalLoanPolicies,
    addInternalLoanPolicy,
    updateInternalLoanPolicy,
    externalLoanPolicies,
    loanProducts,
    addLoanProduct,
    updateLoanProduct,
    applyForLoan,
    advanceLoanStatus,
    castLoanCommitteeVote,
    postLoanRepayment,
  } = useKadunaDemoStore();

  const activeCoop = React.useMemo(
    () =>
      cooperatives.find((c) => c.id === goldenCooperativeId) || cooperatives[0],
    [cooperatives, goldenCooperativeId],
  );

  const [activeTab, setActiveTab] = React.useState<'loans' | 'policies' | 'grants'>('loans');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<string>('ALL');
  const [sourceFilter, setSourceFilter] = React.useState<string>('ALL');
  const [selectedLoanId, setSelectedLoanId] = React.useState<string>(
    loans[2]?.id ?? loans[0]?.id ?? '',
  );
  const [showApplicationForm, setShowApplicationForm] = React.useState(false);
  const [printModalOpen, setPrintModalOpen] = React.useState(false);
  const [disburseOtpOpen, setDisburseOtpOpen] = React.useState(false);

  const activeInternalPolicies = React.useMemo(
    () => internalLoanPolicies.filter((p) => p.isActive),
    [internalLoanPolicies],
  );
  const internalLoanProducts = React.useMemo(
    () => loanProducts.filter((p) => p.fundingSource === 'INTERNAL'),
    [loanProducts],
  );

  const filteredLoans = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return loans.filter((loan) => {
      const matchesStatus =
        statusFilter === 'ALL' || loan.status === statusFilter;
      const matchesSource =
        sourceFilter === 'ALL' ||
        (loan.loanFundingSource ?? 'INTERNAL') === sourceFilter;
      if (!matchesStatus || !matchesSource) return false;
      if (!q) return true;
      return (
        loan.loanNumber.toLowerCase().includes(q) ||
        loan.memberName.toLowerCase().includes(q) ||
        loan.productName.toLowerCase().includes(q)
      );
    });
  }, [loans, searchQuery, statusFilter, sourceFilter]);

  const loansPagination = usePagination(filteredLoans, 20);
  const selectedLoan = React.useMemo(
    () => loans.find((l) => l.id === selectedLoanId) ?? filteredLoans[0] ?? null,
    [loans, selectedLoanId, filteredLoans],
  );

  const {
    totalPortfolioPrincipal,
    totalOutstandingBalance,
    totalCollected,
    pendingApprovalCount,
  } = React.useMemo(() => computeLoanKpis(loans), [loans]);

  const loanDocumentArtifact = React.useMemo(
    () =>
      buildLoanDocumentArtifact(
        selectedLoan,
        activeCoop?.name ?? activeCooperativeName,
        activeCountry.currencySymbol,
      ),
    [selectedLoan, activeCoop?.name, activeCooperativeName, activeCountry.currencySymbol],
  );

  return (
    <RequirePermission anyPermissions={['sacco.loans.clerk', 'sacco.loans.committee', 'sacco.loans.manager', 'sacco.teller.post', 'finance.manage']}>
      <div className="space-y-6">
        <PageHeader
          screenId="SC-09"
          title="SACCO Loans, Credit Committee Appraisal & Repayment Ledger"
          description="Origination with 2-guarantor backing, Credit Committee appraisal, EFT disbursement, and installment repayment posting."
          actions={
            <div className="flex flex-wrap items-center gap-2">
              {canApplyLoan && (
                <Button type="button" size="sm" onClick={() => setShowApplicationForm((p) => !p)}>
                  <Plus className="me-1.5 h-4 w-4" />
                  {showApplicationForm ? 'Close Application Form' : 'New Loan Application'}
                </Button>
              )}
              <Button asChild variant="outline" size="sm">
                <Link href="/coopatrix/sacco/operations">Stop Orders &amp; Aging</Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href="/coopatrix/sacco">
                  <ArrowLeft className="me-1.5 h-4 w-4" />Savings &amp; Deposits
                </Link>
              </Button>
            </div>
          }
        />

        {showApplicationForm && (
          <LoanApplicationForm
            members={members}
            loanProducts={loanProducts}
            internalLoanPolicies={internalLoanPolicies}
            externalLoanPolicies={externalLoanPolicies}
            maxLoanToSavingsMultiplier={
              coopatrixSetup.maxLoanToSavingsMultiplier
            }
            currencySymbol={activeCountry.currencySymbol}
            onApplyForLoan={applyForLoan}
            onSubmitted={(createdId) => {
              setSelectedLoanId(createdId);
              setShowApplicationForm(false);
            }}
          />
        )}

        <LoanKpiStrip
          totalPortfolioPrincipal={totalPortfolioPrincipal}
          totalOutstandingBalance={totalOutstandingBalance}
          totalCollected={totalCollected}
          loanCount={loans.length}
          pendingApprovalCount={pendingApprovalCount}
          currencySymbol={activeCountry.currencySymbol}
        />

        <LoanWorkspaceTabs
          activeTab={activeTab}
          loansCount={loans.length}
          internalProductsCount={internalLoanProducts.length}
          grantsCount={grants.length}
          onTabChange={setActiveTab}
        />

        {activeTab === 'loans' && (
          <>
            <LoanFilterBar
              searchQuery={searchQuery}
              sourceFilter={sourceFilter}
              statusFilter={statusFilter}
              onSearchChange={setSearchQuery}
              onSourceChange={setSourceFilter}
              onStatusChange={setStatusFilter}
            />

            {filteredLoans.length === 0 ? (
              <NoResultsState
                searchQuery={searchQuery || statusFilter}
                onResetFilters={() => {
                  setSearchQuery('');
                  setStatusFilter('ALL');
                  setSourceFilter('ALL');
                }}
              />
            ) : (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <LoanPortfolioTable
                  loans={loansPagination.paginatedItems}
                  totalFilteredCount={filteredLoans.length}
                  selectedLoanId={selectedLoan?.id ?? ''}
                  currencySymbol={activeCountry.currencySymbol}
                  page={loansPagination.page}
                  totalPages={loansPagination.totalPages}
                  totalItems={loansPagination.totalItems}
                  startIndex={loansPagination.startIndex}
                  endIndex={loansPagination.endIndex}
                  onSelectLoan={setSelectedLoanId}
                  onPageChange={loansPagination.setPage}
                />
                {selectedLoan && (
                  <LoanAppraisalPanel
                    loan={selectedLoan}
                    currencySymbol={activeCountry.currencySymbol}
                    canApproveCommittee={canApproveCommittee}
                    canDisburseManager={canDisburseManager}
                    canPostRepayment={canPostRepayment}
                    onPrintOpen={() => setPrintModalOpen(true)}
                    onDisburseOtpOpen={() => setDisburseOtpOpen(true)}
                    onCastCommitteeVote={castLoanCommitteeVote}
                    onPostRepayment={postLoanRepayment}
                  />
                )}
              </div>
            )}
          </>
        )}

        {activeTab === 'policies' && (
          <div className="space-y-6">
            <InternalLoanProductsPanel
              internalLoanProducts={internalLoanProducts}
              activeInternalPolicies={activeInternalPolicies}
              internalLoanPolicies={internalLoanPolicies}
              canManagePolicies={canManagePolicies}
              onAddProduct={addLoanProduct}
              onUpdateProduct={updateLoanProduct}
            />
            <InternalLoanPoliciesPanel
              internalLoanPolicies={internalLoanPolicies}
              canManagePolicies={canManagePolicies}
              onAddPolicy={addInternalLoanPolicy}
              onUpdatePolicy={updateInternalLoanPolicy}
            />
          </div>
        )}

        {activeTab === 'grants' && (
          <GrantsTrackingPanel
            grants={grants}
            members={members}
            currencySymbol={activeCountry.currencySymbol}
            canManage={canApplyLoan || canDisburseManager}
            onCollectGrant={collectGrant}
            onRecordMilestoneUsage={recordGrantMilestoneUsage}
            onDistributeToMember={distributeGrantToMember}
          />
        )}

        <LoanModals
          loanDocumentArtifact={loanDocumentArtifact}
          printModalOpen={printModalOpen}
          onPrintOpenChange={setPrintModalOpen}
          selectedLoan={selectedLoan}
          disburseOtpOpen={disburseOtpOpen}
          onDisburseOtpOpenChange={setDisburseOtpOpen}
          currencySymbol={activeCountry.currencySymbol}
          onAdvanceLoanStatus={advanceLoanStatus}
        />
      </div>
    </RequirePermission>
  );
}
