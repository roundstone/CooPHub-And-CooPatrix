'use client';

/**
 * Screen ID: HR-01, HR-18 & HR-20 | Cooperative Staff Directory, Monthly Payroll Run & Printable Naira Payslip
 * - Displays all cooperative staff with Basic Salary, Housing & Transport Allowances, Pension (8%), PAYE Tax,
 *   Cooperative Staff Thrift Check-Off, and Net Pay in Naira (₦)
 * - Monthly Payroll Run execution button for any payroll period (e.g. November 2026 / December 2026)
 * - Right-hand Interactive Naira Payslip Inspector + Printable Official PDF Payslip Modal
 * - RBAC enforced via RequirePermission (hr.manage, payroll.run)
 */

import * as React from 'react';
import Link from 'next/link';
import {
  Banknote,
  Briefcase,
  Building2,
  CheckCircle2,
  FileSpreadsheet,
  Play,
  Printer,
  Search,
  UserPlus,
  Users,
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
  PageHeader,
  type PrintableArtifactMetadata,
  PrintableDocumentModal,
  RequirePermission,
  StatusBadge,
} from '@/components/shared';
import { usePermissions } from '@/lib/permissions/use-permissions';
import { formatCurrency, formatDisplayDate } from '@/lib/utils/formatters';
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import {
  type KadunaStaffPayrollRecord,
  useKadunaDemoStore,
} from '@/stores/use-kaduna-demo-store';
import { toast } from 'sonner';
import { AddStaffPayrollForm } from './add-staff-payroll-form';

