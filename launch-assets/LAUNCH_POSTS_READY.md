# CiteScope Global Launch Pack (100% Real Live-Crawled Data)

> Measured live on **2026-12-17** using CiteScope's deterministic crawler across **15** leading SaaS & AI websites (**15** returned HTTP 2xx; **0** returned WAF/HTTP 4xx or timed out).

---

## Live Benchmark Leaderboard

| Rank | Domain | GEO Score | Grade | `/llms.txt` | AI Search Bots | Schema Types | TTFB |
|---:|---|---:|---|---|---|---:|---:|
| 1 | posthog.com | **97/100** | A+ | Active (~8378 tok) | 6/6 | 2 | 151 ms |
| 2 | supabase.com | **96/100** | A+ | Active (~24830 tok) | 6/6 | 4 | 159 ms |
| 3 | clerk.com | **96/100** | A+ | Active (~1934 tok) | 6/6 | 3 | 159 ms |
| 4 | stripe.com | **93/100** | A | Active (~17443 tok) | 6/6 | 2 | 220 ms |
| 5 | www.netlify.com | **93/100** | A | Active (~722 tok) | 6/6 | 5 | 604 ms |
| 6 | www.cloudflare.com | **92/100** | A | Active (~4292 tok) | 6/6 | 3 | 381 ms |
| 7 | resend.com | **91/100** | A | Active (~4256 tok) | 6/6 | 5 | 451 ms |
| 8 | neon.com | **91/100** | A | Active (~8041 tok) | 6/6 | 1 | 369 ms |
| 9 | turso.tech | **86/100** | A- | Active (~3023 tok) | 6/6 | 1 | 344 ms |
| 10 | vercel.com | **85/100** | A- | Active (~3780 tok) | 6/6 | 3 | 218 ms |
| 11 | nextjs.org | **85/100** | A- | Active (~3923 tok) | 6/6 | 3 | 159 ms |
| 12 | www.raycast.com | **85/100** | A- | Active (~8212 tok) | 6/6 | 2 | 590 ms |
| 13 | linear.app | **75/100** | B | Active (~4533 tok) | 6/6 | 0 | 729 ms |
| 14 | www.anthropic.com | **73/100** | B- | Missing | 6/6 | 1 | 255 ms |
| 15 | astro.build | **62/100** | C+ | Missing | 6/6 | 0 | 171 ms |


### Key Verified Findings
- **Average GEO Readiness Score:** **87/100** across 15 reachable top SaaS/AI sites.
- **`/llms.txt` Adoption:** **13/15** (87%) serve a valid Markdown `/llms.txt`; **2/15** are missing it.
- **AI Search vs Training Bot Policies:** **0/15** restrict at least one live AI search/citation bot, while **0/15** selectively restrict AI training crawlers.
- **Schema.org Gaps:** **2/15** expose zero JSON-LD structured data blocks on their homepage.
- **Top 3 AI-Search-Ready Leaders:** **posthog.com** (97/100), **supabase.com** (96/100), **clerk.com** (96/100).
- **Lowest Scoring Among Tested Leaders:** **astro.build** (62/100), **www.anthropic.com** (73/100), **linear.app** (75/100).

---

## 1. Ready-to-Post: X (Twitter) Data Thread

**Tweet 1 (Hook):**
I ran a live AI Search Visibility (GEO) crawl on 15 top SaaS & AI websites today (Vercel, Stripe, Linear, Supabase, PostHog, Cloudflare...).

Average AI Search Readiness score: 87/100.

Here is what actually separates sites ChatGPT & Perplexity cite from the ones they ignore 🧵👇

**Tweet 2 (The /llms.txt & Top 3 Leaders):**
1/ 13/15 (87%) elite devtool sites already ship `/llms.txt` — it is quietly becoming table stakes for AI discovery. Yet even `anthropic.com` (73/100) and `astro.build` (62/100) are still missing it on their root domain.

Top 3 overall in today's live crawl:
1. posthog.com — 97/100 (A+)
2. supabase.com — 96/100 (A+)
3. clerk.com — 96/100 (A+)

**Tweet 3 (Hidden Schema & Latency Gaps):**
2/ Surprise technical gaps even top teams miss:
• 15/15 keep all 6 live AI search bots open (nobody wants to disappear from ChatGPT/Perplexity)
• `linear.app` (75/100) and `astro.build` (62/100) ship ZERO JSON-LD structured data on their homepage
• TTFB ranged from 151ms (`posthog.com`) to 729ms (`linear.app`)

**Tweet 4 (Tool Launch CTA):**
I built CiteScope to measure all 6 GEO pillars in 3 seconds — and auto-generate deploy-ready /llms.txt, 3-mode robots.txt AI policies, and JSON-LD patches from your real crawled DOM.

Run a free live audit (or battle your competitor head-to-head):
👉 [YOUR_VERCEL_URL]

---

## 2. Ready-to-Post: Hacker News (Show HN)

**Title:**
`Show HN: CiteScope – Live GEO auditor for 12 AI crawlers, llms.txt & JSON-LD fixes`

**First Comment:**
Hey HN — I built CiteScope to inspect whether websites are actually crawlable and citable by AI search engines (ChatGPT Search, Perplexity, Claude, Gemini) using live HTTP telemetry rather than heuristics or LLM guesswork.

To test it, I ran a live crawl across 15 popular SaaS/devtool homepages today:
- Average score: 87/100
- Valid `/llms.txt`: 13/15
- Missing JSON-LD completely: 2/15
- Top 3 in the run: posthog.com (97), supabase.com (96), clerk.com (96)

How it works under the hood:
- SSRF-hardened parallel fetcher probing HTML, `/robots.txt`, `/llms.txt`, `/llms-full.txt`, and `/sitemap.xml`
- RFC 9309 `robots.txt` evaluator separating 6 live AI search bots (`OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot`, `ChatGPT-User`, `Googlebot`, `Applebot`) from 6 training crawlers (`GPTBot`, `ClaudeBot`, `Google-Extended`, `CCBot`, `Meta-ExternalAgent`, `Bytespider`)
- Cheerio DOM analyzer for JSON-LD `@graph`, CSR empty-shell traps, question-anchored headings, and 22–95 word declarative answer blocks
- Generates deployable `llms.txt`, `robots.txt`, and JSON-LD patches + parallel Competitor Battle Mode + dynamic SVG badges

Try it live here: [YOUR_VERCEL_URL]
Feedback on the scoring weights or edge cases in `robots.txt` / schema parsing is very welcome!

---

## 3. Ready-to-Post: Cold Email to US/EU SEO & Webflow Agencies ($199/mo White-Label)

**Subject:** Quick AI Search visibility gap on {{client_domain}} ({{score}}/100)

Hi {{first_name}},

I ran a quick live AI Search (GEO) audit on **{{client_domain}}** — it scored **{{score}}/100** (missing `/llms.txt` and key Schema.org entity signals that ChatGPT Search and Perplexity rely on).

I attached the executive PDF audit (including ready-to-deploy `/llms.txt`, `robots.txt`, and JSON-LD patches).

If your agency is pitching GEO retainers ($1,500–$3,000/mo) to clients in 2027, CiteScope lets you white-label these PDF audits with your own agency branding in 10 seconds.

Want a quick 5-minute demo link or a free Agency trial key?

Best,
Minh
Founder, CiteScope
