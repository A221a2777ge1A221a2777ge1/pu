import { ProtectedPage } from '@/components/protected-page';
import AdminClientPage from './admin-client-page';

export default function AdminPage() {
  return (
    <ProtectedPage requiredRole="super_admin">
      <h1 className="text-3xl font-bold font-headline mb-6">Admin Panel</h1>
      <AdminClientPage />
    </ProtectedPage>
  );
}
