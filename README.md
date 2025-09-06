# TonRally Firebase App

This is a Next.js application for TonRally, a platform to reward users with TON cryptocurrency and track their rankings on a leaderboard.

## Features

- **User Authentication**: Sign in with Google or Email/Password.
- **TON Wallet Integration**: Users can connect their TON wallet using TON Connect.
- **Leaderboard**: A public leaderboard of users ranked by points.
- **User Profiles**: View your profile, transaction history, and manage your TON wallet.
- **Admin Panel**: Super admins can send TON payouts to users and manage user points.

## Project Setup

This project uses Next.js, Firebase (Authentication, Firestore, App Hosting), and TON blockchain integration.

### 1. Firebase Project

1.  Create a new Firebase project in the [Firebase Console](https://console.firebase.google.com/).
2.  Add a new Web App to your project. Copy the Firebase configuration object.
3.  Enable **Authentication** with **Google** and **Email/Password** providers.
4.  In Authentication settings, add your hosting domains to the list of **Authorized domains** (e.g., `your-app-id.web.app`, `localhost:9002`).
5.  Set up **Firestore**. Create a database and start in **production mode**. The required security rules are in `firestore.rules`.
6.  Set up **App Hosting** by following the Firebase console instructions. Link it to your GitHub repository.

### 2. Environment Variables

Create a `.env.local` file in the root of the project and add your Firebase configuration and other necessary variables. Use `.env.example` as a template.

**IMPORTANT**: `TON_WALLET_MNEMONIC` is highly sensitive. For production, use a secret manager like Google Secret Manager and grant your App Hosting service account access to it. For local development, you can add it to `.env.local`.

```bash
# Get these from your Firebase project settings
NEXT_PUBLIC_FIREBASE_API_KEY=...
# ... all other NEXT_PUBLIC_FIREBASE variables

# Get these from your Firebase service account JSON
FIREBASE_PROJECT_ID=...
FIREBASE_CLIENT_EMAIL=...
FIREBASE_PRIVATE_KEY=...

# Your TON wallet mnemonic and network
TON_WALLET_MNEMONIC="word1 word2 ... word24"
TON_NETWORK="testnet" # or "mainnet"

# Your app's public URL
NEXT_PUBLIC_APP_URL=http://localhost:9002
```

In `public/tonconnect-manifest.json`, replace `your-app-url.com` with your actual deployed app URL.

### 3. Firestore Setup

1.  Go to the **Firestore Database** section in your Firebase console.
2.  Navigate to the **Rules** tab and paste the contents of `firestore.rules` from this project. Publish the rules.
3.  Go to the **Indexes** tab and create a **composite index** for the `users` collection:
    *   **Collection ID**: `users`
    *   **Fields to index**: `points` (Descending)
    *   **Query scope**: Collection

### 4. Become a Super Admin

To use the admin panel, you need to assign the `super_admin` role to your user account.

1.  Sign up and log in to the application.
2.  Go to the Firebase Console -> Firestore Database.
3.  Navigate to the `users` collection and find your user document (identified by your UID).
4.  Edit the document to add a new field: `role` with the string value `super_admin`.

### 5. Install Dependencies and Run

```bash
npm install
npm run dev
```

The application will be available at `http://localhost:9002`.

### 6. Deployment

This app is configured for Firebase App Hosting.

1. Push your code to the GitHub repository linked to your App Hosting backend.
2. Firebase App Hosting will automatically build and deploy your application.
3. For production, ensure your sensitive environment variables (like `FIREBASE_PRIVATE_KEY` and `TON_WALLET_MNEMONIC`) are stored in Google Secret Manager and not committed to your repository. Grant the service account associated with your App Hosting backend the "Secret Manager Secret Accessor" role.
