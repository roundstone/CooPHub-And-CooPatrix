'use client';

/**
 * Screen IDs: HR-01..HR-24
 * Coopatrix Phase 9 — 10-Tab Unified Staff Record, 15 Standardized HR Process Workbenches,
 * Statutory Deduction Bands Configurator, and Staff Loans & Departmental Salary Budgets.
 */

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BadgePercent,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  Plus,
  UserCheck,
  Wallet,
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
import { PageHeader, RequirePermission, StatusBadge } from '@/components/shared';
import { formatCurrency } from '@/lib/utils/formatters';
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';
import { toast } from 'sonner';

type HrMainTab = 'staff-record' | 'processes' | 'statutory' | 'staff-loans';

const STAFF_DOSSIER_TABS = [
  'Personal & Bio',
  'Appointment',
  'Previous Service',
  'Professional Bodies',
  'Research',
  'Work Permits',
  'Seminars',
  'Publications',
  'Medical & Pension',
  'Documents',
] as const;

const HR_15_PROCESSES = [
  'Performance Evaluation',
  'Medical Scheme',
  'HR Budgeting',
  'Manpower Planning',
  'Recruitment & Selection',
  'Salary Administration & Reward',
  'Skills Inventory & Audit',
  'Promotions',
  'Staff Training',
  'Career Management',
  'Employee Turnover',
  'Health & Safety',
  'Discipline & Termination',
  'Employee Scheduling',
  'Leave & Sabbatical Leave',
] as const;

interface HrProcessCase {
  id: string;
  processName: string;
  staffName: string;
  summary: string;
  status: 'Pending Review' | 'Approved';
}

interface StaffLoanItem {
  id: string;
  staffName: string;
  principalNaira: number;
  tenureMonths: number;
  monthlyDeductionNaira: number;
  status: 'Active Payroll Deduction' | 'Cleared';
}

