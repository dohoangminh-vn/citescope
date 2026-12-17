# CiteScope — 7-Day Monetization & Go-To-Market Playbook

## 1. Why GEO (Generative Engine Optimization) Prints B2B MRR in 2026

- **Urgent Budget Shift**: B2B buyers increasingly ask ChatGPT, Perplexity, Claude, and Gemini for software recommendations instead of clicking 10 blue links. Enterprise incumbents (Profound, Semrush AI Visibility) charge **$299–$999+/mo**, leaving SMB SaaS teams and boutique SEO agencies severely underserved.
- **Zero-COGS Core Loop**: CiteScope's deterministic live crawler, `robots.txt` matrix, `llms.txt` validator, JSON-LD parser, and Fix Studio run at **~94% gross margin** with **$0 LLM token cost** per audit. Optional Gemini 2.5 Flash simulation runs only on paid seats.
- **Immediate "Aha!" Moment**: Within 3 seconds of pasting their own URL, a founder discovers blocked AI search bots, a missing `/llms.txt`, or empty CSR traps — and receives ready-to-paste code to fix them.

---

## 2. Monetization Ladder (Target: $3,000–$10,000 MRR)

| Tier | Price | Target Buyer | Key Conversion Trigger |
|---|---:|---|---|
| **Starter (PLG Lead Magnet)** | **$0** | Solo founders, indie hackers | Free single-URL audit + embeddable `CiteScope GEO` SVG badge (viral backlink engine) |
| **Growth SaaS** | **$49/mo** ($39/mo annual) | B2B SaaS marketing & growth teams | Scheduled daily monitoring, Slack/email alerts if a deploy accidentally blocks `OAI-SearchBot`/`PerplexityBot`, Competitor Battle Mode, Gemini Citation Lab |
| **Agency White-Label** | **$199/mo** ($159/mo annual) | SEO/GEO & Webflow/Next.js agencies | Custom white-label branding on shareable Executive PDF reports + unlimited client workspaces. Agencies resell a single GEO audit + fix implementation for **$1,000–$2,500** — making $199/mo a no-brainer. |

### Fast Path to $3,000 MRR
- **10 Agency seats ($199/mo)** = **$1,990 MRR**
- **21 Growth SaaS seats ($49/mo)** = **$1,029 MRR**
- **Total**: **$3,019 MRR** from just **31 B2B customers**.

---

## 3. Built-In Growth Loops Already Engineered in This Repo

1. **Viral SVG Verification Badges (`/api/badge?id=...`)**: Every founder who embeds `[![CiteScope GEO](...)]` in their GitHub README or footer creates a permanent, high-intent do-follow discovery funnel back to CiteScope.
2. **Trojan-Horse Competitor Battles (`/compare`)**: Share side-by-side GEO battles of famous brands on X/LinkedIn (e.g., *"I audited the top 20 AI startups for AI Search readiness — 65% accidentally block Perplexity or lack llms.txt"*).
3. **White-Label Agency PDFs (`/report/[id]?agency=YourAgency`)**: Give agencies a free trial to run 3 live client prospect audits. They attach the PDF to cold emails, close a $2,000 retainer, and upgrade to the $199/mo Agency plan immediately.

---

## 4. 7-Day Launch Checklist

- **Day 1 (Deploy & Billing)**: Deploy to Vercel or Railway/Fly.io (switch `src/lib/db.ts` to Turso/LibSQL or Supabase Postgres for serverless persistence), paste your Lemon Squeezy / Stripe Checkout links into `MonetizationHub.tsx`, and set `BILLING_WEBHOOK_SECRET` for `/api/billing/webhook`.
- **Day 2 (Data-Driven Launch Thread)**: Run CiteScope on 25 well-known SaaS domains (YC batch companies or top dev tools). Export their real scores and publish a benchmark post on X, LinkedIn, and `r/SaaS` + `r/SEO` with a free audit link.
- **Day 3 (Agency Cold Outreach)**: Export 50 boutique SEO/Webflow agencies from Clutch/LinkedIn. Audit *their own agency site* using CiteScope, attach the white-label PDF, and send a 4-line email offering them white-label access to resell GEO audits to their clients.
- **Day 4 (Product Hunt / Hacker News Show HN)**: Launch as *"Show HN: CiteScope — Live GEO & AI Search Readiness Auditor + llms.txt & robots.txt Fix Studio"*. Emphasize real RFC 9309 bot parsing, zero mock metrics, and open-standard `llmstxt.org` generation.
- **Day 5–7 (Retention & Expansion)**: Add automated weekly cron re-audits + email diff alerts (*"Alert: Your GEO score dropped from 91 to 74 after your latest deploy blocked PerplexityBot"*) to lock in low-churn annual B2B subscriptions.
