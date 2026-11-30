import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';
import { registrationApplicationSchema } from '@/features/registration/schemas/registration.schema';
import { RegistrationQueueScreen } from '@/features/registration/components/registration-queue-screen';
import { CertificationRegistryScreen } from '@/features/certification/components/certification-registry-screen';
import { PublicCertificateVerifyScreen } from '@/features/certification/components/public-certificate-verify-screen';

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
  }),
  usePathname: () => '/coophub/registration',
}));

describe('Kaduna Demo Chunk B — Registration, Two-Tier Approval & Official QR Certificate', () => {
  beforeEach(() => {
    useKadunaDemoStore.getState().resetKadunaDemo();
  });

  it('validates cooperative registration application schema including minimum 3 pre-registration promoter meetings', () => {
    const validPayload = {
      proposedName:
        'Gabasawa Modern Irrigation & Grain Marketing Cooperative Society Ltd',
      alternateName:
        'Unguwan Sarki Agro-Allied & Multipurpose Cooperative Society Ltd',
      cooperativeType: 'Agricultural & Produce Cooperative' as const,
      lgaId: 'NG-KD-NORTH',
      wardId: 'WRD-KDN-03',
      registeredAddress:
        'No. 14 Independence Way, Gabasawa / Unguwan Sarki, Kaduna North',
      foundingMaleMembers: 42,
      foundingFemaleMembers: 54,
      preRegistrationMeetingsHeld: 3,
      ordinaryShareParValueNaira: 1000,
      subscribedShareCapitalNaira: 9600000,
      primaryBankName: 'First Bank of Nigeria Limited',
      accountNumber: '2041982301',
      presidentName: 'Alhaji Sanusi Abdulkadir',
      presidentPhone: '+234 803 550 1928',
      presidentNin: '49182736451',
      secretaryName: 'Hajiya Maryam Usman',
      secretaryPhone: '+234 806 312 8841',
      treasurerName: 'Mr. Bitrus Danjuma',
      treasurerPhone: '+234 802 664 1190',
      byelawsAttached: true,
      promoterMinutesAttached: true,
      feasibilityPlanAttached: true,
      treasuryBankCertificateAttached: true,
    };

    expect(registrationApplicationSchema.safeParse(validPayload).success).toBe(
      true,
    );

    const invalidMeetings = {
      ...validPayload,
      preRegistrationMeetingsHeld: 1,
    };
    expect(
      registrationApplicationSchema.safeParse(invalidMeetings).success,
    ).toBe(false);
  });

  it('advances an application from Pending Area Officer Review -> Area Officer Endorsed -> State Director Approved with Certificate Issued', () => {
    // Sabon Tasha Artisans starts at 'Submitted — Pending Area Officer Review'
    const targetId = 'COOP-NG-KD-2026-0004';
    const initial = useKadunaDemoStore
      .getState()
      .cooperatives.find((c) => c.id === targetId);
    expect(initial?.registrationStage).toBe(
      'Submitted — Pending Area Officer Review',
    );

    // Step 1: Area Officer Endorses
    useKadunaDemoStore
      .getState()
      .updateRegistrationStage(
        targetId,
        'Area Officer Endorsed — Pending State Director Approval',
        'Mrs. Grace Auta (Area Officer, Chikun LGA)',
        'Promoter meetings and share capital deposit verified.',
      );

    const afterEndorse = useKadunaDemoStore
      .getState()
      .cooperatives.find((c) => c.id === targetId);
    expect(afterEndorse?.registrationStage).toBe(
      'Area Officer Endorsed — Pending State Director Approval',
    );
    expect(afterEndorse?.areaOfficerReviewer).toContain('Mrs. Grace Auta');

    // Step 2: State Director Approves & Certificate Issued
    useKadunaDemoStore
      .getState()
      .updateRegistrationStage(
        targetId,
        'Approved & Certificate Issued',
        'Alhaji Suleiman Abdulkadir (Director of Cooperatives, Kaduna State)',
        'Approved under the Kaduna State Cooperative Societies Law.',
      );

    const afterApprove = useKadunaDemoStore
      .getState()
      .cooperatives.find((c) => c.id === targetId);
    expect(afterApprove?.registrationStage).toBe(
      'Approved & Certificate Issued',
    );
    expect(afterApprove?.certificateControlNumber).toBe(
      'CERT-NG-KD-2026-00145',
    );
    expect(afterApprove?.certificateIssuedAt).toBeDefined();
  });

  it('renders RegistrationQueueScreen and CertificationRegistryScreen with ceremonial QR certificate details', () => {
    render(<RegistrationQueueScreen />);
    expect(
      screen.getByText(
        /Cooperative Registration & Two-Tier Approval Workbench/i,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getAllByText(
        /Zazzau Sunrise Multipurpose Cooperative Society Ltd/i,
      ).length,
    ).toBeGreaterThan(0);

    render(<CertificationRegistryScreen />);
    expect(
      screen.getByText(
        /Cooperative Registration Certificates & QR Verification Registry/i,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getAllByText(/CERT-NG-KD-2026-00142/i).length,
    ).toBeGreaterThan(0);
  });

  it('verifies a certificate online on PublicCertificateVerifyScreen by Control Number and shows warning for unknown numbers', () => {
    render(
      <PublicCertificateVerifyScreen initialControlNumber="CERT-NG-KD-2026-00142" />,
    );

    expect(
      screen.getByText(
        /VERIFIED AUTHENTIC COOPERATIVE REGISTRATION CERTIFICATE/i,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Zazzau Sunrise Multipurpose Cooperative Society Ltd/i),
    ).toBeInTheDocument();

    const input = screen.getByLabelText(
      /Certificate Control Number or Registration Number/i,
    );
    fireEvent.change(input, { target: { value: 'CERT-INVALID-99999' } });
    fireEvent.click(
      screen.getByRole('button', { name: /Verify Certificate/i }),
    );

    expect(
      screen.getByText(/No Matching Certificate Found/i),
    ).toBeInTheDocument();
  });
});
