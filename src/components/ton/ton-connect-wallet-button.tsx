'use client';

import { useTonConnectUI, useTonWallet, TonConnectButton as TCButton } from '@tonconnect/ui-react';
import { useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { updateUserTonAddress } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { toUserFriendlyAddress } from '@ton/core';
import { Button } from '../ui/button';

export function TonConnectWalletButton() {
  const [tonConnectUI] = useTonConnectUI();
  const tonWallet = useTonWallet();
  const { userData } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    const handleConnection = async () => {
      if (tonWallet && userData) {
        // use toUserFriendlyAddress to get the address in the format the user expects
        const friendlyAddress = toUserFriendlyAddress(tonWallet.account.address);
        if (userData.tonAddress !== friendlyAddress) {
          try {
            await updateUserTonAddress(friendlyAddress);
            toast({
              title: "Wallet Connected",
              description: "Your TON wallet address has been saved to your profile.",
            });
          } catch (error) {
            toast({
              title: "Error",
              description: "Failed to save wallet address. Please try again.",
              variant: "destructive",
            });
          }
        }
      }
    };

    handleConnection();

  }, [tonWallet, userData, toast]);
  
  const handleDisconnect = async () => {
    if (!tonConnectUI.connected) return;
    
    try {
        await tonConnectUI.disconnect();
        await updateUserTonAddress(null);
        toast({
            title: "Wallet Disconnected",
            description: "Your TON wallet has been disconnected from your profile.",
        });
    } catch (error) {
        toast({
            title: "Error",
            description: "Failed to disconnect wallet. Please try again.",
            variant: "destructive",
        });
    }
  };


  return (
    <div className="flex items-center gap-4">
        <TCButton />
        {tonConnectUI.connected && <Button variant="outline" onClick={handleDisconnect}>Disconnect</Button>}
    </div>
    )
}
