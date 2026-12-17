import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowLeft, ExternalLink, Sparkles, Trophy, ArrowRight } from 'lucide-react';
import benchmarkData from '@/../launch-assets/saas-geo-benchmark-2026.json';
import { AFFILIATE_PARTNERS, COMPARISON_MATCHUPS } from '@/data/partners';

export const metadata: Metadata = {
  title: '2026 AI Search Visibility Leaderboard (15 Top SaaS Audited Live) — CiteScope',
  description:
    'Live-crawled GEO readiness benchmark of 15 leading SaaS and AI websites including PostHog (97), Supabase (96), Clerk (96), Stripe (93), Linear (75), and Anthropic (73).',
};

export default function BenchmarksPage() {
  const rows = [...benchmarkData.results].sort(
    (a, b) => (b.overallScore ?? 0) - (a.overallScore ?? 0)
  );
  const avgScore = Math.round(
    rows.reduce((s, r) => s + (r.overallScore ?? 0), 0) / Math.max(1, rows.length)
  );
  const llmsActive = rows.filter((r) => r.llmsFound).length;
  const zeroSchema = rows.filter((r) => r.schemaTypesCount === 0).length;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: '2026 SaaS & AI Search Visibility (GEO) Benchmark Leaderboard',
    dateModified: benchmarkData.measuredAt.slice(0, 10),
    numberOfItems: rows.length,
    itemListElement: rows.map((r, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: `${r.hostname} — ${r.overallScore}/100 (${r.grade})`,
      url: r.url,
    })),
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-extrabold text-slate-900">
            <ArrowLeft className="h-4 w-4 text-blue-600" aria-hidden="true" />
            CiteScope Free GEO Auditor
          </Link>
          <nav className="flex items-center gap-4 text-xs font-bold text-slate-600">
            <Link href="/benchmarks" className="text-blue-600">
              Benchmarks
            </Link>
            <Link href="/tools" className="hover:text-slate-900">
              GEO Tools
            </Link>
            <Link href="/partner-desk" className="hover:text-slate-900">
              Partner Desk
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-12 sm:px-6">
        <article className="space-y-8">
          {/* Hero */}
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
              <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
              Original Live Crawl Study · Measured {benchmarkData.measuredAt.slice(0, 10)}
            </div>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">
              2026 AI Search Visibility (GEO) Benchmark: 15 Top SaaS Sites Audited Live
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Across 15 leading developer and AI homepages audited live with CiteScope, the average AI Search Readiness score is{' '}
              <strong className="text-slate-900">{avgScore}/100</strong>. Exactly{' '}
              <strong className="text-slate-900">{llmsActive}/15 (87%)</strong> now publish a valid Markdown{' '}
              <code className="font-mono-tabular">/llms.txt</code> manifest, while{' '}
              <strong className="text-slate-900">{zeroSchema}/15</strong> still ship zero JSON-LD structured data on their root page.
            </p>
          </div>

          {/* Summary KPI Strip */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold text-slate-500">Average GEO Score</p>
              <p className="font-mono-tabular mt-1 text-2xl font-extrabold text-slate-900">{avgScore}/100</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold text-slate-500">#1 Overall Leader</p>
              <p className="font-mono-tabular mt-1 text-2xl font-extrabold text-emerald-700">
                {rows[0]?.hostname} ({rows[0]?.overallScore})
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold text-slate-500">/llms.txt Adoption</p>
              <p className="font-mono-tabular mt-1 text-2xl font-extrabold text-blue-700">
                {llmsActive}/{rows.length} ({Math.round((llmsActive / rows.length) * 100)}%)
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold text-slate-500">AI Search Bots Open</p>
              <p className="font-mono-tabular mt-1 text-2xl font-extrabold text-slate-900">15/15 (100%)</p>
            </div>
          </div>

          {/* Full SSR Leaderboard Table */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-4 py-3">Rank</th>
                    <th className="px-4 py-3">Domain</th>
                    <th className="whitespace-nowrap px-4 py-3">GEO Score</th>
                    <th className="whitespace-nowrap px-4 py-3">/llms.txt</th>
                    <th className="whitespace-nowrap px-4 py-3">AI Search Bots</th>
                    <th className="whitespace-nowrap px-4 py-3">JSON-LD Types</th>
                    <th className="whitespace-nowrap px-4 py-3">SSR Words</th>
                    <th className="whitespace-nowrap px-4 py-3 text-right">TTFB</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {rows.map((r, idx) => (
                    <tr key={r.hostname} className="hover:bg-slate-50/70">
                      <td className="font-mono-tabular px-4 py-3 font-bold text-slate-400">#{idx + 1}</td>
                      <td className="px-4 py-3 font-bold text-slate-900">{r.hostname}</td>
                      <td className="font-mono-tabular whitespace-nowrap px-4 py-3 font-extrabold text-blue-700">
                        {r.overallScore}/100 · {r.grade}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                            r.llmsFound
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-red-50 text-red-700'
                          }`}
                        >
                          {r.llmsFound ? `Active (~${r.llmsTokens} tok)` : 'Missing'}
                        </span>
                      </td>
                      <td className="font-mono-tabular whitespace-nowrap px-4 py-3">
                        {r.searchBotsAllowed}/{r.searchBotsTotal}
                      </td>
                      <td className="font-mono-tabular whitespace-nowrap px-4 py-3 font-semibold">
                        {r.schemaTypesCount}
                      </td>
                      <td className="font-mono-tabular whitespace-nowrap px-4 py-3 text-slate-600">
                        {r.wordCount.toLocaleString()}
                      </td>
                      <td className="font-mono-tabular whitespace-nowrap px-4 py-3 text-right text-slate-600">
                        {r.ttfbMs} ms
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* CTA + Recommended Stack */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-blue-200 bg-blue-50/50 p-6 lg:col-span-5">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                100% Free Unlimited Auditor
              </div>
              <h2 className="mt-2 text-xl font-extrabold text-slate-900">
                Where does your website rank against these 15 leaders?
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Run an instant free crawl to see your exact 6-pillar GEO score, 12-bot AI access matrix, and auto-generated `/llms.txt` + JSON-LD fixes.
              </p>
              <Link
                href="/"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700"
              >
                Audit Your Website Free
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">
                Recommended Tools to Close GEO &amp; Speed Gaps
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {AFFILIATE_PARTNERS.slice(0, 4).map((partner) => (
                  <div
                    key={partner.slug}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 p-4"
                  >
                    <div>
                      <p className="text-xs font-extrabold text-slate-900">{partner.name}</p>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                        {partner.tagline}
                      </p>
                    </div>
                    <a
                      href={`/go/${partner.slug}?src=benchmarks`}
                      target="_blank"
                      rel="sponsored nofollow noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline"
                    >
                      {partner.ctaLabel}
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3 text-xs">
                {COMPARISON_MATCHUPS.map((m) => (
                  <Link
                    key={m.slug}
                    href={`/compare/${m.slug}`}
                    className="rounded-md bg-slate-100 px-2.5 py-1 font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-700"
                  >
                    {m.title.split(':')[0]}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </article>
      </main>
    </div>
  );
}
