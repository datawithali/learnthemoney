# FinWise Prototype

Mobile-first prototype for a transaction-triggered financial literacy intervention app.

## What this prototype includes

- Mobile-first dashboard with a discipline score, spending behavior trends, confidence thresholds, and teachable-moment cards.
- Simulated transaction-triggered literacy-gap detection using mock data only.
- 30-60 second micro-learning content library indexed by topic, trigger type, difficulty, and user situation tags.
- Deterministic local coaching chat that responds to financial behavior keywords without requiring an external AI API.
- Impact screen showing closed-loop behavior tracking over 7, 14, 30, and 90 days.
- Educational disclaimers. The prototype does not provide financial, legal, or mental-health advice.

## Tech stack

- React
- Vite
- TypeScript
- Tailwind CSS
- Express
- Wouter
- TanStack Query

## Run locally

```bash
npm install
npm run dev
```

Then open the local URL shown in your terminal, usually:

```text
http://localhost:5000
```

## Build for production

```bash
npm run build
npm start
```

## Important files

- `client/src/pages/Dashboard.tsx` — main mobile dashboard and teachable-moment UI.
- `client/src/pages/Lessons.tsx` — micro-learning content library.
- `client/src/pages/Coach.tsx` — local simulated coaching assistant.
- `client/src/pages/Impact.tsx` — closed-loop behavior tracking screen.
- `client/src/lib/mockData.ts` — mock transactions, literacy gaps, lessons, trends, impact windows, and scoring logic.
- `client/src/lib/coach.ts` — deterministic coaching response rules.
- `client/src/index.css` — theme, layout, mobile app shell, and visual styling.

## GitHub upload

Create a new GitHub repository, then from this folder run:

```bash
git init
git add .
git commit -m "Add FinWise prototype"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
git push -u origin main
```

This repository intentionally uses mock data only. Do not commit real transaction exports or private financial data.
