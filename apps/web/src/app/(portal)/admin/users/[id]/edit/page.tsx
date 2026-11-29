import { UserFormScreen } from '@/features/shared-admin';

export default async function AdminEditUserPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <UserFormScreen userId={id} />;
}
