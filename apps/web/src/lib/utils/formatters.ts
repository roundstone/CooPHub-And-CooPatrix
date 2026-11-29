import { differenceInDays, differenceInHours, format, parseISO } from 'date-fns';
import type { SemanticStatusTone } from '@/types';

/**
 * Formats a numeric amount using the active country's currency symbol and tabular numerals.
 * Never hardcodes "₦" — defaults to NGN (₦) only when no symbol is passed.
 */
export function formatCurrency(
  amount: number | null | undefined,
  currencySymbol = '₦',
  decimals = 2,
): string {
  const safeAmount = typeof amount === 'number' && !Number.isNaN(amount) ? amount : 0;
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safeAmount);
  return `${currencySymbol} ${formatted}`;
}

/**
 * Formats integer counts with thousands separators.
 */
export function formatCount(count: number | null | undefined): string {
  const safeCount = typeof count === 'number' && !Number.isNaN(count) ? count : 0;
  return new Intl.NumberFormat('en-US').format(safeCount);
}

/**
 * Formats an ISO date string consistently across tables and certificates.
 */
export function formatDisplayDate(
  isoDate: string | Date | null | undefined,
  pattern = 'dd MMM yyyy',
): string {
  if (!isoDate) return '—';
  try {
    const parsed = typeof isoDate === 'string' ? parseISO(isoDate) : isoDate;
    return format(parsed, pattern);
  } catch {
    return String(isoDate);
  }
}

/**
 * Calculates Turnaround Time (TAT) or Governance due-date countdown metrics.
 * Spec Ref: Section 5.5 (TAT escalation) & Section 5.6 (Governance countdowns)
 */
export interface CountdownStatus {
  daysRemaining: number;
  hoursRemaining: number;
  isOverdue: boolean;
  isDueSoon: boolean;
  label: string;
  tone: SemanticStatusTone;
}

export function calculateCountdown(
  dueDateIso: string,
  dueSoonThresholdDays = 30,
  referenceNow: Date = new Date(),
): CountdownStatus {
  const target = parseISO(dueDateIso);
  const daysRemaining = differenceInDays(target, referenceNow);
  const hoursRemaining = differenceInHours(target, referenceNow) % 24;

  if (daysRemaining < 0) {
    const overdueDays = Math.abs(daysRemaining);
    return {
      daysRemaining,
      hoursRemaining,
      isOverdue: true,
      isDueSoon: false,
      label: `${overdueDays}d overdue`,
      tone: 'danger',
    };
  }

  if (daysRemaining <= dueSoonThresholdDays) {
    return {
      daysRemaining,
      hoursRemaining,
      isOverdue: false,
      isDueSoon: true,
      label: `${daysRemaining}d ${Math.max(0, hoursRemaining)}h left`,
      tone: 'warning',
    };
  }

  return {
    daysRemaining,
    hoursRemaining,
    isOverdue: false,
    isDueSoon: false,
    label: `${daysRemaining}d remaining`,
    tone: 'success',
  };
}

/**
 * Generates deterministic unique alphanumeric control or membership numbers.
 * Spec Ref: Section 5.2 (Certificates), Section 5.4 (Disbursements), Section 6.3 (Membership)
 */
export function generateSequentialIdentifier(params: {
  prefix: 'CERT' | 'DSB' | 'MB' | 'SAV' | 'LN' | 'APP';
  countryCode?: string;
  unitOrBranchCode: string;
  genderCode?: 'M' | 'F' | 'C';
  year?: number;
  sequence: number;
}): string {
  const {
    prefix,
    countryCode = 'NG',
    unitOrBranchCode,
    genderCode,
    year = 2026,
    sequence,
  } = params;
  const paddedSeq = String(sequence).padStart(5, '0');
  const cleanUnit = unitOrBranchCode.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (genderCode) {
    return `${prefix}-${cleanUnit}-${genderCode}-${year}-${paddedSeq}`;
  }
  return `${prefix}-${countryCode}-${cleanUnit}-${year}-${paddedSeq}`;
}

/**
 * Pluralizes a dynamic country address hierarchy label cleanly
 * (e.g., "County" -> "Counties", "Sub-County" -> "Sub-Counties", "State" -> "States", "LGA" -> "LGAs").
 */
export function pluralizeAddressLabel(label: string): string {
  const trimmed = label.trim();
  if (!trimmed) return '';
  if (/[^aeiou]y$/i.test(trimmed)) {
    return `${trimmed.slice(0, -1)}ies`;
  }
  if (/(s|x|z|ch|sh)$/i.test(trimmed)) {
    return `${trimmed}es`;
  }
  return `${trimmed}s`;
}
