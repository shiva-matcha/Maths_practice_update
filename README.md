# Interest.Master — SI & CI Daily Drills

**Practice Simple Interest and Compound Interest for SSC CGL, IBPS PO, RRB NTPC, UPSC.**

---

## Files

```
interest-master/
├── index.html    ← Entry point (open this in browser)
├── style.css     ← Full design system (Swiss Brutalist)
├── app.js        ← All app logic, math engine, state machine
└── README.md     ← This file
```

---

## Local Usage

Just open `index.html` in any modern browser. No build step, no server needed.

---

## Hosting on the Web

### Option A — Netlify (Recommended, Free)
1. Go to [netlify.com](https://netlify.com) and sign up
2. Drag-and-drop the `interest-master/` folder onto the Netlify deploy zone
3. Your site is live instantly at a `*.netlify.app` URL
4. Custom domain: Settings → Domain Management → Add custom domain

### Option B — GitHub Pages (Free)
1. Create a new GitHub repository
2. Upload all 3 files (`index.html`, `style.css`, `app.js`)
3. Settings → Pages → Source: `main` branch, `/ (root)`
4. Live at `https://yourusername.github.io/repo-name`

### Option C — Vercel (Free)
1. Go to [vercel.com](https://vercel.com) and sign up
2. Click "New Project" → Import from GitHub or drag & drop
3. No configuration needed — auto-detected as static site
4. Live at `*.vercel.app`

### Option D — Any Web Host (cPanel, etc.)
Upload all 3 files to your `public_html` folder via FTP/FileManager.

---

## Features

- **4 Difficulty Tiers**: Easy, Medium, Exam, Extreme
- **2 Modes**: Simple Interest (SI) and Compound Interest (CI)
- **Math Engine**: Exam-accurate calculations to 2 decimal places
- **MCQ Mode**: 4-option questions for Exam/Extreme difficulty
- **Text Input Mode**: Free-entry with ±0.5 tolerance for Easy/Medium
- **Per-Question Timer**: Tracks how long each question takes
- **Streaks & Accuracy**: Live streak counter and accuracy %
- **Leaderboard**: Saved locally via localStorage (per device)
- **Motivational Quotes**: Rotating SSC/Banking exam quotes
- **Responsive**: Works on desktop and mobile

---

## Math Reference

**Simple Interest (SI)**
```
SI = P × ΣR / 100
```
Where ΣR = sum of all yearly rates.

**Compound Interest (CI)**
```
A = P × Π(1 + Rₙ/100)
CI = A − P
```
Where each year may have a different rate Rₙ.

All answers rounded to 2 decimal places using epsilon-safe rounding.

---

## Design System

- **Fonts**: Archivo Black (headings), IBM Plex Sans (body), JetBrains Mono (numbers)
- **Colors**: Saffron Orange `#EA580C`, Deep Indigo `#1E1B4B`, Warm Paper `#F6F4EE`
- **Style**: Swiss Brutalist — hard box shadows, 2px ink borders, no rounded corners on cards
- **Background**: Subtle 40px grid pattern on warm paper

---

© 2025 Interest.Master — Sharpen your edge daily.