export function HrPayrollScreen() {
  const { hasPermission } = usePermissions();
  const canRunPayroll = hasPermission('payroll.run');
  const { activeCountry, activeCooperativeName } = useContextScopeStore();
  const {
    cooperatives,
    goldenCooperativeId,
    payrollMonthLabel,
    staffPayroll,
    payrollStatutoryConfig,
    addStaffPayrollRecord,
    runMonthlyPayroll,
  } = useKadunaDemoStore();

  const activeCoop = React.useMemo(
    () =>
      cooperatives.find((c) => c.id === goldenCooperativeId) || cooperatives[0],
    [cooperatives, goldenCooperativeId],
  );

  const [selectedPeriod, setSelectedPeriod] =
    React.useState<string>(payrollMonthLabel);
  const [selectedStaffId, setSelectedStaffId] = React.useState<string>(
    staffPayroll[0]?.id ?? '',
  );
  const [payslipModalOpen, setPayslipModalOpen] = React.useState(false);
  const [showAddStaffForm, setShowAddStaffForm] = React.useState(false);
  const [staffSearch, setStaffSearch] = React.useState('');
  const [departmentFilter, setDepartmentFilter] = React.useState('ALL');

  const departments = React.useMemo(
    () => Array.from(new Set(staffPayroll.map((s) => s.department))),
    [staffPayroll],
  );
  const filteredStaff = React.useMemo(() => {
    const q = staffSearch.trim().toLowerCase();
    return staffPayroll.filter((s) => {
      if (departmentFilter !== 'ALL' && s.department !== departmentFilter) {
        return false;
      }
      if (!q) return true;
      return (
        s.fullName.toLowerCase().includes(q) ||
        s.staffNumber.toLowerCase().includes(q) ||
        s.roleTitle.toLowerCase().includes(q)
      );
    });
  }, [staffPayroll, staffSearch, departmentFilter]);

  const selectedStaff: KadunaStaffPayrollRecord | undefined = React.useMemo(
    () =>
      staffPayroll.find((s) => s.id === selectedStaffId) || staffPayroll[0],
    [staffPayroll, selectedStaffId],
  );

  const totalGrossPayroll = staffPayroll.reduce(
    (sum, s) =>
      sum + s.basicSalaryNaira + s.housingAllowanceNaira + s.transportAllowanceNaira,
    0,
  );
  const totalStatutoryDeductions = staffPayroll.reduce(
    (sum, s) =>
      sum +
      s.pensionDeductionNaira +
      s.payeTaxDeductionNaira +
      s.coopThriftDeductionNaira,
    0,
  );
  const totalNetDisbursement = staffPayroll.reduce(
    (sum, s) => sum + s.netPayNaira,
    0,
  );

  const handleRunPayroll = () => {
    runMonthlyPayroll(selectedPeriod);
    toast.success(
      `Processed ${selectedPeriod} Monthly Payroll for ${staffPayroll.length} cooperative staff (${formatCurrency(totalNetDisbursement, activeCountry.currencySymbol, 0)} Net EFT Schedule ready).`,
    );
  };

  const payslipArtifact: PrintableArtifactMetadata | null = React.useMemo(() => {
    if (!selectedStaff) return null;
    const gross =
      selectedStaff.basicSalaryNaira +
      selectedStaff.housingAllowanceNaira +
      selectedStaff.transportAllowanceNaira;
    const totalDed =
      selectedStaff.pensionDeductionNaira +
      selectedStaff.payeTaxDeductionNaira +
      selectedStaff.coopThriftDeductionNaira;

    return {
      documentType: 'PAYSLIP',
      title: `OFFICIAL STAFF MONTHLY PAYSLIP — ${payrollMonthLabel.toUpperCase()}`,
      subtitle:
        'Employee Earnings, Statutory Pension/PAYE Tax, Cooperative Thrift Check-Off & Net Bank Remittance',
      serialNumber: `${selectedStaff.staffNumber}-${payrollMonthLabel.replace(/\s+/g, '-').toUpperCase()}`,
      controlNumber: `PAY-${selectedStaff.staffNumber}-2026`,
      recipientName: `${selectedStaff.fullName} (${selectedStaff.roleTitle})`,
      issuedBy: activeCoop?.name ?? activeCooperativeName,
      issuedDate: formatDisplayDate(new Date().toISOString(), 'dd MMMM yyyy'),
      fields: [
        {
          label: 'Staff ID & Department',
          value: `${selectedStaff.staffNumber} · ${selectedStaff.department}`,
        },
        {
          label: 'Payroll Period & Settlement Bank',
          value: `${payrollMonthLabel} · ${selectedStaff.bankName} (${selectedStaff.accountNumberMasked})`,
        },
        {
          label: 'Basic Salary + Allowances (Gross)',
          value: `${formatCurrency(gross, activeCountry.currencySymbol, 2)} (Basic ${formatCurrency(selectedStaff.basicSalaryNaira, activeCountry.currencySymbol, 0)} + Housing/Transport)`,
          isMono: true,
        },
        {
          label: 'Statutory Pension (8%) & PAYE Tax',
          value: `Pension ${formatCurrency(selectedStaff.pensionDeductionNaira, activeCountry.currencySymbol, 0)} · PAYE ${formatCurrency(selectedStaff.payeTaxDeductionNaira, activeCountry.currencySymbol, 0)}`,
          isMono: true,
        },
        {
          label: 'Cooperative Staff Thrift Deduction',
          value: `${formatCurrency(selectedStaff.coopThriftDeductionNaira, activeCountry.currencySymbol, 0)} (Total Deductions: ${formatCurrency(totalDed, activeCountry.currencySymbol, 0)})`,
          isMono: true,
        },
        {
          label: 'Net Salary Paid to Bank Account',
          value: formatCurrency(
            selectedStaff.netPayNaira,
            activeCountry.currencySymbol,
            2,
          ),
          isMono: true,
        },
      ],
      footerSignatoryName: 'Mr. Yohanna Auta',
      footerSignatoryTitle: 'Treasurer & Payroll Authorization Officer',
    };
  }, [
    selectedStaff,
    payrollMonthLabel,
    activeCoop?.name,
    activeCooperativeName,
    activeCountry.currencySymbol,
  ]);

  return (
    <RequirePermission anyPermissions={['hr.manage', 'payroll.run']}>
      <div className="space-y-6" data-screen-id="HR-18">
        <PageHeader
          screenId="HR-18"
          title="Staff Directory, Monthly Payroll Run & Official Naira Payslips"
          description="Manage cooperative employees, compute statutory Pension (8%), PAYE tax, and cooperative thrift deductions, execute monthly payroll batches, and issue printable payslips."
          statusLabel={`Active Cycle: ${payrollMonthLabel}`}
          statusTone="success"
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <Button asChild variant="outline" size="sm">
                <Link href="/coopatrix/hr-payroll/workbenches">
                  Staff 360°, HR Processes &amp; Loans
                </Link>
              </Button>
              <Select
                value={selectedPeriod}
                onValueChange={(val) => setSelectedPeriod(val)}
              >
                <SelectTrigger
                  aria-label="Select Payroll Period"
                  className="h-9 w-44 text-xs"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="October 2026">October 2026</SelectItem>
                  <SelectItem value="November 2026">November 2026</SelectItem>
                  <SelectItem value="December 2026">December 2026</SelectItem>
                </SelectContent>
              </Select>

              {canRunPayroll && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAddStaffForm((prev) => !prev)}
                >
                  <UserPlus className="me-1.5 h-3.5 w-3.5" />
                  {showAddStaffForm ? 'Close Staff Form' : 'Add Staff Member'}
                </Button>
              )}

              {canRunPayroll && (
                <Button type="button" size="sm" onClick={handleRunPayroll}>
                  <Play className="me-1.5 h-3.5 w-3.5" />
                  Run {selectedPeriod} Payroll
                </Button>
              )}
            </div>
          }
        />

        {showAddStaffForm && (
          <AddStaffPayrollForm
            statutoryConfig={payrollStatutoryConfig}
            currencySymbol={activeCountry.currencySymbol}
            onAddStaff={addStaffPayrollRecord}
            onAdded={(id) => {
              setSelectedStaffId(id);
              setShowAddStaffForm(false);
            }}
            onCancel={() => setShowAddStaffForm(false)}
          />
        )}

        {/* 4-Column Payroll Hairline KPI Strip */}
        <section
          aria-label="Monthly Payroll Summary Metrics"
          className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xs"
        >
          <div className="grid grid-cols-1 divide-y divide-border sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
            <div className="p-5">
              <span className="text-xs font-medium text-muted-foreground">
                Active Cooperative Staff
              </span>
              <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-foreground">
                {staffPayroll.length}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Full-time secretariat & field officers
              </p>
            </div>

            <div className="p-5">
              <span className="text-xs font-medium text-muted-foreground">
                Total Monthly Gross Payroll
              </span>
              <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-foreground">
                {formatCurrency(
                  totalGrossPayroll,
                  activeCountry.currencySymbol,
                  0,
                )}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Basic + Housing + Transport Allowances
              </p>
            </div>

            <div className="p-5">
              <span className="text-xs font-medium text-muted-foreground">
                Statutory & Thrift Deductions
              </span>
              <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-foreground">
                {formatCurrency(
                  totalStatutoryDeductions,
                  activeCountry.currencySymbol,
                  0,
                )}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {payrollStatutoryConfig.employeePensionPercent}% Emp. Pension (
                {payrollStatutoryConfig.employerPensionPercent}% Employer) +{' '}
                {payrollStatutoryConfig.payeTaxPercent}% PAYE + Coop Thrift
              </p>
            </div>

            <div className="p-5">
              <span className="text-xs font-medium text-muted-foreground">
                Net Bank EFT Disbursement
              </span>
              <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                {formatCurrency(
                  totalNetDisbursement,
                  activeCountry.currencySymbol,
                  0,
                )}
              </p>
              <div className="mt-1.5">
                <StatusBadge
                  label={`${payrollMonthLabel} Processed`}
                  tone="success"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Main Split Workbench: Left Staff & Payroll Schedule | Right Official Naira Payslip Preview */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left 7 Columns: Staff Payroll Register */}
          <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between border-b border-border/70 pb-3">
              <div>
                <h2 className="text-sm font-semibold text-foreground">
                  Staff Payroll Schedule — {payrollMonthLabel}
                </h2>
                <p className="text-xs text-muted-foreground">
                  Click any employee row to preview and print their official
                  Naira payslip
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 text-xs"
                onClick={() =>
                  toast.success(
                    `Exported ${payrollMonthLabel.replace(/\s+/g, '_')}_Bank_EFT_Schedule.csv`,
                  )
                }
              >
                <FileSpreadsheet className="me-1.5 h-3.5 w-3.5 text-primary" />
                Export Bank EFT CSV
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
              <div className="relative sm:col-span-7">
                <Search className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  value={staffSearch}
                  onChange={(e) => setStaffSearch(e.target.value)}
                  placeholder="Search staff name, ID, or role..."
                  className="h-8 ps-8 text-xs"
                />
              </div>
              <div className="sm:col-span-5">
                <Select
                  value={departmentFilter}
                  onValueChange={setDepartmentFilter}
                >
                  <SelectTrigger aria-label="Filter by Department" className="h-8 text-xs">
                    <SelectValue placeholder="All Departments" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Departments</SelectItem>
                    {departments.map((d) => (
                      <SelectItem key={d} value={d}>
                        {d}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div
              tabIndex={0}
              role="region"
              aria-label="Cooperative Staff Payroll Schedule"
              className="overflow-x-auto"
            >
              <table className="w-full border-collapse text-start text-xs">
                <thead>
                  <tr className="border-b border-border bg-card-subtle/60 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <th className="py-3 ps-3 pe-2 text-start">
                      Employee & Role
                    </th>
                    <th className="px-2.5 py-3 text-end">Gross Earnings</th>
                    <th className="px-2.5 py-3 text-end">Deductions</th>
                    <th className="px-2.5 py-3 text-end">Net Pay</th>
                    <th className="py-3 ps-2 pe-3 text-end">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredStaff.map((staff) => {
                    const gross =
                      staff.basicSalaryNaira +
                      staff.housingAllowanceNaira +
                      staff.transportAllowanceNaira;
                    const ded =
                      staff.pensionDeductionNaira +
                      staff.payeTaxDeductionNaira +
                      staff.coopThriftDeductionNaira;
                    const isSelected = selectedStaff?.id === staff.id;
                    return (
                      <tr
                        key={staff.id}
                        onClick={() => setSelectedStaffId(staff.id)}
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
                          <p className="font-semibold">{staff.fullName}</p>
                          <p className="text-[11px] text-muted-foreground">
                            {staff.roleTitle} ·{' '}
                            <span className="font-mono">
                              {staff.staffNumber}
                            </span>
                          </p>
                        </th>
                        <td className="px-2.5 py-3.5 text-end font-mono tabular-nums">
                          {formatCurrency(
                            gross,
                            activeCountry.currencySymbol,
                            0,
                          )}
                        </td>
                        <td className="px-2.5 py-3.5 text-end font-mono tabular-nums text-destructive">
                          -
                          {formatCurrency(
                            ded,
                            activeCountry.currencySymbol,
                            0,
                          )}
                        </td>
                        <td className="px-2.5 py-3.5 text-end font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-400">
                          {formatCurrency(
                            staff.netPayNaira,
                            activeCountry.currencySymbol,
                            0,
                          )}
                        </td>
                        <td className="py-3.5 ps-2 pe-3 text-end">
                          <StatusBadge
                            label={staff.paymentStatus}
                            tone="success"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right 5 Columns: Live Naira Payslip Breakdown Card */}
          <div className="lg:col-span-5">
            {selectedStaff ? (
              <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-5">
                <div className="flex items-start justify-between gap-2 border-b border-border pb-4">
                  <div>
                    <span className="font-mono text-xs font-bold text-primary">
                      {selectedStaff.staffNumber} · {payrollMonthLabel}
                    </span>
                    <h3 className="mt-1 text-base font-bold text-foreground">
                      {selectedStaff.fullName}
                    </h3>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Briefcase className="h-3.5 w-3.5 text-primary" />
                      {selectedStaff.roleTitle} ({selectedStaff.department})
                    </p>
                  </div>
                  <StatusBadge label="Paid via EFT" tone="success" />
                </div>

                {/* Earnings Breakdown */}
                <div className="space-y-1.5 text-xs">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                    Monthly Earnings
                  </span>
                  <div className="divide-y divide-border rounded-xl border border-border/80 bg-card-subtle/40">
                    <div className="flex justify-between px-3.5 py-2">
                      <span className="text-muted-foreground">
                        Consolidated Basic Salary
                      </span>
                      <span className="font-mono font-semibold text-foreground">
                        {formatCurrency(
                          selectedStaff.basicSalaryNaira,
                          activeCountry.currencySymbol,
                          2,
                        )}
                      </span>
                    </div>
                    <div className="flex justify-between px-3.5 py-2">
                      <span className="text-muted-foreground">
                        Housing Allowance
                      </span>
                      <span className="font-mono font-semibold text-foreground">
                        {formatCurrency(
                          selectedStaff.housingAllowanceNaira,
                          activeCountry.currencySymbol,
                          2,
                        )}
                      </span>
                    </div>
                    <div className="flex justify-between px-3.5 py-2">
                      <span className="text-muted-foreground">
                        Transport & Field Allowance
                      </span>
                      <span className="font-mono font-semibold text-foreground">
                        {formatCurrency(
                          selectedStaff.transportAllowanceNaira,
                          activeCountry.currencySymbol,
                          2,
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Deductions Breakdown */}
                <div className="space-y-1.5 text-xs">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                    Statutory & Cooperative Deductions
                  </span>
                  <div className="divide-y divide-border rounded-xl border border-border/80 bg-card-subtle/40">
                    <div className="flex justify-between px-3.5 py-2">
                      <span className="text-muted-foreground">
                        Employee Pension Contribution (8%)
                      </span>
                      <span className="font-mono font-semibold text-destructive">
                        -
                        {formatCurrency(
                          selectedStaff.pensionDeductionNaira,
                          activeCountry.currencySymbol,
                          2,
                        )}
                      </span>
                    </div>
                    <div className="flex justify-between px-3.5 py-2">
                      <span className="text-muted-foreground">
                        Kaduna State IRS PAYE Tax
                      </span>
                      <span className="font-mono font-semibold text-destructive">
                        -
                        {formatCurrency(
                          selectedStaff.payeTaxDeductionNaira,
                          activeCountry.currencySymbol,
                          2,
                        )}
                      </span>
                    </div>
                    <div className="flex justify-between px-3.5 py-2">
                      <span className="text-muted-foreground">
                        Cooperative Staff Thrift Savings Check-Off
                      </span>
                      <span className="font-mono font-semibold text-destructive">
                        -
                        {formatCurrency(
                          selectedStaff.coopThriftDeductionNaira,
                          activeCountry.currencySymbol,
                          2,
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Net Pay Summary Box */}
                <div className="flex items-center justify-between rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-4">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                      Net Salary Disbursed
                    </span>
                    <p className="text-xs text-muted-foreground">
                      {selectedStaff.bankName} · Acct{' '}
                      <span className="font-mono">
                        {selectedStaff.accountNumberMasked}
                      </span>
                    </p>
                  </div>
                  <p className="font-mono tabular-nums text-xl font-bold text-emerald-800 dark:text-emerald-300">
                    {formatCurrency(
                      selectedStaff.netPayNaira,
                      activeCountry.currencySymbol,
                      2,
                    )}
                  </p>
                </div>

                <Button
                  type="button"
                  onClick={() => setPayslipModalOpen(true)}
                  className="w-full"
                >
                  <Printer className="me-1.5 h-4 w-4" />
                  Print / Download Official Naira Payslip PDF
                </Button>
              </div>
            ) : null}
          </div>
        </div>

        {payslipArtifact && (
          <PrintableDocumentModal
            open={payslipModalOpen}
            onOpenChange={setPayslipModalOpen}
            artifact={payslipArtifact}
          />
        )}
      </div>
    </RequirePermission>
  );
}
