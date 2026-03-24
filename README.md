# GradMate — AI Graduate School Assistant

GradMate automates graduate school research, scholarship discovery, and application preparation.
Students enter their academic profile once, then get matched graduate programs, eligible scholarships,
personalized application timelines, and AI-generated SOP/CV drafts — all in one place.

**Live URL:** https://gradmate-s5r2ggkjeq-uc.a.run.app
**Repo:** https://github.com/patt-rick/gradmate

---

## Prerequisites

- Node.js 20+
- A Firebase project (Firestore + Authentication enabled)
- An Anthropic API key (for SOP/CV generation)
- A SendGrid account (for deadline reminder emails)

---

## Local Setup

```bash
git clone https://github.com/patt-rick/gradmate
cd gradmate
npm install
cp .env.example .env.local   # then fill in your values (see below)
npm run dev                  # http://localhost:3000
```

---

## Environment Variables

Create `.env.local` with the following keys:

```bash
# Firebase — client-side (get from Firebase Console → Project Settings → Your apps)
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

# Firebase — server-side admin SDK (paste the full JSON as a single string)
FIREBASE_SERVICE_ACCOUNT_KEY=

# Anthropic — get from https://console.anthropic.com
ANTHROPIC_API_KEY=

# SendGrid — get from https://app.sendgrid.com/settings/api_keys
SENDGRID_API_KEY=
SENDGRID_FROM_EMAIL=

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Admin — any secret string; protects /api/admin/refresh
ADMIN_SECRET=
```

---

## Running Tests

```bash
npm run test          # Jest unit tests
npm run test:e2e      # Playwright E2E tests (requires a running dev server)
```

---

## Build & Deploy

```bash
npm run build         # production build
docker build -t gradmate .
```

The app is deployed on Google Cloud Run. See `Dockerfile` and `deploy-info.json` for details.
