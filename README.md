# CiteScope — AI Search Visibility & GEO Intelligence Platform

[![CI](https://github.com/dohoangminh-vn/citescope/actions/workflows/ci.yml/badge.svg)](https://github.com/dohoangminh-vn/citescope/actions/workflows/ci.yml)
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fdohoangminh-vn%2Fcitescope&env=NEXT_PUBLIC_SITE_URL,TURSO_DATABASE_URL,TURSO_AUTH_TOKEN,CITESCOPE_SESSION_SECRET,BILLING_WEBHOOK_SECRET&project-name=citescope)

**CiteScope** is a production-ready B2B Generative Engine Optimization (GEO) SaaS that audits, benchmarks, and auto-fixes any live website for **ChatGPT Search, Perplexity, Claude, and Google Gemini** citations.

Built with **Next.js 15 (App Router), TypeScript, Tailwind CSS v4, Turso Serverless LibSQL / Node 24 SQLite, Cheerio, Zod, and Vitest**.

---

## Live 15-Site Global SaaS Benchmark (Measured 2026-12-17)

Running CiteScope's live crawler across 15 leading SaaS & AI homepages ([full CSV & findings](./launch-assets/LAUNCH_POSTS_READY.md)):
- **Average GEO Score:** `87/100`
- **Top 3 AI-Search-Ready Leaders:** `posthog.com` (**97/100 A+**), `supabase.com` (**96/100 A+**), `clerk.com` (**96/100 A+**)
- **`/llms.txt` Adoption:** `13/15` (87%) active — while `anthropic.com` (`73/100`) and `astro.build` (`62/100`) still lacked root `/llms.txt`
- **Schema.org Gaps:** `linear.app` (`75/100`) and `astro.build` (`62/100`) shipped `0` JSON-LD blocks on their homepage

---

## Core Engineering Capabilities

- **SSRF-Hardened Parallel Crawler (`src/lib/geo/crawler.ts`, `src/lib/security/ssrf.ts`)**: Blocks loopback, RFC1918, cloud metadata (`169.254.169.254`), and IPv6 local networks; enforces strict byte caps and per-request timeouts; probes HTML, `/robots.txt`, `/llms.txt`, `/llms-full.txt`, and `/sitemap.xml` in parallel.
- **RFC 9309 12-Bot AI Access Matrix (`src/lib/geo/robots-parser.ts`)**: Separates **6 live AI Search/Citation bots** (`OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `Claude-SearchBot`, `Googlebot`, `Applebot`) from **6 model training scrapers** (`GPTBot`, `ClaudeBot`, `Google-Extended`, `CCBot`, `Meta-ExternalAgent`, `Bytespider`).
- **Transparent 6-Pillar Scoring Engine (`src/lib/geo/scorer.ts`)**: Deterministic 0–100 score across AI Crawler Access (20), LLM Discovery `/llms.txt` (15), Entity & Schema Graph (20), Answer-First Citability (20), Retrieval Performance (15), and Trust & Attribution (10).
- **One-Click Production Fix Studio (`src/lib/geo/generators.ts`)**: Synthesizes tailored `/llms.txt`, 3-mode `robots.txt` policies, linked Schema.org JSON-LD `@graph` patches, and dynamic SVG verification badges (`/api/badge`).
- **Live Competitor Battle Mode (`/api/compare`)**: Crawls two domains in parallel, overlays 6-axis vector SVG radar footprints, and outputs a prioritized win playbook.
- **Dual-Engine Database (`src/lib/db.ts`)**: Automatically connects to **Turso Serverless (`@libsql/client`)** on Vercel when `TURSO_DATABASE_URL` is set, and falls back seamlessly to zero-config **Node 24 `node:sqlite`** locally.
- **Global USD SaaS Monetization (`src/lib/licensing.ts`, `/api/billing/webhook`, `/api/license`)**: Lemon Squeezy HMAC-SHA256 webhook auto-provisioning, remote license validation, HttpOnly signed session cookies, daily IP free-tier quotas, white-label Agency PDF reports (`/report/[id]`), CSV exports, and dynamic per-report OpenGraph cards (`/og-image`).
- **Optional Gemini 2.5 Flash Citation Lab (`/api/ai-enhance`)**: Simulates buyer search prompts and generates grounded Answer-First lead rewrites.

---

## Quick Start (Local)

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Verification & Live Benchmark

```bash
npm run typecheck
npm test
npm run build
npx tsx scripts/benchmark-saas.ts
```

---

## Global Production Deployment (15 Minutes, $0 Fixed Infra)

See [`DEPLOY_GLOBAL_GUIDE.md`](./DEPLOY_GLOBAL_GUIDE.md) for the exact step-by-step setup of **Turso Free Tier + Lemon Squeezy (Vietnam-friendly USD payouts) + Vercel** and [`launch-assets/LAUNCH_POSTS_READY.md`](./launch-assets/LAUNCH_POSTS_READY.md) for copy-paste Show HN, X, and agency outreach assets.
