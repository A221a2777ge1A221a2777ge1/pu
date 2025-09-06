# **App Name**: TonRally

## Core Features:

- User Profile: Allows users to connect their TON wallet using TON Connect, view their account information, and see their transaction history.
- Leaderboard: Displays a global leaderboard of users, ranked by their points.
- Admin Payout: Super admins can initiate TON payouts to users by specifying the recipient's UID and the amount of TON to send.
- Admin Points Management: Super admins can adjust user points to influence their leaderboard ranking.
- TON Payout Processing: A Cloud Function securely transfers TON to users and updates transaction records.
- Email lookup Tool: Allows admins to input an email address and get the corresponding user ID to perform actions as payout or update the number of points.
- User Onboarding: If a user does not exist, automatically create the required document.

## Style Guidelines:

- Primary color: Rich cyan (#42bcd4) for a modern and trustworthy feel.
- Background color: Light cyan (#e0f4f8), desaturated and bright to provide a clean backdrop.
- Accent color: Complementary purple (#9f63ff) for interactive elements and highlights.
- Body and headline font: 'Inter', a grotesque-style sans-serif with a modern, neutral look, suitable for both headlines and body text.
- Code font: 'Source Code Pro' for displaying code snippets.
- Use a set of minimalist icons related to TON and user profiles.
- Use subtle transitions and loading animations to enhance UX.