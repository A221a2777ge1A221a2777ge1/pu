'use client';

import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '@/hooks/use-auth';
import { adminCreatePayout, adminSetPoints } from '@/lib/actions';
import { adminLookupUserByEmail } from '@/ai/flows/admin-lookup-user-by-email';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { collection, onSnapshot, orderBy, query, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase/client';
import { useEffect } from 'react';
import type { Transaction } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';
import { Search } from 'lucide-react';

const payoutSchema = z.object({
  uid: z.string().min(1, 'UID is required.'),
  amountTon: z.coerce.number().positive('Amount must be positive.'),
});

const pointsSchema = z.object({
  uid: z.string().min(1, 'UID is required.'),
  delta: z.coerce.number().refine(n => n !== 0, 'Delta cannot be zero.'),
});

const emailLookupSchema = z.object({
  email: z.string().email('Invalid email address.'),
});

function PayoutForm() {
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();
  const payoutForm = useForm<z.infer<typeof payoutSchema>>({
    resolver: zodResolver(payoutSchema),
    defaultValues: { uid: '', amountTon: 0.1 },
  });
  const emailForm = useForm<z.infer<typeof emailLookupSchema>>({
    resolver: zodResolver(emailLookupSchema),
    defaultValues: { email: '' },
  });

  const onPayoutSubmit = (values: z.infer<typeof payoutSchema>) => {
    startTransition(async () => {
      try {
        const result = await adminCreatePayout(values);
        toast({ title: 'Success', description: `Payout successful. Tx: ${result.txHash}` });
        payoutForm.reset();
      } catch (error) {
        toast({ title: 'Error', description: (error as Error).message, variant: 'destructive' });
      }
    });
  };
  
  const onEmailLookup = (form: 'payout' | 'points', setUid: (uid: string) => void) => async (values: z.infer<typeof emailLookupSchema>) => {
    startTransition(async () => {
        try {
            const result = await adminLookupUserByEmail({ email: values.email });
            if (result.uid) {
                setUid(result.uid);
                toast({ title: "User Found", description: `UID: ${result.uid}`});
            } else {
                toast({ title: "Not Found", description: "No user found with that email.", variant: "destructive" });
            }
        } catch(error) {
            toast({ title: "Lookup Failed", description: (error as Error).message, variant: "destructive" });
        }
    });
  }

  return (
    <div className="space-y-6">
       <Card>
        <CardHeader>
            <CardTitle>Lookup User by Email</CardTitle>
            <CardDescription>Find a user's UID to use in the forms below.</CardDescription>
        </CardHeader>
        <CardContent>
             <Form {...emailForm}>
                <form onSubmit={emailForm.handleSubmit(onEmailLookup('payout', (uid) => payoutForm.setValue('uid', uid)))} className="flex gap-2 items-end">
                     <FormField
                        control={emailForm.control}
                        name="email"
                        render={({ field }) => (
                            <FormItem className="flex-grow">
                                <FormLabel>Email Address</FormLabel>
                                <FormControl>
                                    <Input placeholder="user@example.com" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <Button type="submit" disabled={isPending}><Search className="mr-2 h-4 w-4"/> Find</Button>
                </form>
             </Form>
        </CardContent>
       </Card>
      
       <Card>
        <CardHeader>
            <CardTitle>Send TON Payout</CardTitle>
            <CardDescription>This will create a transaction and send TON from the hot wallet.</CardDescription>
        </CardHeader>
        <CardContent>
            <Form {...payoutForm}>
                <form onSubmit={payoutForm.handleSubmit(onPayoutSubmit)} className="space-y-4">
                    <FormField control={payoutForm.control} name="uid" render={({ field }) => (
                        <FormItem><FormLabel>Recipient UID</FormLabel><FormControl><Input placeholder="User ID" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={payoutForm.control} name="amountTon" render={({ field }) => (
                        <FormItem><FormLabel>Amount (TON)</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <Button type="submit" disabled={isPending}>Send Payout</Button>
                </form>
            </Form>
        </CardContent>
       </Card>
    </div>
  );
}

function PointsForm() {
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();
    const pointsForm = useForm<z.infer<typeof pointsSchema>>({
        resolver: zodResolver(pointsSchema),
        defaultValues: { uid: '' },
    });

    const onPointsSubmit = (values: z.infer<typeof pointsSchema>) => {
        startTransition(async () => {
            try {
                await adminSetPoints(values);
                toast({ title: 'Success', description: `Points updated for user ${values.uid}` });
                pointsForm.reset();
            } catch (error) {
                toast({ title: 'Error', description: (error as Error).message, variant: 'destructive' });
            }
        });
    };

  return (
    <Card>
        <CardHeader>
            <CardTitle>Update User Points</CardTitle>
            <CardDescription>Add or remove points from a user. Use a negative value to subtract.</CardDescription>
        </CardHeader>
        <CardContent>
            <Form {...pointsForm}>
                <form onSubmit={pointsForm.handleSubmit(onPointsSubmit)} className="space-y-4">
                    <FormField control={pointsForm.control} name="uid" render={({ field }) => (
                        <FormItem><FormLabel>User UID</FormLabel><FormControl><Input placeholder="User ID" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={pointsForm.control} name="delta" render={({ field }) => (
                        <FormItem><FormLabel>Points Delta</FormLabel><FormControl><Input type="number" placeholder="e.g., 100 or -50" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <Button type="submit" disabled={isPending}>Update Points</Button>
                </form>
            </Form>
        </CardContent>
    </Card>
  );
}

function TransactionsList() {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        const q = query(collection(db, 'transactions'), orderBy('createdAt', 'desc'), limit(20));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const txs: Transaction[] = snapshot.docs.map(doc => ({ 
                id: doc.id,
                ...doc.data(),
                createdAt: doc.data().createdAt.toDate(),
            } as unknown as Transaction));
            setTransactions(txs);
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    const getStatusBadgeVariant = (status: Transaction['status']) => {
        return status === 'sent' ? 'default' : status === 'pending' ? 'secondary' : 'destructive';
    };

    return (
         <Card>
            <CardHeader>
                <CardTitle>Recent Transactions</CardTitle>
                <CardDescription>The last 20 transactions across all users.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>User ID</TableHead>
                            <TableHead>Amount (TON)</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Tx Hash / Error</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? Array.from({length: 5}).map((_, i) => <TableRow key={i}><TableCell colSpan={5}><Skeleton className="h-8 w-full"/></TableCell></TableRow>)
                        : transactions.map(tx => (
                            <TableRow key={tx.id}>
                                <TableCell className="font-mono text-xs" title={tx.uid}>{tx.uid.substring(0, 10)}...</TableCell>
                                <TableCell>{tx.amountTon}</TableCell>
                                <TableCell><Badge variant={getStatusBadgeVariant(tx.status)}>{tx.status}</Badge></TableCell>
                                <TableCell>{formatDistanceToNow(tx.createdAt, { addSuffix: true })}</TableCell>
                                <TableCell className="font-mono text-xs max-w-[150px] truncate" title={tx.txHash || tx.error}>{tx.txHash || tx.error || '-'}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}


export default function AdminClientPage() {
  const { auth } = useAuth();
  
  useEffect(() => {
    auth.currentUser?.getIdToken().then(token => {
      (window as any).__FIREBASE_AUTH_TOKEN__ = token;
    })
  }, [auth.currentUser]);
  
  return (
    <Tabs defaultValue="payouts">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="payouts">Payouts</TabsTrigger>
        <TabsTrigger value="points">Points</TabsTrigger>
        <TabsTrigger value="transactions">Transactions</TabsTrigger>
      </TabsList>
      <TabsContent value="payouts" className="mt-6">
        <PayoutForm />
      </TabsContent>
      <TabsContent value="points" className="mt-6">
        <PointsForm />
      </TabsContent>
      <TabsContent value="transactions" className="mt-6">
        <TransactionsList />
      </TabsContent>
    </Tabs>
  );
}
