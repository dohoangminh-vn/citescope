import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowLeft, ExternalLink, Check, AlertCircle } from 'lucide-react';
import { COMPARISON_MATCHUPS, getPartnerBySlug } from '@/data/partners';

export function generateStaticParams() {
  return COMPARISON_MATCHUPS.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const matchup = COMPARISON_MATCHUPS.find((m) => m.slug === slug);
  if (!matchup) return { title: 'Comparison Not Found — CiteScope' };
  return {
    title: `${matchup.title} — CiteScope`,
    description: matchup.answerFirstVerdict,
  };
}

export default async function PartnerComparisonPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const matchup = COMPARISON_MATCHUPS.find((m) => m.slug === slug);
  if (!matchup) notFound();

  const partnerA = getPartnerBySlug(matchup.partnerASlug);
  const partnerB = getPartnerBySlug(matchup.partnerBSlug);
  if (!partnerA || !partnerB) notFound();

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: matchup.faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link href="/tools" className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 hover:text-blue-600">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            All GEO Tools &amp; Comparisons
          </Link>
          <Link href="/" className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-600">
            Free Site Audit
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6">
        <article className="space-y-8">
          {/* Answer-First Header */}
          <div className="rounded-2xl border border-slate-200 bg-white p-7">
            <p className="font-mono-tabular text-xs font-bold uppercase tracking-wider text-blue-700">
              Head-to-Head Buying Verdict · Updated 2026–2027
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
              {matchup.title}
            </h1>
            <p className="mt-2 text-sm text-slate-500">{matchup.subtitle}</p>

            <div className="mt-5 rounded-xl border border-blue-200 bg-blue-50/50 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
                Direct Answer Verdict
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
                {matchup.answerFirstVerdict}
              </p>
            </div>
          </div>

          {/* Side-by-Side Comparison Matrix */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
                    <th className="px-5 py-3">Evaluation Criterion</th>
                    <th className="px-5 py-3 text-blue-700">{partnerA.name}</th>
                    <th className="px-5 py-3 text-orange-700">{partnerB.name}</th>
                    <th className="px-5 py-3 text-right">Edge</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {matchup.criteriaRows.map((row) => (
                    <tr key={row.criterion}>
                      <td className="px-5 py-4 font-bold text-slate-900">{row.criterion}</td>
                      <td className="px-5 py-4 text-slate-700">{row.partnerAValue}</td>
                      <td className="px-5 py-4 text-slate-700">{row.partnerBValue}</td>
                      <td className="whitespace-nowrap px-5 py-4 text-right font-bold">
                        {row.winner === 'A'
                          ? partnerA.name.split(' ')[0]
                          : row.winner === 'B'
                            ? partnerB.name.split(' ')[0]
                            : 'Tie'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Dual Partner Cards */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {[partnerA, partnerB].map((p) => (
              <div
                key={p.slug}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6"
              >
                <div>
                  <h2 className="text-lg font-extrabold text-slate-950">{p.name}</h2>
                  <p className="font-mono-tabular mt-1 text-xs font-semibold text-slate-500">
                    {p.pricingNote}
                  </p>
                  <p className="mt-2.5 text-xs leading-relaxed text-slate-600">{p.bestFor}</p>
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
                        <span>{con}</span>
                      </p>
                    ))}
                  </div>
                </div>
                <a
                  href={`/go/${p.slug}?src=compare-${matchup.slug}`}
                  target="_blank"
                  rel="sponsored nofollow noopener noreferrer"
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-600"
                >
                  <span>{p.ctaLabel}</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            ))}
          </div>

          {/* FAQ Section */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-extrabold text-slate-950">Frequently Asked Questions</h2>
            <div className="mt-4 space-y-4">
              {matchup.faqs.map((faq) => (
                <div key={faq.question}>
                  <h3 className="text-sm font-bold text-slate-900">{faq.question}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{faq.answer}</p>
                </div>
              ))}
            </div>
          </section>
        </article>
      </main>
    </div>
  );
}
