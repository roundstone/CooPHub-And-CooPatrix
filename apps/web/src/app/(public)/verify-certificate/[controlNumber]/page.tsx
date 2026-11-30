import type { Metadata } from 'next';
import { PublicCertificateVerifyScreen } from '@/features/certification/components/public-certificate-verify-screen';

export const metadata: Metadata = {
  title: 'Verify Cooperative Registration Certificate | CooPHuB Public Trust',
  description:
    'Verify the authenticity of any cooperative registration certificate online by control number or QR code.',
};

export default async function VerifyCertificatePage({
  params,
}: {
  params: Promise<{ controlNumber: string }>;
}) {
  const { controlNumber } = await params;
  return <PublicCertificateVerifyScreen initialControlNumber={controlNumber} />;
}
