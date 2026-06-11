# Trinidad & Tobago Child Safety Incident Monitor

A public-facing website that aggregates and analyses **media-reported** crimes and adverse events
affecting children in Trinidad and Tobago. Built from the product requirements in
`../child-safety-incident-monitor-prd.md`.

> **Current release:** the public site (dashboard, incident explorer, trends, methodology, data
> exports) is live and reads from a [Convex](https://convex.dev) database. Automated news
> ingestion and OpenAI-based classification are **implemented but disabled** — see
> [Planned features](#planned-features) below.

## Features (Phase 1 public site)

- **Dashboard** — headline statistics, monthly trend, category / region / age / gender breakdowns
- **Incident Explorer** — full-text search plus filters (category, region, age group, outcome, date range) with per-incident detail pages linking to source outlets
- **Trends & Insights** — stacked category trends, school-term vs. holiday patterns, missing-children outcomes, fatality trend
- **Methodology & Limitations** — pipeline documentation, category glossary, ethical safeguards, corrections process
- **Data Access** — CSV/JSON exports of aggregate statistics via `/api/export`
- **Get Help** — official support channels (999, Children's Authority 996 / 800-2014, ChildLine 131) surfaced persistently in the banner and footer

## Stack

- [Next.js](https://nextjs.org) (App Router, TypeScript) with SSR
- [Convex](https://convex.dev) — database + server functions (`convex/`)
- Tailwind CSS 4
- Recharts for visualisations

## Local development

```bash
npm install
npx convex dev --once   # provision/connect a dev deployment (writes .env.local)
npm run dev             # start Next.js
```

Open [http://localhost:3000](http://localhost:3000). If you change Convex functions, keep
`npm run dev:convex` running in a second terminal to live-push them.

To preview the site with sample data during development:

```bash
npm run seed                  # load synthetic demo records into Convex
npx convex run seed:clear     # remove all incident records
```

## Deploy to Vercel

1. Push the repository to GitHub/GitLab/Bitbucket and import it at
   [vercel.com/new](https://vercel.com/new) (set **Root Directory** to `web` if the repo root is
   the parent folder).
2. In the Vercel project settings, override the **Build Command** to:

   ```
   npx convex deploy --cmd 'npm run build'
   ```

3. Add a `CONVEX_DEPLOY_KEY` environment variable (generate one in the
   [Convex dashboard](https://dashboard.convex.dev) under Project Settings → Deploy keys).
   `convex deploy` pushes the functions to your production deployment and sets
   `NEXT_PUBLIC_CONVEX_URL` for the build automatically.

CLI alternative: `vercel --prod` works too, with the same build command and env var configured.

## Data layer

- `convex/schema.ts` — `incidents` and `articles` tables + indexes
- `convex/incidents.ts` — public queries used by the site
- `convex/seed.ts` — optional demo-data seeder (`npm run seed`)
- `src/lib/demoData.ts` — deterministic demo dataset generator (seeding only)
- `src/lib/stats.ts` — aggregate helpers shared by dashboard, trends, and exports

## Planned features

The following backend capabilities are **already coded** in `convex/` but **disabled by default**.
No API keys or cron jobs run until explicitly enabled.

### Automated news ingestion (`convex/ingest.ts`)

Polls RSS feeds listed in `src/lib/feeds.ts` (Newsday, CNC3, Izzso, Trinidad Express), stores
new articles, and fetches article text. Scheduled every 6 hours when enabled.

### AI classification (`convex/classify.ts`)

Keyword pre-filter, then OpenAI structured extraction into the incident taxonomy. Records with
confidence ≥ 0.75 and no PII risk auto-publish; others wait in a moderation queue. Same-incident
coverage within a 4-day window merges into one record with multiple source citations.

### Enabling the pipeline

Set these Convex environment variables on your deployment:

| Variable | Purpose |
| --- | --- |
| `AUTOMATED_PIPELINE_ENABLED` | Set to `true` to activate ingestion and classification |
| `OPENAI_API_KEY` | OpenAI API key for LLM extraction (never commit to the repo) |
| `CLASSIFIER_MODEL` | Optional model override (default `gpt-4o-mini`) |

```bash
npx convex env set AUTOMATED_PIPELINE_ENABLED true
npx convex env set OPENAI_API_KEY <your-key>
```

Then uncomment the cron jobs in `convex/crons.ts`, push with `npx convex dev --once`, and run
manually to verify:

```bash
npx convex run ingest:fetchAllFeeds
npx convex run classify:processPending
npx convex run pipeline:status
```

Other ops commands: `pipeline:resetErrors` retries articles that failed with transient API errors;
`seed:clear` wipes all incident records.
