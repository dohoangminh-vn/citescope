import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowLeft, Check, AlertCircle, ExternalLink, ArrowRight } from 'lucide-react';
import { AFFILIATE_PARTNERS, COMPARISON_MATCHUPS } from '@/data/partners';

export const metadata: Metadata = {
  title: 'Best AI Search (GEO), SEO & Fast Edge Hosting Tools 2026–2027 — CiteScope',
  description:
    'Objective comparison of the top AI visibility trackers, NLP content optimizers, sub-200ms edge hosting stacks, and B2B CRMs to improve ChatGPT, Perplexity, and Gemini citations.',
};

export default function ToolsDirectoryPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Recommended GEO, AI Visibility, Edge Hosting & CRM Tools (2026-2027)',
    numberOfItems: AFFILIATE_PARTNERS.length,
    itemListElement: AFFILIATE_PARTNERS.map((p, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      item: {
        '@type': 'SoftwareApplication',
        name: p.name,
        applicationCategory: p.category,
        description: p.tagline,
      },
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
            <Link href="/benchmarks" className="hover:text-slate-900">
              Benchmarks
            </Link>
            <Link href="/tools" className="text-blue-600">
              GEO Tools
            </Link>
            <Link href="/partner-desk" className="hover:text-slate-900">
              Partner Desk
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-10 px-4 py-12 sm:px-6">
        <article className="space-y-10">
          <div className="max-w-3xl">
            <p className="font-mono-tabular text-xs font-bold uppercase tracking-wider text-blue-700">
              Independent GEO Stack Directory · 2026–2027
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">
              Best Tools to Fix AI Search Visibility, Content Citability &amp; TTFB Speed
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              CiteScope is 100% free to run technical GEO audits and synthesize{' '}
              <code className="font-mono-tabular">/llms.txt</code> and JSON-LD fixes. When your audit reveals deeper multi-keyword tracking, NLP content optimization, hosting latency, or CRM attribution gaps, these six vetted platforms cover each layer cleanly.
            </p>
            <p className="mt-2 text-xs text-slate-400">
              Affiliate disclosure: Outbound partner links use <code className="font-mono-tabular">rel=&quot;sponsored nofollow&quot;</code>. CiteScope may earn a referral commission at zero extra cost to you, keeping our live GEO crawler free forever.
            </p>
          </div>

          {/* Comparison Overview Table */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-4 py-3">Platform</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Best For</th>
                    <th className="whitespace-nowrap px-4 py-3">Starting Pricing</th>
                    <th className="whitespace-nowrap px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {AFFILIATE_PARTNERS.map((p) => (
                    <tr key={p.slug} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5 font-extrabold text-slate-900">{p.name}</td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">{p.category}</td>
                      <td className="px-4 py-3.5 text-slate-700">{p.bestFor}</td>
                      <td className="font-mono-tabular whitespace-nowrap px-4 py-3.5 text-xs font-semibold text-slate-800">
                        {p.pricingNote}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right">
                        <a
                          href={`/go/${p.slug}?src=tools-table`}
                          target="_blank"
                          rel="sponsored nofollow noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-600"
                        >
                          Visit
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Detailed Cards with Pros/Cons */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {AFFILIATE_PARTNERS.map((p) => (
              <section
                key={p.slug}
                id={p.slug}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700">
                      {p.category}
                    </span>
                    <span className="font-mono-tabular text-[11px] font-semibold text-slate-500">
                      {p.pricingNote}
                    </span>
                  </div>
                  <h2 className="mt-3 text-lg font-extrabold text-slate-950">{p.name}</h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{p.tagline}</p>

                  <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs">
                    {p.pros.map((pro) => (
                      <p key={pro} className="flex items-start gap-2 text-slate-700">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
                        <span>{pro}</span>
                      </p>
                    ))}
                    {p.cons.map((con) => (
                      <p key={con} className="flex items-start gap-2 text-slate-500">
                        <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
                        <span>Caveat: {con}</span>
                      </p>
                    ))}
                  </div>
                </div>

                <a
                  href={`/go/${p.slug}?src=tools-card`}
                  target="_blank"
                  rel="sponsored nofollow noopener noreferrer"
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700"
                >
                  <span>{p.ctaLabel}</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </section>
            ))}
          </div>

          {/* Head-to-Head Comparison Links (High Buyer-Intent SEO) */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-extrabold text-slate-950">
              Head-to-Head Buying Comparisons
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
              {COMPARISON_MATCHUPS.map((m) => (
                <Link
                  key={m.slug}
                  href={`/compare/${m.slug}`}
                  className="group rounded-xl border border-slate-200 p-4 transition-colors hover:border-blue-300 hover:bg-blue-50/30"
                >
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-700">
                    {m.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-600">{m.subtitle}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-blue-600">
                    Read verdict
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </article>
      </main>
    </div>
  );
}
