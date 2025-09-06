import { ProtectedPage } from '@/components/protected-page';
import ProfileClientPage from './profile-client-page';

export default function ProfilePage() {
  return (
    <ProtectedPage>
      <ProfileClientPage />
    </ProtectedPage>
  );
}
