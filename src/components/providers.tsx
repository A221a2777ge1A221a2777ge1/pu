'use client';

import { AuthProvider } from '@/components/auth/auth-provider';
import { TonConnectProvider } from '@/components/ton/ton-connect-provider';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <TonConnectProvider>
      <AuthProvider>{children}</AuthProvider>
    </TonConnectProvider>
  );
}
