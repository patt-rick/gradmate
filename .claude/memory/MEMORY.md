# GradMate — Project Memory

Smart graduate school assistant. Next.js + Firestore + Firebase Auth + Claude AI + SendGrid.
Hosted on Cloud Run. See ./CLAUDE.md for full rules and data model.

## Current State

- **Test count**: TBD
- **Deploy URL**: TBD (Cloud Run)
- **Last major change**: Initial project setup — PRD analysis and docs created

## Key Decisions

- Email+password auth only (no OAuth in v1)
- Eligibility matching is server-side only (never trust client)
- AI-generated content (SOP/CV) must always show disclaimer
- No push notifications — SendGrid email only
- `/api/admin/refresh` replaces Cloud Scheduler for data updates
- Programs and scholarships seed from public APIs + static data on deploy

## Topic Files

No topic files yet. Create as patterns emerge.

| File | When to load |
|---|---|
| firebase.md | Firestore schema, rules, or auth issues |
| matching.md | Eligibility matching logic changes |
| ai-generation.md | Claude API prompt tuning for SOP/CV |
| notifications.md | SendGrid templates or reminder scheduling |

## Memory File Rules

- One topic per file, 30–80 lines
- Terse: tables, bullets, code — no prose
- Update this index when creating or removing files
