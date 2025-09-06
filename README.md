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
2.  Add a new Web App to your project and copy the Firebase configuration object. You will use these values for your environment variables.
3.  Enable **Authentication** with **Google** and **Email/Password** providers.
4.  In Authentication settings, add your hosting domains to the list of **Authorized domains** (e.g., `your-app-id.web.app`, `localhost:9002`).
5.  Set up **Firestore**. Create a database and start in **production mode**.
6.  Set up **App Hosting** by following the Firebase console instructions. Link it to your GitHub repository.

### 2. Local Development Environment

For running the app locally, create a `.env.local` file in the root of the project. Use the Firebase config from Step 1.

**IMPORTANT**: `TON_WALLET_MNEMONIC` is highly sensitive. For local development, you can add it to `.env.local`, but do not commit this file.

```bash
# Get these from your Firebase project settings
NEXT_PUBLIC_FIREBASE_API_KEY=...
# ... all other NEXT_PUBLIC_FIREBASE variables

# Get these from your Firebase service account JSON
FIREBASE_PROJECT_ID=...
FIREBASE_CLIENT_EMAIL=...
# Ensure the private key is formatted correctly (e.g., enclose in quotes)
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"

# Your TON wallet mnemonic and network
TON_WALLET_MNEMONIC="word1 word2 ... word24"
TON_NETWORK="testnet" # or "mainnet"

# Your app's public URL for local development
NEXT_PUBLIC_APP_URL=http://localhost:9002
```

In `public/tonconnect-manifest.json`, ensure the `url` field points to your `NEXT_PUBLIC_APP_URL` for local testing.

### 3. Firestore Setup

1.  Go to the **Firestore Database** section in your Firebase console.
2.  Navigate to the **Rules** tab and paste the contents of `firestore.rules` from this project. Publish the rules.
3.  Go to the **Indexes** tab and create a **composite index** for the `users` collection:
    *   **Collection ID**: `users`
    *   **Fields to index**: `points` (Descending)
    *   **Query scope**: Collection

### 4. Install Dependencies and Run

```bash
npm install
npm run dev
```

The application will be available at `http://localhost:9002`.

---

## Going Live (Deployment)

This app is configured for Firebase App Hosting. Here are the key steps to deploy it to production.

### 1. Production Environment Variables

For production, do not use a `.env.local` file. Instead, store your secrets in a secret manager like **Google Secret Manager**.

1.  **Store Secrets**: Add your sensitive environment variables (`FIREBASE_PRIVATE_KEY` and `TON_WALLET_MNEMONIC`) as secrets in Google Secret Manager.
2.  **Grant Access**: Grant the service account associated with your App Hosting backend the **"Secret Manager Secret Accessor"** IAM role. This allows your deployed app to access the secrets.
3.  **Configure App Hosting**: In the Firebase console for App Hosting, link these secrets to your backend.
4.  Set `NEXT_PUBLIC_APP_URL` to your live app's public URL (e.g., `https://your-app-id.web.app`).

### 2. Update Manifest URL

In `public/tonconnect-manifest.json`, replace the development URL with your **actual deployed app URL**.

```json
{
  "url": "https://your-app-id.web.app",
  "name": "TonRally",
  "iconUrl": "https://your-app-id.web.app/icon.png"
}
```

### 3. Become a Super Admin on Live

To use the admin panel on your live site, you need to assign the `super_admin` role to your user account.

1.  Sign up and log in to your live application.
2.  Go to the Firebase Console -> Firestore Database.
3.  Navigate to the `users` collection and find your user document (identified by your UID).
4.  Edit the document to add a new field: `role` with the string value `super_admin`.

### 4. Deploy

Push your code to the GitHub repository linked to your App Hosting backend. Firebase App Hosting will automatically build and deploy your application.
