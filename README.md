# Float-In Cafe Website

A custom, pool-themed website and owner management panel (`/admin`) for **Float-In Cafe (फ्लोट-इन कैफे)**.

## Features
- **Immersive Poolside Design**: Deep navy & bright orange palette matching the café's branding, animated water caustics, wave dividers, subtle tactile grain, surfacing headline reveals, custom ripple cursor on desktop, click water-ripple buttons, and optional synthesized pool ambience audio toggle (off by default).
- **Full Verified Menu**: All 15 categories and 60+ items from the supplied menu board photos with live search, interactive category tabs, multi-size pizza pricing (`6"`, `8"`, `10"`, `12"`), and single/double ice-cream scoops.
- **Interactive Experience & Gallery**: Sticky scroll-driven highlights of the upside-down pool ceiling & board games, drag-to-scroll horizontal gallery on desktop, mobile grid, zoomable menu boards, and keyboard-accessible lightbox (`ArrowLeft`, `ArrowRight`, `Escape`).
- **Owner Admin Panel (`/admin`)**: Password-protected editor for sections, copy, logo & photos (magic-byte verified JPG/PNG/WebP uploads), menu catalogue & prices (with flagged items from overlapping menu photos), gallery, reviews, theme colours/fonts, business details, JSON backup/restore, and a live preview pane.
- **Automatic Hiding**: Unsupplied address, phone, opening hours, map embed, social links, and customer reviews remain hidden publicly until added via `/admin`.

## Local Development
1. Install dependencies:
   ```bash
   npm install
   ```
2. Optional: set `ADMIN_PASSWORD` (min 10 characters) in `.env` (see `.env.example`). If left unset, opening `/admin` displays a one-time setup form to create your password.
3. Start the full-stack server:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:3000` for the public website and `http://localhost:3000/admin` for the owner manager.

## Build & Run (Production)
```bash
npm run build
npm start
```
Data and uploaded images persist inside `data/` (`data/site-data.json`, `data/admin-auth.json`, and `data/uploads/`). Before deploying publicly, set a strong `ADMIN_PASSWORD` environment variable.
