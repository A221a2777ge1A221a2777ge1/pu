'use server';

import { adminAuth, adminDb } from './firebase/admin';
import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import { headers } from 'next/headers';
import { Address, toNano, TonClient, WalletContractV4, internal } from '@ton/ton';
import { mnemonicToWalletKey } from '@ton/crypto';
import type { User, Transaction } from './types';

async function getSuperAdmin() {
  const headersList = headers();
  const idToken = headersList.get('Authorization')?.split('Bearer ')[1];

  if (!idToken) {
    throw new Error('Authentication token not found.');
  }

  try {
    const decodedToken = await adminAuth.verifyIdToken(idToken);
    const userDoc = await adminDb.collection('users').doc(decodedToken.uid).get();
    if (!userDoc.exists || userDoc.data()?.role !== 'super_admin') {
      throw new Error('Caller is not a super admin.');
    }
    return userDoc.data() as User;
  } catch (error) {
    throw new Error('Authentication failed or user is not a super admin.');
  }
}

export async function adminSetPoints({ uid, delta }: { uid: string; delta: number }) {
  const admin = await getSuperAdmin();

  if (!uid || typeof delta !== 'number') {
    throw new Error('Invalid input: UID and a numeric delta are required.');
  }

  const userRef = adminDb.collection('users').doc(uid);
  await userRef.update({
    points: FieldValue.increment(delta),
    updatedAt: FieldValue.serverTimestamp(),
  });

  return { success: true, message: `Successfully updated points for user ${uid}.` };
}

export async function adminCreatePayout({ uid, amountTon }: { uid: string; amountTon: number }) {
  const admin = await getSuperAdmin();

  if (!uid || typeof amountTon !== 'number' || amountTon <= 0) {
    throw new Error('Invalid input: UID and a positive amount are required.');
  }

  const userRef = adminDb.collection('users').doc(uid);
  const userDoc = await userRef.get();

  if (!userDoc.exists) {
    throw new Error('Recipient user not found.');
  }
  const userData = userDoc.data() as User;

  if (!userData.tonAddress) {
    throw new Error('Recipient does not have a TON wallet address connected.');
  }

  const transactionRef = adminDb.collection('transactions').doc();
  const pendingTx: Omit<Transaction, 'id'> = {
    uid,
    type: 'payout',
    amountTon,
    status: 'pending',
    createdBy: admin.uid,
    createdAt: Timestamp.now(),
  };
  await transactionRef.set(pendingTx);

  try {
    const { txHash } = await sendTon(userData.tonAddress, amountTon);
    
    await transactionRef.update({ status: 'sent', txHash });
    await userRef.update({ totalEarnedTon: FieldValue.increment(amountTon) });
    
    return { success: true, txHash };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    await transactionRef.update({ status: 'failed', error: errorMessage });
    throw new Error(`Payout failed: ${errorMessage}`);
  }
}

async function sendTon(toAddress: string, amountTon: number) {
  const mnemonic = process.env.TON_WALLET_MNEMONIC;
  const network = process.env.TON_NETWORK;

  if (!mnemonic || !network) {
    throw new Error('Server configuration error: TON wallet or network not set.');
  }

  const client = new TonClient({
    endpoint: `https://toncenter.com/api/v2/jsonRPC`,
    apiKey: process.env.TONCENTER_API_KEY, // Optional: for higher rate limits
  });
  
  const key = await mnemonicToWalletKey(mnemonic.split(' '));
  const wallet = WalletContractV4.create({ publicKey: key.publicKey, workchain: 0 });

  if (!await client.isContractDeployed(wallet.address)) {
    throw new Error('Hot wallet is not deployed.');
  }

  const walletContract = client.open(wallet);
  const seqno = await walletContract.getSeqno();

  const transfer = walletContract.createTransfer({
    seqno,
    secretKey: key.secretKey,
    messages: [
      internal({
        to: Address.parse(toAddress),
        value: toNano(amountTon.toString()),
        body: 'TonRally Payout',
        bounce: false,
      }),
    ],
  });

  await walletContract.send(transfer);
  
  // Wait for transaction to be confirmed
  let currentSeqno = seqno;
  let attempt = 0;
  while (currentSeqno === seqno && attempt < 10) {
    await new Promise(resolve => setTimeout(resolve, 2000)); // wait 2s
    currentSeqno = await walletContract.getSeqno();
    attempt++;
  }
  if (currentSeqno === seqno) {
    throw new Error("Transaction was not confirmed in time.");
  }

  // A more robust way to get txHash would be to query transactions by wallet address
  // but for this implementation, we assume it's processed.
  // In a production app, you'd use a more sophisticated transaction tracking method.
  // For now, we'll construct a likely explorer link.
  const explorerBase = network === 'mainnet' ? 'https://tonscan.org/tx/' : 'https://testnet.tonscan.org/tx/';
  
  // This is not the actual txHash, but a way to let user find it. 
  // A proper solution would be to monitor the blockchain for the transaction.
  return { txHash: `See ${explorerBase} for recent transactions from ${wallet.address.toString()}` };
}

export async function updateUserTonAddress(tonAddress: string | null) {
  const headersList = headers();
  const idToken = headersList.get('Authorization')?.split('Bearer ')[1];

  if (!idToken) throw new Error('Unauthorized');
  
  const decodedToken = await adminAuth.verifyIdToken(idToken);
  const userRef = adminDb.collection('users').doc(decodedToken.uid);

  await userRef.update({
    tonAddress: tonAddress,
    updatedAt: FieldValue.serverTimestamp(),
  });

  return { success: true };
}
