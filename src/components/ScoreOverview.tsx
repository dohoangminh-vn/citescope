'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ExternalLink,
  Copy,
  Check,
  FileText,
  Clock,
  Bot,
  FileCode2,
  AlignLeft,
  AlertTriangle,
} from 'lucide-react';
import type { AuditReport } from '@/lib/geo/types';
import { ScoreGauge, PillarRadarChart } from './Charts';

interface ScoreOverviewProps {
  report: AuditReport;
  agencyName: string;
}

export function ScoreOverview({ report, agencyName }: ScoreOverviewProps) {
  const [copiedLink, setCopiedLink] = useState(false);

  const reportHref = agencyName
    ? `/report/${report.id}?agency=${encodeURIComponent(agencyName)}`
    : `/report/${report.id}`;

  const handleCopyPermalink = async () => {
    const fullUrl =
      typeof window !== 'undefined' ? `${window.location.origin}${reportHref}` : reportHref;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Clipboard fallback ignored silently
    }
  };

  const shareText = `${report.hostname} scored ${report.overallScore}/100 (${report.grade} · ${report.readinessTier}) on CiteScope AI Search Readiness — ${report.robots.searchBotsAllowed}/${report.robots.searchBotsTotal} AI search bots allowed, llms.txt ${report.llms.found ? 'Active' : 'Missing'}.`;
  const shareUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/report/${report.id}` : '';
  const xIntentHref = `https://x.com/intent/tweet?text=${encodeURIComponent(
    shareText
  )}&url=${encodeURIComponent(shareUrl)}`;

  const quickWins = report.checks.filter((c) => c.potentialGain > 0);
  const totalRecoverable = quickWins.reduce((sum, c) => sum + c.potentialGain, 0);

  return (
    <div className="space-y-5">
      {/* Crawl Warnings (honest transparency if target returned non-200 or WAF challenge) */}
      {report.crawlWarnings.length > 0 && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900/70 dark:bg-amber-950/40 dark:text-amber-200"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          <div className="space-y-1">
            {report.crawlWarnings.map((w, idx) => (
              <p key={idx}>{w}</p>
            ))}
          </div>
        </div>
      )}

      {/* Main Executive Card */}
      <div className="surface-card rounded-2xl p-6 shadow-xs">
        {/* Top Meta Bar */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800 lg:flex-row lg:items-center">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-tabular inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                HTTP {report.httpStatus}
              </span>
              <span className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
                Audited {new Date(report.createdAt).toLocaleString()} · {report.totalAuditMs} ms total
              </span>
            </div>
            <h2 className="mt-1.5 flex items-center gap-2 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
              <span className="truncate">{report.hostname}</span>
              <a
                href={report.finalUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${report.finalUrl} in a new tab`}
                className="text-slate-400 transition-colors hover:text-blue-600 dark:hover:text-blue-400"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </h2>
            <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
              {report.html.title || report.finalUrl}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={xIntentHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <span>Post on X</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={handleCopyPermalink}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {copiedLink ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  <span>Link Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy Share Link</span>
                </>
              )}
            </button>
            <Link
              href={reportHref}
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:bg-blue-600 dark:hover:bg-blue-700"
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>White-Label PDF Report</span>
            </Link>
          </div>
        </div>

        {/* Center Visualization Grid */}
        <div className="mt-6 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Left: Gauge + Summary */}
          <div className="flex flex-col items-center lg:col-span-3">
            <ScoreGauge
              score={report.overallScore}
              grade={report.grade}
              tier={report.readinessTier}
            />
            <p className="mt-3 text-center text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono-tabular font-bold text-slate-800 dark:text-slate-200">
                +{totalRecoverable} pts
              </span>{' '}
              recoverable via {quickWins.length} concrete fixes
            </p>
          </div>

          {/* Middle: 6-Pillar Breakdown Bars */}
          <div className="space-y-3 lg:col-span-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              6-Pillar GEO Score Architecture
            </h3>
            {report.pillars.map((pillar) => {
              const barColor =
                pillar.status === 'pass'
                  ? 'bg-emerald-600 dark:bg-emerald-500'
                  : pillar.status === 'warn'
                    ? 'bg-amber-500'
                    : 'bg-red-600 dark:bg-red-500';
              return (
                <div key={pillar.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {pillar.label}
                    </span>
                    <span className="font-mono-tabular font-semibold text-slate-600 dark:text-slate-300">
                      {pillar.score}/{pillar.maxScore} pts ({pillar.percentage}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                      style={{ width: `${pillar.percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Bespoke SVG Radar */}
          <div className="flex justify-center lg:col-span-4">
            <PillarRadarChart
              primaryPillars={report.pillars}
              primaryLabel={report.hostname}
              size={268}
            />
          </div>
        </div>
      </div>

      {/* 4-Tile Live Telemetry Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="surface-card rounded-xl p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>AI Search Crawlers</span>
            <Bot className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          </div>
          <p className="font-mono-tabular mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            {report.robots.searchBotsAllowed} / {report.robots.searchBotsTotal}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {report.robots.trainingBotsAllowed}/{report.robots.trainingBotsTotal} training bots allowed
          </p>
        </div>

        <div className="surface-card rounded-xl p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>/llms.txt Manifest</span>
            <FileCode2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          </div>
          <p className="font-mono-tabular mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            {report.llms.found && report.llms.validFormat
              ? 'Active'
              : report.llms.isSoft404Html
                ? 'Soft-404'
                : 'Missing'}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {report.llms.found
              ? `~${report.llms.estimatedTokens.toLocaleString()} tokens · ${report.llms.linkCount} links`
              : 'Auto-generated in Fix Studio'}
          </p>
        </div>

        <div className="surface-card rounded-xl p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>Retrieval Latency (TTFB)</span>
            <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          </div>
          <p className="font-mono-tabular mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            {report.ttfbMs} ms
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {(report.html.htmlBytes / 1024).toFixed(1)} KB HTML · {report.html.schemaTypes.length} schema types
          </p>
        </div>

        <div className="surface-card rounded-xl p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>SSR Extractable Words</span>
            <AlignLeft className="h-4 w-4 text-slate-600 dark:text-slate-400" aria-hidden="true" />
          </div>
          <p className="font-mono-tabular mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            {report.html.wordCount.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {report.html.conciseAnswerBlocks} RAG answer blocks · {report.html.statMentionsCount} stats
          </p>
        </div>
      </div>
    </div>
  );
}
