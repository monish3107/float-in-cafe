# Float-In Cafe Website

A pool-themed website and Firebase-powered owner manager (`/admin`) for **Float-In Cafe (फ्लोट-इन कैफे)**, ready to run locally or deploy on **Vercel Free**.

## Features
- **Immersive Poolside Design**: Deep navy & bright orange palette, animated water caustics, wave dividers, subtle tactile grain, surfacing headlines, click water-ripple buttons, trailing desktop cursor, branded preloader, and optional synthesized pool ambience audio (off by default).
- **100% Vegetarian Menu with Spice Tags**: All 15 categories and 60+ items with green veg marks, `Mild` / `Medium` / `Spicy` indicators, **Spicy Picks** toggle, live search, category tabs, clear pizza crust size legends (`6"/8"` Regular · `10"/12"` Large Sharing), and Single/Double scoop legends.
- **Filterable Gallery & Lightbox**: Filter real café photos by `All`, `Interior`, `Food & Drinks`, `Exterior`, and `Menu Boards` (all 6 real printed menu boards included) with drag-to-scroll on desktop and keyboard-accessible lightbox zoom.
- **WhatsApp Inquiry Button**: Add your WhatsApp number (with country code, e.g. `9198XXXXXXXX`) inside `/admin` → **Business Info** to enable one-tap WhatsApp chat buttons in Find Us and the bottom-right corner (hidden until configured).
- **Firebase Admin Panel (`/admin`)**: Google Sign-In restricted strictly in `firestore.rules` to verified owner email (`monksays3@gmail.com`). Edits save directly to Firebase Firestore — no paid server or database plan required.

---

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the dev server:
   ```bash
   npm run dev
   ```
3. Open:
   - Public website: `http://localhost:3000`
   - Owner manager: `http://localhost:3000/admin`

*(No `GEMINI_API_KEY` or server password environment variable is needed.)*

---

## Firebase Setup Guide

This project is already wired to Firebase via `firebase-applet-config.json` (project ID `gen-lang-client-0431942553`, database ID `ai-studio-floatincafe-0e4295fe-b97c-4919-8c51-037a1e0f9cc8`) and hardened rules in `firestore.rules`.

### A. Using the Existing Configured Firebase Project (Fastest)
1. **Authorize your domains for Google Sign-In:**
   - Open [Firebase Console](https://console.firebase.google.com/) → select project **`gen-lang-client-0431942553`**.
   - Go to **Authentication → Settings → Authorized domains**.
   - Confirm `localhost` is listed, and click **Add domain** to add your Vercel domain (for example, `float-in-cafe.vercel.app`).
2. **Sign in to `/admin`:**
   - Visit `/admin` locally or on your Vercel URL.
   - Click **Sign in with Google** using **`monksays3@gmail.com`**.
   - Make any edit (or click **Sync to Cloud**) to create your initial `siteConfig/main` document in Firestore.
3. **Add extra owner emails (optional):**
   - In `firestore.rules`, update `isBootstrapOwner()` — OR add a document in Firestore under `admins/{userUid}` with `{ uid, email, role: "admin", createdAt: <timestamp> }`.
   - Whenever you edit `firestore.rules`, lint and redeploy rules:
     ```bash
     npx eslint firestore.rules
     firebase deploy --only firestore:rules
     ```

### B. Connecting Your Own Brand-New Firebase Project (Optional)
1. Go to [Firebase Console](https://console.firebase.google.com/) and click **Add project** (Spark free plan is enough).
2. **Enable Google Authentication:**
   - Go to **Build → Authentication → Get started → Sign-in method**.
   - Enable **Google**, set a support email, and save.
   - Under **Settings → Authorized domains**, add `localhost` and your production domain (e.g. `float-in-cafe.vercel.app`).
3. **Create a Firestore Database:**
   - Go to **Build → Firestore Database → Create database**.
   - Choose a region close to your visitors (e.g. `asia-south1` for India) and start in **production mode**.
4. **Register a Web App & Copy Config:**
   - Go to **Project Settings → General → Your apps → Add app (`</>`)**.
   - Copy the config values into `firebase-applet-config.json`:
     ```json
     {
       "projectId": "YOUR_PROJECT_ID",
       "appId": "YOUR_APP_ID",
       "apiKey": "YOUR_API_KEY",
       "authDomain": "YOUR_PROJECT_ID.firebaseapp.com",
       "firestoreDatabaseId": "(default)",
       "storageBucket": "YOUR_PROJECT_ID.firebasestorage.app",
       "messagingSenderId": "YOUR_SENDER_ID",
       "measurementId": "",
       "oAuthClientId": "",
       "recaptchaSiteKey": ""
     }
     ```
5. **Update the Owner Email:**
   - In both `src/lib/firebase.ts` (`BOOTSTRAP_OWNER_EMAIL`) and `firestore.rules` (`isBootstrapOwner()`), change `'monksays3@gmail.com'` to your own verified Google account email.
6. **Deploy Security Rules:**
   - Install Firebase CLI (`npm install -g firebase-tools`), run `firebase login`, `firebase use YOUR_PROJECT_ID`, and deploy `firestore.rules`:
     ```bash
     firebase deploy --only firestore:rules
     ```
   - Alternatively, paste the contents of `firestore.rules` directly into **Firebase Console → Firestore Database → Rules → Publish**.

---

## Deploying on Vercel Free
1. Push this repository to GitHub (keep `vercel.json` in the root folder so `/admin` rewrites to `index.html`).
2. In Vercel, import the repo using the **Vite** framework preset:
   - Build command: `npm run build`
   - Output directory: `dist`
3. Deploy — then make sure your `.vercel.app` domain is added to **Firebase Console → Authentication → Settings → Authorized domains** so Google Sign-In works on `/admin`.
4. Before keeping your public site live, delete `public/float-in-cafe-codebase.zip` if present.

## Security Notes
- Never commit `.env` or private service account keys.
- Review and harden `firestore.rules` before sharing your site broadly. Run `npx eslint firestore.rules` after any rules edit.
