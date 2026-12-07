'use client';

import * as React from 'react';
import { UserPlus } from 'lucide-react';
import { toast } from 'sonner';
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
import { formatCurrency } from '@/lib/utils/formatters';
import type {
  KadunaStaffPayrollRecord,
  PayrollStatutoryConfig,
} from '@/stores/use-kaduna-demo-store';

interface AddStaffPayrollFormProps {
  statutoryConfig: PayrollStatutoryConfig;
  currencySymbol: string;
  onAddStaff: (payload: {
    fullName: string;
    roleTitle: string;
    department: string;
    bankName: string;
    accountNumberMasked: string;
    basicSalaryNaira: number;
    housingAllowanceNaira: number;
    transportAllowanceNaira: number;
    coopThriftDeductionNaira: number;
  }) => KadunaStaffPayrollRecord;
  onAdded: (staffId: string) => void;
  onCancel: () => void;
}

const DEPARTMENTS = [
  'Executive & Governance',
  'SACCO Credit & Operations',
  'Finance & Audit',
  'Agro-Processing & Field Ops',
  'Member Services & Registry',
];

export function AddStaffPayrollForm({
  statutoryConfig,
  currencySymbol,
  onAddStaff,
  onAdded,
  onCancel,
}: AddStaffPayrollFormProps) {
  const [fullName, setFullName] = React.useState('');
  const [roleTitle, setRoleTitle] = React.useState('Credit & Field Officer');
  const [department, setDepartment] = React.useState(DEPARTMENTS[1]);
  const [bankName, setBankName] = React.useState('First Bank of Nigeria');
  const [accountNumber, setAccountNumber] = React.useState('3091827450');
  const [basicSalary, setBasicSalary] = React.useState('180000');
  const [housingAllowance, setHousingAllowance] = React.useState('60000');
  const [transportAllowance, setTransportAllowance] = React.useState('40000');
  const [thriftDeduction, setThriftDeduction] = React.useState('20000');

  const basicNum = Math.max(0, Number(basicSalary) || 0);
  const gross =
    basicNum +
    Math.max(0, Number(housingAllowance) || 0) +
    Math.max(0, Number(transportAllowance) || 0);
  const estPension = Math.round(
    basicNum * (statutoryConfig.employeePensionPercent / 100),
  );
  const estPaye = Math.round(gross * (statutoryConfig.payeTaxPercent / 100));
  const estNet = Math.max(
    0,
    gross - estPension - estPaye - Math.max(0, Number(thriftDeduction) || 0),
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      toast.error('Enter the staff member full name.');
      return;
    }
    const created = onAddStaff({
      fullName,
      roleTitle,
      department,
      bankName,
      accountNumberMasked: `•••• ${accountNumber.slice(-4) || '0000'}`,
      basicSalaryNaira: basicNum,
      housingAllowanceNaira: Math.max(0, Number(housingAllowance) || 0),
      transportAllowanceNaira: Math.max(0, Number(transportAllowance) || 0),
      coopThriftDeductionNaira: Math.max(0, Number(thriftDeduction) || 0),
    });
    toast.success(
      `Added ${created.fullName} (${created.staffNumber}) to payroll schedule.`,
    );
    onAdded(created.id);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-primary/30 bg-primary/5 p-5 text-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-primary">
            Staff Payroll Onboarding
          </span>
          <h2 className="text-sm font-bold text-foreground">
            Add Employee &amp; Configure Salary Scheme
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            Est. Net Pay: {formatCurrency(estNet, currencySymbol, 0)}
          </span>
          <Button type="button" variant="outline" size="sm" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="space-y-1">
          <Label htmlFor="stf-name" className="text-xs font-semibold">
            Full Name *
          </Label>
          <Input
            id="stf-name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g. Malam Yusuf Garba"
            className="h-9 bg-card text-xs"
            required
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="stf-role" className="text-xs font-semibold">
            Role Title *
          </Label>
          <Input
            id="stf-role"
            value={roleTitle}
            onChange={(e) => setRoleTitle(e.target.value)}
            className="h-9 bg-card text-xs"
            required
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs font-semibold">Department *</Label>
          <Select value={department} onValueChange={setDepartment}>
            <SelectTrigger aria-label="Staff department" className="h-9 bg-card text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DEPARTMENTS.map((d) => (
                <SelectItem key={d} value={d}>
                  {d}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1">
          <Label htmlFor="stf-basic" className="text-xs font-semibold">
            Basic Salary ({currencySymbol}) *
          </Label>
          <Input
            id="stf-basic"
            type="number"
            min={0}
            value={basicSalary}
            onChange={(e) => setBasicSalary(e.target.value)}
            className="h-9 bg-card font-mono text-xs"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="stf-housing" className="text-xs font-semibold">
            Housing Allowance ({currencySymbol})
          </Label>
          <Input
            id="stf-housing"
            type="number"
            min={0}
            value={housingAllowance}
            onChange={(e) => setHousingAllowance(e.target.value)}
            className="h-9 bg-card font-mono text-xs"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="stf-transport" className="text-xs font-semibold">
            Transport Allowance ({currencySymbol})
          </Label>
          <Input
            id="stf-transport"
            type="number"
            min={0}
            value={transportAllowance}
            onChange={(e) => setTransportAllowance(e.target.value)}
            className="h-9 bg-card font-mono text-xs"
          />
        </div>

        <div className="space-y-1">
          <Label htmlFor="stf-thrift" className="text-xs font-semibold">
            Coop Thrift Check-Off ({currencySymbol})
          </Label>
          <Input
            id="stf-thrift"
            type="number"
            min={0}
            value={thriftDeduction}
            onChange={(e) => setThriftDeduction(e.target.value)}
            className="h-9 bg-card font-mono text-xs"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="stf-bank" className="text-xs font-semibold">
            Settlement Bank
          </Label>
          <Input
            id="stf-bank"
            value={bankName}
            onChange={(e) => setBankName(e.target.value)}
            className="h-9 bg-card text-xs"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="stf-acct" className="text-xs font-semibold">
            Account Number
          </Label>
          <Input
            id="stf-acct"
            value={accountNumber}
            onChange={(e) => setAccountNumber(e.target.value)}
            className="h-9 bg-card font-mono text-xs"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" size="sm">
          <UserPlus className="me-1.5 h-3.5 w-3.5" />
          Add Staff to Payroll
        </Button>
      </div>
    </form>
  );
}
