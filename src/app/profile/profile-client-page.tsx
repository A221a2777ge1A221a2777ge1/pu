'use client';

import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { TonConnectWalletButton } from '@/components/ton/ton-connect-wallet-button';
import { collection, query, where, orderBy, onSnapshot, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase/client';
import { useEffect, useState } from 'react';
import type { Transaction } from '@/lib/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';
import { Wallet, Award, Coins, Hash } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

function formatAddress(address: string) {
  if (!address) return 'Not Connected';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export default function ProfileClientPage() {
  const { userData } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userData?.uid) return;
    setLoading(true);
    const q = query(
      collection(db, 'transactions'),
      where('uid', '==', userData.uid),
      orderBy('createdAt', 'desc'),
      limit(10)
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const txs: Transaction[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        txs.push({ 
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(),
        } as unknown as Transaction);
      });
      setTransactions(txs);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [userData?.uid]);
  
  const getStatusBadgeVariant = (status: Transaction['status']) => {
    switch (status) {
      case 'sent':
        return 'default';
      case 'pending':
        return 'secondary';
      case 'failed':
        return 'destructive';
      default:
        return 'outline';
    }
  };
  
  const getExplorerLink = (txHash: string) => {
    const network = process.env.NEXT_PUBLIC_TON_NETWORK || 'testnet';
    if (network === 'mainnet') {
      return `https://tonscan.org/tx/${txHash}`;
    }
    return `https://testnet.tonscan.org/tx/${txHash}`;
  };

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>My Profile</CardTitle>
          <CardDescription>View your account details and manage your wallet.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-4">
            <Avatar className="h-20 w-20">
              <AvatarImage src={userData?.photoURL ?? ''} />
              <AvatarFallback className="text-2xl">{userData?.displayName?.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-2xl font-bold">{userData?.displayName}</h2>
              <p className="text-muted-foreground">{userData?.email}</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-background rounded-lg border">
                <div className="flex items-center gap-2 text-muted-foreground"><Award size={16}/> Points</div>
                <div className="text-2xl font-bold text-primary">{userData?.points.toLocaleString()}</div>
            </div>
            <div className="p-4 bg-background rounded-lg border">
                <div className="flex items-center gap-2 text-muted-foreground"><Coins size={16}/> Total Earned</div>
                <div className="text-2xl font-bold text-primary">{userData?.totalEarnedTon?.toFixed(4) ?? 0} TON</div>
            </div>
             <div className="p-4 bg-background rounded-lg border">
                <div className="flex items-center gap-2 text-muted-foreground"><Wallet size={16}/> TON Wallet</div>
                <div className="text-lg font-mono text-primary truncate" title={userData?.tonAddress}>{formatAddress(userData?.tonAddress ?? '')}</div>
            </div>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-2">Connect Wallet</h3>
            <TonConnectWalletButton />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
          <CardDescription>Your last 10 transactions.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Amount (TON)</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Tx Hash</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={5}><Skeleton className="h-8 w-full" /></TableCell>
                  </TableRow>
                ))
              ) : transactions.length > 0 ? (
                transactions.map((tx) => (
                  <TableRow key={tx.id}>
                    <TableCell className="capitalize">{tx.type}</TableCell>
                    <TableCell>{tx.amountTon}</TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadgeVariant(tx.status)}>{tx.status}</Badge>
                    </TableCell>
                    <TableCell title={new Date(tx.createdAt.seconds * 1000).toLocaleString()}>
                      {formatDistanceToNow(new Date(tx.createdAt.seconds * 1000), { addSuffix: true })}
                    </TableCell>
                    <TableCell>
                      {tx.txHash && tx.status === 'sent' ? (
                         !tx.txHash.startsWith("See") ? (
                            <a href={getExplorerLink(tx.txHash)} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center gap-1">
                                <Hash size={14}/> {formatAddress(tx.txHash)}
                            </a>
                        ) : (
                             <span className="text-muted-foreground text-xs">{tx.txHash}</span>
                        )
                      ) : tx.error ? (
                        <span className="text-destructive text-xs" title={tx.error}>Error</span>
                      ) : (
                        '-'
                      )}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground h-24">
                    No transactions found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
