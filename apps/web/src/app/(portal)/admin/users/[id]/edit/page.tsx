import { UserFormScreen } from '@/features/shared-admin/components/user-form-screen';

export default async function AdminEditUserPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <UserFormScreen userId={id} />;
}
