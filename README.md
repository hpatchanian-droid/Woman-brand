# Lunara

Your cycle, your glow. A women's health and beauty companion that tracks your menstrual cycle and delivers daily, phase-synced beauty, nutrition, skincare, and self-care tips.

## Features

- **Cycle phase engine** with custom calendar, phase descriptions, and predictions
- **Personalised daily tips** across skincare, nutrition, fitness, and mindfulness
- **Skin diary** with photo uploads, notes, and tags
- **Mood & symptom tracker** with a built-in PMS comfort plan
- **Self-care checklist** with circular progress and custom items
- **Anonymous Circle** — ephemeral floating petals of solidarity
- **Ingredient checker** — 50+ cosmetic ingredients decoded
- **PWA** — installable, offline-capable

## Quick start

```bash
npm install
npm run dev
```

Then open http://localhost:3000 and sign in with the demo account:

- Email: `demo@lunara.app`
- Password: `password123`

That's it. No API keys, no environment variables, no manual configuration.

## Tech

Next.js 14 (App Router) · TypeScript strict · Tailwind CSS · shadcn/ui · Prisma + SQLite · NextAuth.js · framer-motion · next-pwa.

## Notes

- The `postinstall` hook runs Prisma migrations and seeds the database. The seed creates a demo user with a 28-day cycle starting 15 days ago, plus 80 phase-tagged tips.
- Google sign-in is included but only enabled if you set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. By default, email/password auth works perfectly on its own.
- To switch to Postgres for production, change `provider = "sqlite"` to `"postgresql"` in `prisma/schema.prisma` and update `DATABASE_URL`.
