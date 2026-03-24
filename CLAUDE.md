# GradMate — AI Codebase Guide

GradMate is a smart assistant that automates graduate school research, scholarship discovery, and
application preparation. It helps students find programs matching their profile, discover eligible
scholarships, and generate personalized application materials using AI and public data sources.

## PRD Analysis Summary

| Property | Value |
|---|---|
| App Name | gradmate |
| Framework | Next.js (App Router) |
| Hosting | Google Cloud Run |
| Database | Firebase Firestore |
| Auth | Firebase Auth (email + password) |
| Styling | Tailwind CSS + shadcn/ui |
| Complexity | High |
| Email | SendGrid (deadline reminders, scholarship alerts) |

## Unsupported / Stubbed Features

| Feature | Fallback |
|---|---|
| Web scraping for program data | Public free APIs + static seed data |
| Push notifications | Email-only via SendGrid |
| Cloud Scheduler (weekly updates) | Manual trigger API route `/api/admin/refresh` |
| PWA / service worker | Responsive design only |
| LinkedIn OAuth import | Future enhancement — skipped |
| Social OAuth | Firebase Auth email+password only |

## Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router) + TypeScript |
| Styling | Tailwind CSS + shadcn/ui |
| Database | Firebase Firestore |
| Auth | Firebase Auth |
| AI | Claude API (claude-sonnet-4-6) |
| Email | SendGrid |
| Hosting | Google Cloud Run |
| Tests | Playwright (E2E) + Jest (unit) |

## Key Features (Pages)

1. **Landing / Home** — hero, value prop, CTA to sign up
2. **Auth** — sign up / login (Firebase Auth)
3. **Profile Setup** — academic history, test scores, preferences (citizenship, field, budget)
4. **Program Discovery** — search/filter programs by field, country, tuition, ranking
5. **Scholarship Finder** — search scholarships, matched by user profile eligibility
6. **Application Dashboard** — saved programs, timeline, deadlines, reminders
7. **SOP / CV Generator** — AI-assisted drafts with editing and disclaimer
8. **Admin Refresh** (internal) — trigger data refresh via `/api/admin/refresh`

## Data Model (Firestore)

```
users/{uid}
  profile: { gpa, testScores, citizenship, fieldOfStudy, budget, preferences }
  savedPrograms: [programId]
  savedScholarships: [scholarshipId]
  applicationTimeline: [{ programId, deadline, status, reminders }]

programs/{programId}
  name, university, country, field, tuition, ranking
  requirements: { minGPA, gre, gmat, languageTest, prerequisites }
  deadline, applicationUrl, description
  updatedAt

scholarships/{scholarshipId}
  name, fundingBody, country, institution
  amount, coverage
  eligibility: { citizenship[], minGPA, financialNeed, fields[] }
  deadline, applicationUrl, description
  updatedAt
```

## Architecture Rules

- **AI content disclaimer**: All AI-generated SOPs and CVs must include a visible disclaimer:
  "This is an AI-generated draft. Review and personalize before submitting."
- **GDPR compliance**: User data deletion must cascade. Provide data export endpoint.
- **Firestore security rules**: Users can only read/write their own documents. Programs and
  scholarships are publicly readable. Write to programs/scholarships restricted to service account.
- **Weekly data freshness**: Seed data on deploy. Expose `/api/admin/refresh` for manual re-fetch
  from public APIs (e.g., open university datasets, government scholarship portals).
- **Eligibility matching**: Run server-side. Never trust client-computed eligibility.

## Environment Variables

```bash
# Firebase
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
FIREBASE_SERVICE_ACCOUNT_KEY=   # JSON string, server-side only

# Claude AI
ANTHROPIC_API_KEY=

# SendGrid
SENDGRID_API_KEY=
SENDGRID_FROM_EMAIL=

# App
NEXT_PUBLIC_APP_URL=
```

## Project Structure

```
gradmate/
├── app/                        # Next.js App Router
│   ├── (auth)/                 # login, signup pages
│   ├── (app)/                  # protected routes
│   │   ├── dashboard/          # application timeline
│   │   ├── programs/           # program discovery + detail
│   │   ├── scholarships/       # scholarship finder + detail
│   │   ├── profile/            # user profile setup
│   │   └── generate/           # SOP/CV generator
│   ├── api/
│   │   ├── programs/           # search + filter
│   │   ├── scholarships/       # search + eligibility match
│   │   ├── generate/           # AI SOP/CV generation
│   │   ├── notifications/      # send deadline reminders
│   │   └── admin/refresh/      # manual data refresh trigger
│   └── page.tsx                # landing page
├── components/
│   ├── ui/                     # shadcn/ui primitives
│   ├── programs/               # ProgramCard, ProgramFilter, ProgramDetail
│   ├── scholarships/           # ScholarshipCard, ScholarshipFilter
│   ├── dashboard/              # TimelineItem, DeadlineCard
│   └── generate/               # SOPEditor, CVTemplate, Disclaimer
├── lib/
│   ├── firebase/               # client + admin SDK init
│   ├── ai/                     # Claude API helpers
│   ├── sendgrid/               # email templates + send helpers
│   └── matching/               # eligibility matching logic (server-only)
├── hooks/                      # useAuth, usePrograms, useScholarships
├── types/                      # shared TypeScript interfaces
├── tests/
│   ├── e2e/                    # Playwright tests
│   └── unit/                   # Jest tests
├── firestore.rules
├── firestore.indexes.json
├── Dockerfile
└── CLAUDE.md
```

## Build & Run Commands

```bash
npm install
npm run dev          # http://localhost:3000
npm run build
npm run test         # Jest unit tests
npm run test:e2e     # Playwright E2E tests
```

## Documentation Hierarchy

| Layer | Loaded | What goes here |
|---|---|---|
| **CLAUDE.md** (this file) | Every conversation | Rules that prevent mistakes on ANY task |
| **MEMORY.md** | Every conversation | Cross-cutting patterns learned across sessions |
| **.claude/memory/** | On demand | Feature-specific deep dives |
| **Inline comments** | When code is read | Non-obvious "why" explanations |

### Sub-Memory Files

| File | When to load |
|---|---|
| firebase.md | Firestore schema, rules, or auth issues |
| matching.md | Eligibility matching logic changes |
| ai-generation.md | Claude API prompt tuning for SOP/CV |
| notifications.md | SendGrid templates or reminder scheduling |
