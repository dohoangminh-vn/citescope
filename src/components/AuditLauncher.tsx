'use client';

import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Globe,
  ShieldCheck,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from 'lucide-react';

const PRESET_DOMAINS = [
  { label: 'vercel.com', url: 'https://vercel.com' },
  { label: 'stripe.com', url: 'https://stripe.com' },
  { label: 'nextjs.org', url: 'https://nextjs.org' },
  { label: 'linear.app', url: 'https://linear.app' },
];

const SCAN_STAGES = [
  'Resolving DNS & enforcing SSRF security checks',
  'Fetching primary HTML & measuring live TTFB latency',
  'Auditing /robots.txt permissions across 12 AI crawlers',
  'Validating /llms.txt & /sitemap.xml AI discovery manifests',
  'Extracting JSON-LD entity graph & Answer-First citability',
  'Synthesizing tailored production fix kit & score',
];

interface AuditLauncherProps {
  url: string;
  onChangeUrl: (val: string) => void;
  onSubmit: (targetUrl?: string) => void;
  isLoading: boolean;
  error: string | null;
  compact?: boolean;
}

export function AuditLauncher({
  url,
  onChangeUrl,
  onSubmit,
  isLoading,
  error,
  compact = false,
}: AuditLauncherProps) {
  const [stageIdx, setStageIdx] = useState(0);

  useEffect(() => {
    if (!isLoading) {
      setStageIdx(0);
      return;
    }
    const interval = setInterval(() => {
      setStageIdx((prev) => (prev < SCAN_STAGES.length - 1 ? prev + 1 : prev));
    }, 650);
    return () => clearInterval(interval);
  }, [isLoading]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <section
      className={`relative overflow-hidden border-b border-slate-200 dark:border-slate-800 ${
        compact ? 'bg-white py-6 dark:bg-[#0D1320]' : 'grid-backdrop bg-slate-50/80 py-12 sm:py-16 dark:bg-[#090D16]'
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className={compact ? 'max-w-4xl' : 'mx-auto max-w-3xl text-center'}>
          {!compact && (
            <>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-xs dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                <Sparkles className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <span>Real-Time Live Crawler · 12 AI Bots · llms.txt · JSON-LD · One-Click Fix Studio</span>
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
                Is your website invisible to{' '}
                <span className="text-blue-600 dark:text-blue-400">AI Search</span>?
              </h1>
              <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
                Paste any live URL. CiteScope crawls your real headers, <code className="font-mono-tabular rounded bg-slate-200/70 px-1.5 py-0.5 text-sm dark:bg-slate-800">robots.txt</code>,{' '}
                <code className="font-mono-tabular rounded bg-slate-200/70 px-1.5 py-0.5 text-sm dark:bg-slate-800">llms.txt</code>, and DOM schema — then generates deploy-ready fixes to win citations in ChatGPT, Perplexity, Claude, and Gemini.
              </p>
            </>
          )}

          {/* Live Audit Command Bar */}
          <form
            onSubmit={handleFormSubmit}
            className={`${compact ? '' : 'mt-8'} flex flex-col gap-2.5 sm:flex-row`}
          >
            <div className="relative flex-1">
              <label htmlFor="audit-url-input" className="sr-only">
                Website URL to audit
              </label>
              <Globe
                className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="audit-url-input"
                type="text"
                value={url}
                onChange={(e) => onChangeUrl(e.target.value)}
                placeholder="Enter any live URL (e.g. stripe.com, vercel.com, yoursite.com)"
                disabled={isLoading}
                className="h-12 w-full rounded-xl border border-slate-300 bg-white pl-11 pr-4 text-sm font-medium text-slate-900 shadow-xs transition-colors placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-600/10 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-blue-500"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading || !url.trim()}
              className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 text-sm font-bold text-white shadow-xs transition-colors hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Crawling Live...</span>
                </>
              ) : (
                <>
                  <span>Run Live GEO Audit</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          {/* Preset Live Targets */}
          <div
            className={`mt-3.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 ${
              compact ? '' : 'justify-center'
            }`}
          >
            <span className="font-medium">Live benchmarks:</span>
            {PRESET_DOMAINS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                disabled={isLoading}
                onClick={() => {
                  onChangeUrl(preset.url);
                  onSubmit(preset.url);
                }}
                className="font-mono-tabular cursor-pointer rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-blue-700 dark:hover:bg-blue-950/60"
              >
                {preset.label}
              </button>
            ))}
            <span className="hidden items-center gap-1 pl-2 text-[11px] text-slate-400 sm:inline-flex">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              SSRF-hardened live crawl · Zero mock scores
            </span>
          </div>

          {/* Error Banner */}
          {error && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-left text-sm text-red-800 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {/* Live 6-Stage Telemetry Progress */}
          {isLoading && (
            <div
              role="status"
              aria-live="polite"
              className="surface-card mt-5 rounded-xl p-4 text-left shadow-xs"
            >
              <div className="mb-3 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <span>Live Telemetry Pipeline</span>
                <span className="font-mono-tabular text-blue-600 dark:text-blue-400">
                  Stage {stageIdx + 1} / {SCAN_STAGES.length}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {SCAN_STAGES.map((stage, i) => {
                  const done = i < stageIdx;
                  const active = i === stageIdx;
                  return (
                    <div
                      key={stage}
                      className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs ${
                        active
                          ? 'bg-blue-50 font-semibold text-blue-800 dark:bg-blue-950/60 dark:text-blue-200'
                          : done
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-slate-400 dark:text-slate-600'
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      ) : active ? (
                        <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" aria-hidden="true" />
                      ) : (
                        <span className="h-3.5 w-3.5 shrink-0 rounded-full border border-current opacity-40" />
                      )}
                      <span className="truncate">{stage}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
