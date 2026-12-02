import type { Metadata } from 'next';
import { HrPayrollScreen } from '@/features/hr-payroll/components/hr-payroll-screen';

export const metadata: Metadata = {
  title: 'Staff Directory, Monthly Payroll Run & Naira Payslips | Coopatrix',
  description:
    'Cooperative staff directory, statutory Pension and PAYE tax deductions, monthly payroll processing, and printable Naira payslips.',
};

export default function HrPayrollPage() {
  return <HrPayrollScreen />;
}
