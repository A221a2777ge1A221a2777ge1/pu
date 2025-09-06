import { adminDb } from './admin';

export async function findUserByEmail(email: string) {
  try {
    const userSnapshot = await adminDb.collection('users').where('email', '==', email).limit(1).get();
    if (userSnapshot.empty) {
      return null;
    }
    const userDoc = userSnapshot.docs[0];
    return { ...userDoc.data(), uid: userDoc.id };
  } catch (error) {
    console.error(`Error finding user by email ${email}:`, error);
    throw new Error('Failed to search for user by email.');
  }
}