export function HrWorkbenchesScreen() {
  const { activeCountry } = useContextScopeStore();
  const {
    staffPayroll,
    payrollStatutoryConfig,
    updatePayrollStatutoryConfig,
  } = useKadunaDemoStore();

  const [activeTab, setActiveTab] = React.useState<HrMainTab>('staff-record');
  const [selectedStaffId, setSelectedStaffId] = React.useState(
    staffPayroll[0]?.id ?? '',
  );
  const [dossierTab, setDossierTab] =
    React.useState<(typeof STAFF_DOSSIER_TABS)[number]>('Personal & Bio');

  // 15 HR Processes state
  const [selectedProcess, setSelectedProcess] = React.useState<string>(
    HR_15_PROCESSES[0],
  );
  const [processCases, setProcessCases] = React.useState<HrProcessCase[]>([
    {
      id: 'HRC-01',
      processName: 'Leave & Sabbatical Leave',
      staffName: staffPayroll[0]?.fullName ?? 'Amina Bello',
      summary: '14-day Annual Leave request for December 2026',
      status: 'Pending Review',
    },
    {
      id: 'HRC-02',
      processName: 'Performance Evaluation',
      staffName: staffPayroll[1]?.fullName ?? 'Ibrahim Danjuma',
      summary: 'Q4 Appraisal Score: 92% — Exceeds Expectations',
      status: 'Approved',
    },
  ]);
  const [caseSummary, setCaseSummary] = React.useState('');

  // Statutory Deduction Bands (HR-21)
  const [employeePensionPct, setEmployeePensionPct] = React.useState(
    String(payrollStatutoryConfig.employeePensionPercent),
  );
  const [employerPensionPct, setEmployerPensionPct] = React.useState(
    String(payrollStatutoryConfig.employerPensionPercent),
  );
  const [payeEffectivePct, setPayeEffectivePct] = React.useState(
    String(payrollStatutoryConfig.payeTaxPercent),
  );
  const [nhfPct, setNhfPct] = React.useState(
    String(payrollStatutoryConfig.nhfPercent),
  );

  // Staff Loans (HR-22)
  const [staffLoans, setStaffLoans] = React.useState<StaffLoanItem[]>([
    {
      id: 'SLN-01',
      staffName: staffPayroll[0]?.fullName ?? 'Amina Bello',
      principalNaira: 600000,
      tenureMonths: 12,
      monthlyDeductionNaira: 50000,
      status: 'Active Payroll Deduction',
    },
  ]);
  const [loanAmount, setLoanAmount] = React.useState('300000');
  const [loanTenure, setLoanTenure] = React.useState('6');

  const selectedStaff = React.useMemo(
    () =>
      staffPayroll.find((s) => s.id === selectedStaffId) ?? staffPayroll[0],
    [selectedStaffId, staffPayroll],
  );

  const handleCreateProcessCase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!caseSummary.trim()) {
      toast.error('Please enter a brief case summary.');
      return;
    }
    const created: HrProcessCase = {
      id: `HRC-0${processCases.length + 1}`,
      processName: selectedProcess,
      staffName: selectedStaff?.fullName ?? 'Cooperative Staff',
      summary: caseSummary.trim(),
      status: 'Pending Review',
    };
    setProcessCases((prev) => [created, ...prev]);
    setCaseSummary('');
    toast.success(`Logged ${created.processName} record for ${created.staffName}.`);
  };

  const handleApproveCase = (id: string) => {
    setProcessCases((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: 'Approved' } : c)),
    );
    toast.success('HR workflow request approved.');
  };

  const handleSaveStatutory = (e: React.FormEvent) => {
    e.preventDefault();
    updatePayrollStatutoryConfig({
      employeePensionPercent: Math.max(0, Number(employeePensionPct) || 0),
      employerPensionPercent: Math.max(0, Number(employerPensionPct) || 0),
      payeTaxPercent: Math.max(0, Number(payeEffectivePct) || 0),
      nhfPercent: Math.max(0, Number(nhfPct) || 0),
    });
    toast.success(
      `Saved statutory bands and recalculated payroll: Pension ${employeePensionPct}%/${employerPensionPct}%, PAYE ${payeEffectivePct}%, NHF ${nhfPct}%.`,
    );
  };

  const handleCreateStaffLoan = (e: React.FormEvent) => {
    e.preventDefault();
    const principal = Math.max(10000, Number(loanAmount) || 0);
    const months = Math.max(1, Number(loanTenure) || 1);
    const created: StaffLoanItem = {
      id: `SLN-0${staffLoans.length + 1}`,
      staffName: selectedStaff?.fullName ?? 'Cooperative Staff',
      principalNaira: principal,
      tenureMonths: months,
      monthlyDeductionNaira: Math.round(principal / months),
      status: 'Active Payroll Deduction',
    };
    setStaffLoans((prev) => [created, ...prev]);
    toast.success(
      `Issued Staff Loan (${formatCurrency(principal, activeCountry.currencySymbol)}) with automated payroll deduction.`,
    );
  };

  return (
    <RequirePermission anyPermissions={['hr.manage', 'payroll.run']}>
      <div className="space-y-6" data-screen-id="HR-01">
        <PageHeader
          screenId="HR-01"
          title="Unified Staff Records, HR Workbenches, Statutory Bands & Staff Loans"
          description="Inspect 10-tab staff dossiers, run all 15 standardized HR process workbenches, configure statutory deduction bands, and manage staff loan payroll recoveries."
          statusLabel={`${staffPayroll.length} Active Staff · 15 HR Workbenches`}
          statusTone="success"
          actions={
            <Button asChild variant="outline" size="sm">
              <Link href="/coopatrix/hr-payroll">
                <ArrowLeft className="me-1.5 h-4 w-4" />
                Back to Monthly Payroll Run
              </Link>
            </Button>
          }
        />

        {/* Tabs */}
        <div
          role="tablist"
          aria-label="HR workbenches tabs"
          className="flex flex-wrap gap-2 border-b border-border pb-3"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'staff-record'}
            onClick={() => setActiveTab('staff-record')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'staff-record'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <UserCheck className="h-3.5 w-3.5" />
            10-Tab Staff Record
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'processes'}
            onClick={() => setActiveTab('processes')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'processes'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <ClipboardList className="h-3.5 w-3.5" />
            15 HR Process Workbenches
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'statutory'}
            onClick={() => setActiveTab('statutory')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'statutory'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <BadgePercent className="h-3.5 w-3.5" />
            Statutory Deduction Bands
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'staff-loans'}
            onClick={() => setActiveTab('staff-loans')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'staff-loans'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <Wallet className="h-3.5 w-3.5" />
            Staff Loans &amp; Salary Budgets
          </button>
        </div>

        {/* Tab 1: 10-Tab Unified Staff Record (HR-03) */}
        {activeTab === 'staff-record' && selectedStaff && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4">
              <div>
                <h2 className="text-sm font-bold text-foreground">
                  Comprehensive 10-Tab Staff Dossier
                </h2>
                <p className="text-xs text-muted-foreground">
                  {selectedStaff.fullName} · {selectedStaff.roleTitle} (
                  {selectedStaff.department})
                </p>
              </div>
              <div className="w-64">
                <Select
                  value={selectedStaffId}
                  onValueChange={setSelectedStaffId}
                >
                  <SelectTrigger aria-label="Select staff member" className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {staffPayroll.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.fullName} — {s.department}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
              <div className="flex flex-wrap gap-1.5 border-b border-border pb-3">
                {STAFF_DOSSIER_TABS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setDossierTab(t)}
                    className={`rounded-md px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                      dossierTab === t
                        ? 'bg-primary/15 text-primary'
                        : 'text-muted-foreground hover:bg-muted'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-3">
                <div className="rounded-xl bg-muted/40 p-3">
                  <span className="text-muted-foreground block">
                    Active Dossier Section
                  </span>
                  <span className="font-bold text-foreground">{dossierTab}</span>
                </div>
                <div className="rounded-xl bg-muted/40 p-3">
                  <span className="text-muted-foreground block">
                    Employee ID &amp; Role
                  </span>
                  <span className="font-mono font-semibold text-foreground">
                    {selectedStaff.staffNumber} · {selectedStaff.roleTitle}
                  </span>
                </div>
                <div className="rounded-xl bg-muted/40 p-3">
                  <span className="text-muted-foreground block">
                    Monthly Gross Salary
                  </span>
                  <span className="font-mono font-bold text-emerald-700">
                    {formatCurrency(
                      selectedStaff.basicSalaryNaira +
                        selectedStaff.housingAllowanceNaira +
                        selectedStaff.transportAllowanceNaira,
                      activeCountry.currencySymbol,
                    )}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: 15 Standardized HR Process Workbenches (HR-04..HR-18) */}
        {activeTab === 'processes' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <form
              onSubmit={handleCreateProcessCase}
              className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4"
            >
              <div className="flex items-center gap-2">
                <Plus className="h-4 w-4 text-primary" />
                <h2 className="text-sm font-bold text-foreground">
                  Log HR Process Record
                </h2>
              </div>
              <div>
                <Label className="text-xs font-semibold">
                  HR Workbench (15 Modules)
                </Label>
                <Select
                  value={selectedProcess}
                  onValueChange={setSelectedProcess}
                >
                  <SelectTrigger aria-label="Select HR process" className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {HR_15_PROCESSES.map((proc) => (
                      <SelectItem key={proc} value={proc}>
                        {proc}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="hr-summary" className="text-xs font-semibold">
                  Action / Request Summary *
                </Label>
                <Input
                  id="hr-summary"
                  placeholder="e.g., Promotion to Senior Accountant Grade 12"
                  value={caseSummary}
                  onChange={(e) => setCaseSummary(e.target.value)}
                  className="mt-1 h-9 text-xs"
                />
              </div>
              <Button type="submit" size="sm" className="w-full">
                Submit HR Workbench Entry
              </Button>
            </form>

            <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
              <h2 className="text-sm font-bold text-foreground">
                Active HR Workflow Queue
              </h2>
              <div className="space-y-3">
                {processCases.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col gap-3 rounded-xl border border-border/70 bg-background p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-1 text-xs">
                      <div className="flex items-center gap-2">
                        <StatusBadge label={item.processName} tone="info" />
                        <span className="font-bold text-foreground">
                          {item.staffName}
                        </span>
                        <StatusBadge
                          label={item.status}
                          tone={
                            item.status === 'Approved' ? 'success' : 'warning'
                          }
                        />
                      </div>
                      <p className="text-muted-foreground">{item.summary}</p>
                    </div>
                    {item.status === 'Pending Review' && (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handleApproveCase(item.id)}
                      >
                        <CheckCircle2 className="me-1.5 h-3.5 w-3.5" />
                        Approve Request
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Statutory Deduction Bands (HR-21) */}
        {activeTab === 'statutory' && (
          <form
            onSubmit={handleSaveStatutory}
            className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4"
          >
            <div>
              <h2 className="text-sm font-bold text-foreground">
                Statutory Deduction Rates &amp; Tax Bands
              </h2>
              <p className="text-xs text-muted-foreground">
                Configure cooperative-wide pension, PAYE income tax, and National Housing Fund percentages applied to every monthly payroll run.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <Label htmlFor="emp-pen" className="text-xs font-semibold">
                  Employee Pension (%)
                </Label>
                <Input
                  id="emp-pen"
                  type="number"
                  step="0.5"
                  value={employeePensionPct}
                  onChange={(e) => setEmployeePensionPct(e.target.value)}
                  className="mt-1 h-9 font-mono text-xs"
                />
              </div>
              <div>
                <Label htmlFor="empr-pen" className="text-xs font-semibold">
                  Employer Pension (%)
                </Label>
                <Input
                  id="empr-pen"
                  type="number"
                  step="0.5"
                  value={employerPensionPct}
                  onChange={(e) => setEmployerPensionPct(e.target.value)}
                  className="mt-1 h-9 font-mono text-xs"
                />
              </div>
              <div>
                <Label htmlFor="paye-pct" className="text-xs font-semibold">
                  PAYE Effective Band (%)
                </Label>
                <Input
                  id="paye-pct"
                  type="number"
                  step="0.5"
                  value={payeEffectivePct}
                  onChange={(e) => setPayeEffectivePct(e.target.value)}
                  className="mt-1 h-9 font-mono text-xs"
                />
              </div>
              <div>
                <Label htmlFor="nhf-pct" className="text-xs font-semibold">
                  NHF Contribution (%)
                </Label>
                <Input
                  id="nhf-pct"
                  type="number"
                  step="0.5"
                  value={nhfPct}
                  onChange={(e) => setNhfPct(e.target.value)}
                  className="mt-1 h-9 font-mono text-xs"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <Button type="submit" size="sm">
                Save Statutory Bands
              </Button>
            </div>
          </form>
        )}

        {/* Tab 4: Staff Loans & Departmental Budgets (HR-22..HR-24) */}
        {activeTab === 'staff-loans' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <form
              onSubmit={handleCreateStaffLoan}
              className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4"
            >
              <div className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-primary" />
                <h2 className="text-sm font-bold text-foreground">
                  Issue Staff Salary Loan
                </h2>
              </div>
              <div>
                <Label htmlFor="sl-amt" className="text-xs font-semibold">
                  Loan Principal ({activeCountry.currencySymbol})
                </Label>
                <Input
                  id="sl-amt"
                  type="number"
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(e.target.value)}
                  className="mt-1 h-9 font-mono text-xs"
                />
              </div>
              <div>
                <Label htmlFor="sl-tenure" className="text-xs font-semibold">
                  Repayment Tenure (Months)
                </Label>
                <Input
                  id="sl-tenure"
                  type="number"
                  value={loanTenure}
                  onChange={(e) => setLoanTenure(e.target.value)}
                  className="mt-1 h-9 font-mono text-xs"
                />
              </div>
              <Button type="submit" size="sm" className="w-full">
                Approve Staff Loan &amp; Schedule
              </Button>
            </form>

            <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
              <h2 className="text-sm font-bold text-foreground">
                Active Staff Loan Payroll Deduction Schedules
              </h2>
              <div className="space-y-3">
                {staffLoans.map((loan) => (
                  <div
                    key={loan.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/70 bg-background p-4 text-xs"
                  >
                    <div>
                      <span className="font-bold text-foreground">
                        {loan.staffName}
                      </span>
                      <p className="text-muted-foreground">
                        Principal:{' '}
                        {formatCurrency(
                          loan.principalNaira,
                          activeCountry.currencySymbol,
                        )}{' '}
                        · {loan.tenureMonths} months · Monthly Deduction:{' '}
                        <span className="font-mono font-semibold text-foreground">
                          {formatCurrency(
                            loan.monthlyDeductionNaira,
                            activeCountry.currencySymbol,
                          )}
                        </span>
                      </p>
                    </div>
                    <StatusBadge label={loan.status} tone="success" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </RequirePermission>
  );
}
