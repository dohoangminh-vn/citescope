'use client';

import React from 'react';
import Link from 'next/link';
import { Printer, ArrowLeft, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import type { AuditReport } from '@/lib/geo/types';
import { ScoreGauge, PillarRadarChart } from './Charts';

export function PrintReportView({
  report,
  agencyName,
}: {
  report: AuditReport;
  agencyName?: string;
}) {
  const brand = agencyName?.trim() || 'CiteScope GEO Intelligence';
  const topFixes = report.checks.filter((c) => c.potentialGain > 0).slice(0, 8);
  const searchBots = report.robots.bots.filter(
    (b) => b.category === 'search' || b.category === 'assistant'
  );

  return (
    <div className="min-h-screen bg-slate-50 py-8 text-slate-900 print:bg-white print:py-0">
      {/* Top Action Bar (hidden when printing) */}
      <div className="no-print mx-auto mb-6 flex max-w-4xl items-center justify-between px-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Studio
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
        >
          <Printer className="h-4 w-4" aria-hidden="true" />
          Print / Save Executive PDF
        </button>
      </div>

      {/* Publication-Grade Report Sheet */}
      <article className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm print:max-w-none print:rounded-none print:border-0 print:p-6 print:shadow-none">
        {/* Masthead */}
        <header className="flex flex-col justify-between gap-4 border-b-2 border-slate-900 pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono-tabular text-[11px] font-bold uppercase tracking-widest text-blue-700">
              {brand} · Executive AI Search Audit
            </p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
              GEO Visibility Report: {report.hostname}
            </h1>
            <p className="mt-0.5 text-xs text-slate-500">{report.finalUrl}</p>
          </div>
          <div className="font-mono-tabular text-right text-xs text-slate-500">
            <p className="font-semibold text-slate-800">Report ID: {report.id}</p>
            <p>{new Date(report.createdAt).toLocaleString()}</p>
            <p>HTTP {report.httpStatus} · TTFB {report.ttfbMs} ms</p>
          </div>
        </header>

        {/* Executive Score Summary */}
        <section className="print-break-avoid mt-6 grid grid-cols-1 items-center gap-6 border-b border-slate-200 pb-6 md:grid-cols-12">
          <div className="flex flex-col items-center md:col-span-4">
            <ScoreGauge
              score={report.overallScore}
              grade={report.grade}
              tier={report.readinessTier}
              size={168}
            />
          </div>
          <div className="space-y-2.5 md:col-span-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Pillar Breakdown
            </h2>
            {report.pillars.map((p) => (
              <div key={p.id} className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">{p.label}</span>
                <span className="font-mono-tabular font-bold text-slate-900">
                  {p.score}/{p.maxScore} ({p.percentage}%)
                </span>
              </div>
            ))}
          </div>
          <div className="flex justify-center md:col-span-4">
            <PillarRadarChart
              primaryPillars={report.pillars}
              primaryLabel={report.hostname}
              size={220}
            />
          </div>
        </section>

        {/* AI Search Crawler Permissions Summary */}
        <section className="print-break-avoid mt-6 border-b border-slate-200 pb-6">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-900">
            1. Live AI Search Crawler Permissions ({report.robots.searchBotsAllowed}/
            {report.robots.searchBotsTotal} Allowed)
          </h2>
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {searchBots.map((bot) => (
              <div
                key={bot.botName}
                className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs"
              >
                <div>
                  <p className="font-mono-tabular font-bold text-slate-900">{bot.botName}</p>
                  <p className="text-[10px] text-slate-500">{bot.vendor}</p>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    bot.allowed
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-red-50 text-red-700'
                  }`}
                >
                  {bot.allowed ? 'Allowed' : 'Blocked'}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Prioritized Remediation Roadmap */}
        <section className="mt-6 border-b border-slate-200 pb-6">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-900">
            2. Priority Remediation Roadmap
          </h2>
          <div className="mt-3 space-y-3">
            {topFixes.map((check) => (
              <div
                key={check.id}
                className="print-break-avoid rounded-xl border border-slate-200 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    {check.status === 'fail' ? (
                      <XCircle className="h-4 w-4 text-red-600" aria-hidden="true" />
                    ) : check.status === 'warn' ? (
                      <AlertTriangle className="h-4 w-4 text-amber-600" aria-hidden="true" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                    )}
                    <h3 className="text-xs font-bold text-slate-900">{check.title}</h3>
                  </div>
                  <span className="font-mono-tabular shrink-0 rounded bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700">
                    +{check.potentialGain} pts · {check.effort}
                  </span>
                </div>
                <p className="font-mono-tabular mt-1.5 text-[11px] text-slate-500">
                  Evidence: {check.evidence}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                  {check.recommendation}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Generated llms.txt Artifact Preview */}
        <section className="print-break-avoid mt-6">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-900">
            3. Ready-to-Deploy /llms.txt Manifest
          </h2>
          <pre className="font-mono-tabular mt-2.5 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-4 text-[11px] leading-relaxed text-slate-800">
            {report.fixKit.llmsTxt}
          </pre>
        </section>

        <footer className="mt-8 flex items-center justify-between border-t border-slate-200 pt-4 text-[11px] text-slate-400">
          <span>Prepared by {brand}</span>
          <span className="font-mono-tabular">Verified live crawl · {report.hostname}</span>
        </footer>
      </article>
    </div>
  );
}
