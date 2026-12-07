'use client';

import * as React from 'react';
import { toast } from 'sonner';
import {
  OtpAuthorisationModal,
  type PrintableArtifactMetadata,
  PrintableDocumentModal,
} from '@/components/shared';
import { formatCurrency } from '@/lib/utils/formatters';
import type { KadunaLoanRecord } from '@/stores/use-kaduna-demo-store';

interface LoanModalsProps {
  loanDocumentArtifact: PrintableArtifactMetadata | null;
  printModalOpen: boolean;
  onPrintOpenChange: (open: boolean) => void;
  selectedLoan: KadunaLoanRecord | null;
  disburseOtpOpen: boolean;
  onDisburseOtpOpenChange: (open: boolean) => void;
  currencySymbol: string;
  onAdvanceLoanStatus: (
    loanId: string,
    nextStatus: KadunaLoanRecord['status'],
  ) => void;
}

export function LoanModals({
  loanDocumentArtifact,
  printModalOpen,
  onPrintOpenChange,
  selectedLoan,
  disburseOtpOpen,
  onDisburseOtpOpenChange,
  currencySymbol,
  onAdvanceLoanStatus,
}: LoanModalsProps) {
  return (
    <>
      {loanDocumentArtifact && (
        <PrintableDocumentModal
          open={printModalOpen}
          onOpenChange={onPrintOpenChange}
          artifact={loanDocumentArtifact}
        />
      )}

      {selectedLoan && (
        <OtpAuthorisationModal
          open={disburseOtpOpen}
          onOpenChange={onDisburseOtpOpenChange}
          title="Authorize Loan Principal EFT Disbursement"
          recipientDescription="SACCO Manager / Treasurer (+234 803 ••• 0520)"
          actionLabel={`Verify OTP & Disburse ${formatCurrency(selectedLoan.netDisbursedNaira ?? selectedLoan.principalAmountNaira, currencySymbol, 0)}`}
          onAuthorised={() => {
            onAdvanceLoanStatus(selectedLoan.id, 'Disbursed & Active');
            toast.success(
              `2FA OTP verified. Disbursed ${formatCurrency(selectedLoan.netDisbursedNaira ?? selectedLoan.principalAmountNaira, currencySymbol, 0)} net (${formatCurrency(selectedLoan.principalAmountNaira, currencySymbol, 0)} principal) for ${selectedLoan.loanNumber}.`,
            );
          }}
        />
      )}
    </>
  );
}
