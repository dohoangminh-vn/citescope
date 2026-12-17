'use client';

import React from 'react';
import Link from 'next/link';
import { ExternalLink, Sparkles, ArrowRight } from 'lucide-react';
import type { AuditReport } from '@/lib/geo/types';
import { getRecommendedPartnersForPillars } from '@/data/partners';

export function RecommendedStack({ report }: { report: AuditReport }) {
  const weakPillars = report.pillars
    .filter((p) => p.percentage < 95)
    .sort((a, b) => a.percentage - b.percentage)
    .map((p) => p.id);

  const partners = getRecommendedPartnersForPillars(
    weakPillars.length > 0 ? weakPillars : ['crawler_access', 'content_citability', 'trust_attribution']
  );

  const weakestLabel =
    report.pillars.slice().sort((a, b) => a.percentage - b.percentage)[0]?.label ??
    'AI Search Visibility';

  return (
    <section className="surface-card rounded-2xl p-6">
      <div className="flex flex-col justify-between gap-2 border-b border-slate-200 pb-4 dark:border-slate-800 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Matched to {report.hostname}&apos;s Audit ({weakestLabel})
          </div>
          <h3 className="mt-1 text-base font-extrabold text-slate-900 dark:text-white">
            Recommended Tools to Accelerate Your GEO Fixes
          </h3>
        </div>
        <Link
          href="/tools"
          className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline dark:text-blue-400"
        >
          Compare all 6 tools
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
        {partners.map((partner) => (
          <div
            key={partner.slug}
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded bg-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {partner.category}
                </span>
                <span className="font-mono-tabular text-[10px] font-semibold text-slate-500">
                  {partner.pricingNote.split('·')[0]}
                </span>
              </div>
              <h4 className="mt-2.5 text-sm font-extrabold text-slate-900 dark:text-white">
                {partner.name}
              </h4>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {partner.diagnosticPitch}
              </p>
            </div>

            <a
              href={`/go/${partner.slug}?src=audit-diagnostic&host=${encodeURIComponent(
                report.hostname
              )}`}
              target="_blank"
              rel="sponsored nofollow noopener noreferrer"
              className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-700"
            >
              <span>{partner.ctaLabel}</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        ))}
      </div>

      <p className="mt-3 text-[11px] text-slate-400">
        Disclosure: CiteScope is 100% free and unlimited to use. Clicking partner recommendations may earn CiteScope a referral commission at zero cost to you.
      </p>
    </section>
  );
}
