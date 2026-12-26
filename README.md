# VS SUCCESS — VISHWAJEET MAHESHWARI

A complete, lightweight, responsive bilingual (Hindi/English) typing-learning website built with pure static HTML, CSS, and modular JavaScript — ready to run on Windows localhost and publish on **GitHub Pages**.

## Features Included

- **Main Typing Mission** (`1, 3, 5, 10, 15 min`, Easy/Normal/Hard, **12 Languages** with RTL Arabic and IME composition support for Hindi/Chinese/Japanese/Korean)
- **Strict Wall-Clock Timer** — pauses/background tabs cannot extend the deadline; freezes WPM, accuracy, and score immediately on completion or timeout
- **Animated Worlds** — Space, Jungle, Neon City, Ocean (respects `prefers-reduced-motion` and manual Reduced Motion setting)
- **Game Modes** — Typing, Paheli Riddles, Adventure Story (3 worlds), Brain Quiz, Boss Battle (unlocks at Level 2)
- **Rewards & Economy** — Daily Missions (3 goals + streak bonus), Badges (`Typing Master`, `Riddle King`, `Brain Champion`, `Story Explorer`, `Boss Champion`), Diamond Shop (avatars), exact accuracy rules (`≤50% = 0💎`, `>50% = 1💎`, `≥75% = 2💎`, `≥90% = 3💎`, other wins `= 3💎`), shared cap of **5 reward events/day**
- **Local Login & Sign Up (Mobile Number & Email ID)** + **Manage Profile** (Create, Select, Edit, Exit) — salted SHA-256 hashing in browser `localStorage` with isolated progress per profile
- **Learning Class** — Visual keyboard with F/J bumps & finger guidance, Home/Top/Bottom row, Words, Sentences, Fluency continuous drills, case modes, 60s Word Sprint, Speed Training Lab, Typing Arcade (Word Catch, safe Code Sprint, Weak Keys), and Session History & 60s Key Practice
- **Practice Hub** — Typing (Accuracy Gate, Rhythm Trainer, Punctuation Lab, Lab History), Learn (Local Rule-Based Tutor, Speaking, Listening, Grammar Coach, Smart Revision, Travel, Conversation, Finger Training), Play (30s Race, Same-device 2P Battle, Local Ranking, Reward Shop), Progress (Printable Achievement Certificate, Language Quest)
- **Language Quest** — 12 languages, 3 groups (Greetings, Everyday Words, Useful Sentences), speech playback, typing check, word matching, 8-question spaced-review Smart Practice
- **Learning Studio & Accessibility** — Local Tutor, Report, 2P Battle, opt-in Voice Mic Practice, Larger Text, High Contrast, Reduced Motion, Reading Labels, Escape closes modals
- **Translator & Dictionary** — Instant offline English/Hindi lookup + optional online MyMemory translation (with privacy warning before sending) + mic dictation
- **Daily Typing History** — Independent daily maxima (Score, WPM, Accuracy), interactive SVG chart (7 / 30 / All days), daily records table
- **Free ₹0 vs Proposed Premium ₹49/month** — clearly labeled local interest/demo panel (no payments collected)

> **Note:** As requested, Motivation and Smart Coach side pages are not included. `js/motivation-languages.js` is preserved strictly as shared language vocabulary data.

## Project Structure

- `index.html`, `styles.css`, `game-icon.ico`
- `js/languages.js`, `js/motivation-languages.js`, `js/story-paths.js`
- `js/profiles.js`, `js/rewards.js`, `js/diamonds.js`, `js/plans.js`, `js/voice-labels.js`
- `js/daily-history.js`, `js/typing-insights.js`, `js/learning.js`, `js/speed-trainer.js`, `js/typing-arcade.js`
- `js/language-quest.js`, `js/practice-hub.js`, `js/learning-studio.js`, `js/dictionary.js`, `js/app.js`

## Running Locally on Windows

1. Open the `vs-success` folder (containing `index.html`).
2. You can double-click `index.html`, OR run a local server for full microphone/speech support:
   - Python: `python -m http.server 8000` → open `http://localhost:8000`
   - Node: `npx serve .`
   - VS Code: install **Live Server** extension → click **Go Live**

## GitHub Pages पर Publish करने के चरण

1. GitHub पर नया **public repository** बनाएँ (जैसे `vs-success`).
2. `vs-success` फ़ोल्डर की सभी फ़ाइलें (`index.html`, `styles.css`, `game-icon.ico`, `README.md`, और पूरा `js/` फ़ोल्डर) repository के **root** में upload करें। *(ZIP फ़ाइल अकेले upload न करें।)*
3. Repository में **Settings → Pages** खोलें।
4. **Build and deployment → Source:** `Deploy from a branch` चुनें।
5. Branch: **`main`**, Folder: **`/ (root)`** → **Save** क्लिक करें।
6. 1–2 मिनट में Settings → Pages पर आपका live public URL दिख जाएगा।

## Honest Current Limitations

Because this is a static browser-only site (no backend server connected yet):
- **Login / Sign Up & Profiles** are stored in browser `localStorage` only (no real SMS/email OTP, no cross-device sync). Opening `file://` vs `http://localhost` vs GitHub Pages creates separate storage buckets.
- **Global Leaderboard / Live Multiplayer** are not active; rankings and 2-Player Battle are local to this device/browser.
- **Online Translation** uses the public `MyMemory` API only when you explicitly click it (sends entered text; subject to rate limits).
- **Speech Synthesis & Microphone Recognition** depend on your browser/OS voices and permissions (best in Chrome/Edge over `localhost` or HTTPS). Online speech recognition may be used by the browser vendor.
- **Premium ₹49/month** is a local demo interest toggle only — no payments are processed.

## Future Multi-Device Backend Plan (Phase 2)

To enable real mobile OTP login, email verification, cloud sync, and global leaderboards:
1. **Recommended Stack:** **Supabase** or **Firebase** (Auth for Email + Phone OTP, Postgres/Firestore for profiles & daily history, Row-Level Security).
2. **Estimated Hosting Costs:** GitHub Pages/Vercel free tier (₹0) + Supabase/Firebase free tiers for early student usage; SMS OTP costs apply per provider beyond free quotas.
3. **Security Requirements:** Never place secret API keys in client-side JS; use server-side verification for rewards, payments (e.g., Razorpay test/live), and global leaderboard writes.
