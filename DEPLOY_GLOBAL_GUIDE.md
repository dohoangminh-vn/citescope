# CiteScope — 15-Minute Vietnam-to-Global USD Launch Guide

Everything in this repository is now **Vercel Serverless + Turso Cloud + Lemon Squeezy USD** ready with `$0/month` fixed infrastructure cost until your first paying customers arrive.

---

## Step 1: Free Cloud Database on Turso (3 Minutes, $0/month)

Vercel serverless functions have ephemeral local disks, so CiteScope automatically switches from local `node:sqlite` to **Turso LibSQL Cloud** the moment `TURSO_DATABASE_URL` is set.

1. Sign up free at **https://turso.tech** (GitHub login, no credit card needed — Free Tier gives 500 DBs, 9 GB storage, 1B row reads/month).
2. Create a database named `citescope` (choose region closest to US-East, e.g., `aws-us-east-1`, matching Vercel default).
3. Copy two values:
   - `TURSO_DATABASE_URL` (looks like `libsql://citescope-yourname.turso.io`)
   - `TURSO_AUTH_TOKEN` (create a read/write token in Turso dashboard)
4. Tables (`audits`, `comparisons`, `billing_events`, `licenses`, `usage_quota`) are created automatically on first request.

---

## Step 2: Receive Global USD Payments from Vietnam via Lemon Squeezy (5 Minutes)

Stripe does not natively support Vietnamese individuals without a US LLC. **Lemon Squeezy** acts as your **Merchant of Record** — it collects USD via Visa/Mastercard/Apple Pay/PayPal worldwide, handles US/EU VAT taxes automatically, and pays out directly to your **Vietnam bank account / Wise / Payoneer**.

1. Create a store at **https://app.lemonsqueezy.com**.
2. Create 2 subscription products (enable **Generate license keys** on both!):
   - **CiteScope Growth SaaS**: `$49/month` & `$468/year` ($39/mo)
   - **CiteScope Agency White-Label**: `$199/month` & `$1,908/year` ($159/mo)
3. Copy the 4 Checkout Share Links into:
   - `NEXT_PUBLIC_LS_GROWTH_MONTHLY_URL`
   - `NEXT_PUBLIC_LS_GROWTH_ANNUAL_URL`
   - `NEXT_PUBLIC_LS_AGENCY_MONTHLY_URL`
   - `NEXT_PUBLIC_LS_AGENCY_ANNUAL_URL`
4. In Lemon Squeezy → **Settings → Webhooks**, add:
   - **Callback URL**: `https://your-domain.vercel.app/api/billing/webhook`
   - **Signing Secret**: generate a random 32-char secret → paste as `BILLING_WEBHOOK_SECRET` in Vercel
   - **Events**: `order_created`, `subscription_created`, `subscription_updated`, `subscription_cancelled`, `subscription_expired`, `license_key_created`.
5. Set `LEMONSQUEEZY_ENABLE_REMOTE_VALIDATE=true` in Vercel so buyers can paste their Lemon Squeezy receipt key directly into CiteScope's **License Key** modal immediately after checkout!

---

## Step 3: Deploy CiteScope Cleanly to Vercel (3 Minutes, $0/month)

> **Important repo tip:** Before pushing to GitHub, deploy ONLY the root CiteScope app (do not include the separate local experiments `event-portfolio/` or `affiliate-holiday/` if you want a super clean public repo).

1. Push to a clean GitHub repository (e.g. `citescope`).
2. Import into **https://vercel.com/new** (Framework Preset: Next.js — detected automatically).
3. Add Environment Variables in Vercel:
   - `NEXT_PUBLIC_SITE_URL` = `https://your-domain.vercel.app` (or custom domain)
   - `TURSO_DATABASE_URL` & `TURSO_AUTH_TOKEN`
   - `CITESCOPE_SESSION_SECRET` = random 32+ character string
   - `BILLING_WEBHOOK_SECRET` = Lemon Squeezy signing secret
   - `CITESCOPE_FREE_DAILY_LIMIT` = `5`
   - `LEMONSQUEEZY_ENABLE_REMOTE_VALIDATE` = `true`
   - `NEXT_PUBLIC_LS_GROWTH_MONTHLY_URL`, `NEXT_PUBLIC_LS_GROWTH_ANNUAL_URL`, `NEXT_PUBLIC_LS_AGENCY_MONTHLY_URL`, `NEXT_PUBLIC_LS_AGENCY_ANNUAL_URL`
   - *(Optional)* `GEMINI_API_KEY` if you want hosted Gemini Citation Lab on Pro seats
   - Leave `CITESCOPE_ALLOWED_LOCAL_ORIGINS` **BLANK** so strict production SSRF defense stays 100% enforced.
4. Click **Deploy**.

---

## Step 4: Zero-Face, High-Leverage Global Distribution (Copy-Paste Launch Pack)

You do **not** need to film yourself on camera. Use data-driven engineering launches that developers, founders, and SEO agencies share organically:

### A. Hacker News (`Show HN`)
- **Title:** `Show HN: CiteScope – Live GEO auditor for 12 AI crawlers, llms.txt & JSON-LD fixes`
- **First Comment:**
  > Hey HN — I built CiteScope to inspect whether websites are actually readable and citable by AI search engines (ChatGPT Search, Perplexity, Claude, Gemini) rather than guessing.
  >
  > Paste any URL and it runs a live SSRF-hardened crawl across HTML, `/robots.txt` (RFC 9309 evaluation separating live search bots like `OAI-SearchBot`/`PerplexityBot` from training scrapers like `GPTBot`/`CCBot`), `/llms.txt` (catching SPA HTML soft-404s), `/sitemap.xml`, JSON-LD `@graph`, and CSR empty-shell traps.
  >
  > Instead of stopping at a checklist, it generates deploy-ready `/llms.txt`, 3-policy `robots.txt`, and JSON-LD patches directly from the crawled DOM, plus a parallel Competitor Battle Mode and live SVG badges. Would love feedback on edge cases in our scoring weights or crawler checks!

### B. X / Twitter & LinkedIn Data Thread (Highest Conversion!)
1. Use CiteScope to audit 15 famous YC / AI startups (e.g. Linear, Vercel, Stripe, Notion, Supabase, Figma, Cursor, Perplexity, PostHog...).
2. Export the CSV from **Archive → Export CSV**.
3. Post the real table + 1 Battle Mode screenshot:
   > *I ran a live AI Search Visibility (GEO) audit on 15 top SaaS sites today.*
   > *Findings:*
   > *• X/15 still don't have `/llms.txt` (or return an HTML soft-404)*
   > *• X/15 block live AI citation bots alongside training scrapers*
   > *Test your own site free in 3 seconds + get an auto-generated `/llms.txt` & JSON-LD patch: [your-url]*

### C. Reverse Affiliate Flywheel (Let Western Creators & SEO Agencies Sell for You)
Inside Lemon Squeezy → **Affiliates**, enable a **30% recurring affiliate program** ($15–$60/mo recurring per referral) and invite English-speaking SEO/GEO newsletter writers and agencies on X/LinkedIn. They get paid recurring USD to feature CiteScope in their newsletters and client workflows!
