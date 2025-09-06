import type { Timestamp } from 'firebase/firestore';

export interface User {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  tonAddress?: string;
  points: number;
  totalEarnedTon?: number;
  role?: 'super_admin' | 'user';
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Transaction {
  id: string;
  uid: string;
  type: 'payout' | 'award';
  amountTon: number;
  status: 'pending' | 'sent' | 'failed';
  txHash?: string;
  error?: string;
  createdBy: string; // admin uid
  createdAt: Timestamp;
}
