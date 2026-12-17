import fs from 'node:fs';
import path from 'node:path';
import { runLiveGeoAudit } from '../src/lib/geo/crawler';
import type { AuditReport } from '../src/lib/geo/types';

const TARGET_DOMAINS = [
  'https://vercel.com',
  'https://stripe.com',
  'https://linear.app',
  'https://supabase.com',
  'https://nextjs.org',
  'https://astro.build',
  'https://resend.com',
  'https://posthog.com',
  'https://turso.tech',
  'https://netlify.com',
  'https://anthropic.com',
  'https://cloudflare.com',
  'https://neon.tech',
  'https://clerk.com',
  'https://raycast.com',
];

interface BenchmarkRow {
  url: string;
  hostname: string;
  ok: boolean;
  httpStatus: number | null;
  overallScore: number | null;
  grade: string;
  readinessTier: string;
  ttfbMs: number | null;
  llmsFound: boolean;
  llmsSoft404: boolean;
  llmsTokens: number;
  searchBotsAllowed: number;
  searchBotsTotal: number;
  trainingBotsAllowed: number;
  trainingBotsTotal: number;
  schemaTypesCount: number;
  wordCount: number;
  csrTrap: boolean;
  blockedSearchBots: string[];
  error?: string;
}

function escapeCsv(val: string | number | boolean | null): string {
  const s = val === null ? '' : String(val);
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

async function auditOne(url: string): Promise<BenchmarkRow> {
  try {
    const report: AuditReport = await runLiveGeoAudit(url);
    const blockedSearch = report.robots.bots
      .filter((b) => (b.category === 'search' || b.category === 'assistant') && !b.allowed)
      .map((b) => b.botName);

    return {
      url,
      hostname: report.hostname,
      ok: true,
      httpStatus: report.httpStatus,
      overallScore: report.overallScore,
      grade: report.grade,
      readinessTier: report.readinessTier,
      ttfbMs: report.ttfbMs,
      llmsFound: report.llms.found && report.llms.validFormat,
      llmsSoft404: report.llms.isSoft404Html,
      llmsTokens: report.llms.estimatedTokens,
      searchBotsAllowed: report.robots.searchBotsAllowed,
      searchBotsTotal: report.robots.searchBotsTotal,
      trainingBotsAllowed: report.robots.trainingBotsAllowed,
      trainingBotsTotal: report.robots.trainingBotsTotal,
      schemaTypesCount: report.html.schemaTypes.length,
      wordCount: report.html.wordCount,
      csrTrap: report.html.looksLikeCsrShell,
      blockedSearchBots: blockedSearch,
    };
  } catch (err) {
    return {
      url,
      hostname: new URL(url).hostname,
      ok: false,
      httpStatus: null,
      overallScore: null,
      grade: 'ERR',
      readinessTier: 'Unreachable',
      ttfbMs: null,
      llmsFound: false,
      llmsSoft404: false,
      llmsTokens: 0,
      searchBotsAllowed: 0,
      searchBotsTotal: 6,
      trainingBotsAllowed: 0,
      trainingBotsTotal: 6,
      schemaTypesCount: 0,
      wordCount: 0,
      csrTrap: false,
      blockedSearchBots: [],
      error: err instanceof Error ? err.message : 'Crawl error',
    };
  }
}

async function main() {
  console.log(`Running live CiteScope GEO benchmark across ${TARGET_DOMAINS.length} global SaaS/AI sites...`);

  // Run in batches of 5 to be polite and avoid saturating sockets
  const results: BenchmarkRow[] = [];
  for (let i = 0; i < TARGET_DOMAINS.length; i += 5) {
    const batch = TARGET_DOMAINS.slice(i, i + 5);
    const batchResults = await Promise.all(batch.map(auditOne));
    for (const r of batchResults) {
      results.push(r);
      console.log(
        `  [${r.ok ? 'OK ' : 'ERR'}] ${r.hostname.padEnd(20)} | HTTP ${String(r.httpStatus ?? '-').padEnd(3)} | Score: ${String(r.overallScore ?? '-').padStart(3)}/100 (${r.grade.padEnd(2)}) | llms.txt: ${r.llmsFound ? 'YES' : r.llmsSoft404 ? 'SOFT404' : 'NO '} | SearchBots: ${r.searchBotsAllowed}/${r.searchBotsTotal} | TTFB: ${r.ttfbMs ?? '-'}ms`
      );
    }
  }

  const successful = results
    .filter((r) => r.ok && r.httpStatus !== null && r.httpStatus < 400 && r.overallScore !== null)
    .sort((a, b) => (b.overallScore ?? 0) - (a.overallScore ?? 0));

  const outDir = path.join(process.cwd(), 'launch-assets');
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  // 1. Write CSV
  const csvHeader = [
    'Hostname',
    'HTTP Status',
    'GEO Score',
    'Grade',
    'Tier',
    'TTFB (ms)',
    'llms.txt Valid',
    'llms.txt Soft-404 HTML',
    'llms.txt Tokens',
    'AI Search Bots Allowed',
    'AI Training Bots Allowed',
    'JSON-LD Schema Types',
    'SSR Words',
    'CSR Shell Trap',
    'Blocked Search Bots',
  ];
  const csvRows = results.map((r) => [
    r.hostname,
    r.httpStatus,
    r.overallScore,
    r.grade,
    r.readinessTier,
    r.ttfbMs,
    r.llmsFound ? 'Yes' : 'No',
    r.llmsSoft404 ? 'Yes' : 'No',
    r.llmsTokens,
    `${r.searchBotsAllowed}/${r.searchBotsTotal}`,
    `${r.trainingBotsAllowed}/${r.trainingBotsTotal}`,
    r.schemaTypesCount,
    r.wordCount,
    r.csrTrap ? 'Yes' : 'No',
    r.blockedSearchBots.join(' | '),
  ]);
  const csvText = [csvHeader, ...csvRows].map((row) => row.map(escapeCsv).join(',')).join('\n');
  fs.writeFileSync(path.join(outDir, 'saas-geo-benchmark-2026.csv'), csvText, 'utf8');
  fs.writeFileSync(
    path.join(outDir, 'saas-geo-benchmark-2026.json'),
    JSON.stringify({ measuredAt: new Date().toISOString(), totalTargets: results.length, results }, null, 2),
    'utf8'
  );

  // 2. Compute exact measured statistics (ZERO fabrication!)
  const n = successful.length;
  const avgScore = n > 0 ? Math.round(successful.reduce((s, r) => s + (r.overallScore ?? 0), 0) / n) : 0;
  const llmsActiveCount = successful.filter((r) => r.llmsFound).length;
  const llmsMissingCount = n - llmsActiveCount;
  const soft404Count = successful.filter((r) => r.llmsSoft404).length;
  const blockingSearchCount = successful.filter((r) => r.searchBotsAllowed < r.searchBotsTotal).length;
  const blockingTrainingCount = successful.filter((r) => r.trainingBotsAllowed < r.trainingBotsTotal).length;
  const zeroSchemaCount = successful.filter((r) => r.schemaTypesCount === 0).length;
  const top3 = successful.slice(0, 3);
  const bottom3 = [...successful].slice(-3).reverse();
  const wafBlocked = results.filter((r) => !r.ok || (r.httpStatus !== null && r.httpStatus >= 400));

  const mdTable = [
    '| Rank | Domain | GEO Score | Grade | `/llms.txt` | AI Search Bots | Schema Types | TTFB |',
    '|---:|---|---:|---|---|---|---:|---:|',
    ...successful.map(
      (r, idx) =>
        `| ${idx + 1} | ${r.hostname} | **${r.overallScore}/100** | ${r.grade} | ${
          r.llmsFound ? `Active (~${r.llmsTokens} tok)` : r.llmsSoft404 ? 'HTML Soft-404' : 'Missing'
        } | ${r.searchBotsAllowed}/${r.searchBotsTotal} | ${r.schemaTypesCount} | ${r.ttfbMs} ms |`
    ),
  ].join('\n');

  const launchMd = `# CiteScope Global Launch Pack (100% Real Live-Crawled Data)

> Measured live on **${new Date().toISOString().slice(0, 10)}** using CiteScope's deterministic crawler across **${results.length}** leading SaaS & AI websites (**${n}** returned HTTP 2xx; **${wafBlocked.length}** returned WAF/HTTP 4xx or timed out).

---

## Live Benchmark Leaderboard

${mdTable}

${
  wafBlocked.length > 0
    ? `\n*Excluded from score ranking due to HTTP 4xx/WAF or fetch error: ${wafBlocked
        .map((w) => `${w.hostname} (HTTP ${w.httpStatus ?? 'ERR'})`)
        .join(', ')}.*\n`
    : ''
}
### Key Verified Findings
- **Average GEO Readiness Score:** **${avgScore}/100** across ${n} reachable top SaaS/AI sites.
- **\`/llms.txt\` Adoption:** **${llmsActiveCount}/${n}** (${Math.round((llmsActiveCount / Math.max(1, n)) * 100)}%) serve a valid Markdown \`/llms.txt\`; **${llmsMissingCount}/${n}** are missing it${soft404Count > 0 ? ` (including **${soft404Count}** returning an HTML soft-404 trap!)` : ''}.
- **AI Search vs Training Bot Policies:** **${blockingSearchCount}/${n}** restrict at least one live AI search/citation bot, while **${blockingTrainingCount}/${n}** selectively restrict AI training crawlers.
- **Schema.org Gaps:** **${zeroSchemaCount}/${n}** expose zero JSON-LD structured data blocks on their homepage.
- **Top 3 AI-Search-Ready Leaders:** ${top3.map((r) => `**${r.hostname}** (${r.overallScore}/100)`).join(', ')}.
- **Lowest Scoring Among Tested Leaders:** ${bottom3.map((r) => `**${r.hostname}** (${r.overallScore}/100)`).join(', ')}.

---

## 1. Ready-to-Post: X (Twitter) Data Thread

**Tweet 1 (Hook):**
I ran a live AI Search Visibility (GEO) crawl on ${n} top SaaS & AI websites today (Vercel, Stripe, Linear, Supabase, PostHog, Cloudflare...).

Average AI Search Readiness score: ${avgScore}/100.

Here is what actually separates sites ChatGPT & Perplexity cite from the ones they ignore 🧵👇

**Tweet 2 (The /llms.txt Gap):**
1/ Only ${llmsActiveCount}/${n} (${Math.round((llmsActiveCount / Math.max(1, n)) * 100)}%) serve a valid /llms.txt manifest.${soft404Count > 0 ? `\n\nWorse: ${soft404Count} of them return HTTP 200 with a full HTML page (SPA soft-404) when AI agents fetch /llms.txt.` : ''}

Top 3 overall in this live run:
${top3.map((r, i) => `${i + 1}. ${r.hostname} — ${r.overallScore}/100 (${r.grade})`).join('\n')}

**Tweet 3 (Bot Policy & Schema):**
2/ Technical blind spots even top teams miss:
• ${blockingSearchCount}/${n} block at least one live AI search/citation crawler
• ${blockingTrainingCount}/${n} selectively restrict AI training bots
• ${zeroSchemaCount}/${n} ship ZERO JSON-LD structured data on their homepage

**Tweet 4 (Tool Launch CTA):**
I built CiteScope to measure all 6 GEO pillars in 3 seconds — and auto-generate deploy-ready /llms.txt, 3-mode robots.txt AI policies, and JSON-LD patches from your real crawled DOM.

Run a free live audit (or battle your competitor head-to-head):
👉 [YOUR_VERCEL_URL]

---

## 2. Ready-to-Post: Hacker News (Show HN)

**Title:**
\`Show HN: CiteScope – Live GEO auditor for 12 AI crawlers, llms.txt & JSON-LD fixes\`

**First Comment:**
Hey HN — I built CiteScope to inspect whether websites are actually crawlable and citable by AI search engines (ChatGPT Search, Perplexity, Claude, Gemini) using live HTTP telemetry rather than heuristics or LLM guesswork.

To test it, I ran a live crawl across ${n} popular SaaS/devtool homepages today:
- Average score: ${avgScore}/100
- Valid \`/llms.txt\`: ${llmsActiveCount}/${n}${soft404Count > 0 ? ` (${soft404Count} returned HTTP 200 HTML soft-404s)` : ''}
- Missing JSON-LD completely: ${zeroSchemaCount}/${n}
- Top 3 in the run: ${top3.map((r) => `${r.hostname} (${r.overallScore})`).join(', ')}

How it works under the hood:
- SSRF-hardened parallel fetcher probing HTML, \`/robots.txt\`, \`/llms.txt\`, \`/llms-full.txt\`, and \`/sitemap.xml\`
- RFC 9309 \`robots.txt\` evaluator separating 6 live AI search bots (\`OAI-SearchBot\`, \`PerplexityBot\`, \`Claude-SearchBot\`, \`ChatGPT-User\`, \`Googlebot\`, \`Applebot\`) from 6 training crawlers (\`GPTBot\`, \`ClaudeBot\`, \`Google-Extended\`, \`CCBot\`, \`Meta-ExternalAgent\`, \`Bytespider\`)
- Cheerio DOM analyzer for JSON-LD \`@graph\`, CSR empty-shell traps, question-anchored headings, and 22–95 word declarative answer blocks
- Generates deployable \`llms.txt\`, \`robots.txt\`, and JSON-LD patches + parallel Competitor Battle Mode + dynamic SVG badges

Try it live here: [YOUR_VERCEL_URL]
Feedback on the scoring weights or edge cases in \`robots.txt\` / schema parsing is very welcome!

---

## 3. Ready-to-Post: Cold Email to US/EU SEO & Webflow Agencies ($199/mo White-Label)

**Subject:** Quick AI Search visibility gap on {{client_domain}} ({{score}}/100)

Hi {{first_name}},

I ran a quick live AI Search (GEO) audit on **{{client_domain}}** — it scored **{{score}}/100** (missing \`/llms.txt\` and key Schema.org entity signals that ChatGPT Search and Perplexity rely on).

I attached the executive PDF audit (including ready-to-deploy \`/llms.txt\`, \`robots.txt\`, and JSON-LD patches).

If your agency is pitching GEO retainers ($1,500–$3,000/mo) to clients in 2027, CiteScope lets you white-label these PDF audits with your own agency branding in 10 seconds.

Want a quick 5-minute demo link or a free Agency trial key?

Best,
Minh
Founder, CiteScope
`;

  fs.writeFileSync(path.join(outDir, 'LAUNCH_POSTS_READY.md'), launchMd, 'utf8');
  console.log(`\nSaved benchmark CSV, JSON, and real-data Launch Pack to: ${outDir}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
