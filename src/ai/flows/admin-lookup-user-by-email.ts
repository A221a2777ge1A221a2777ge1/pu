'use server';
/**
 * @fileOverview A flow for looking up a user's UID by their email address.
 *
 * - adminLookupUserByEmail - A function that handles the user lookup process.
 * - AdminLookupUserByEmailInput - The input type for the adminLookupUserByEmail function.
 * - AdminLookupUserByEmailOutput - The return type for the adminLookupUserByEmail function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { findUserByEmail } from "@/firebase/admin-helpers";

const AdminLookupUserByEmailInputSchema = z.object({
  email: z.string().describe('The email address of the user to lookup.'),
});
export type AdminLookupUserByEmailInput = z.infer<typeof AdminLookupUserByEmailInputSchema>;

const AdminLookupUserByEmailOutputSchema = z.object({
  uid: z.string().describe('The UID of the user with the given email address.'),
});
export type AdminLookupUserByEmailOutput = z.infer<typeof AdminLookupUserByEmailOutputSchema>;

export async function adminLookupUserByEmail(input: AdminLookupUserByEmailInput): Promise<AdminLookupUserByEmailOutput> {
  return adminLookupUserByEmailFlow(input);
}

const adminLookupUserByEmailFlow = ai.defineFlow(
  {
    name: 'adminLookupUserByEmailFlow',
    inputSchema: AdminLookupUserByEmailInputSchema,
    outputSchema: AdminLookupUserByEmailOutputSchema,
  },
  async input => {
    const user = await findUserByEmail(input.email);

    if (!user) {
      throw new Error(`No user found with email: ${input.email}`);
    }

    return { uid: user.uid };
  }
);
