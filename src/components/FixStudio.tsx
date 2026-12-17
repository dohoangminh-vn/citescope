'use client';

import React, { useEffect, useState } from 'react';
import {
  FileCode2,
  Shield,
  Braces,
  Award,
  Copy,
  Check,
  Download,
} from 'lucide-react';
import type { AuditReport } from '@/lib/geo/types';

type FixTab = 'llms' | 'robots' | 'jsonld' | 'badge';
type RobotsPolicyMode = 'smart' | 'allowAll' | 'strict';

function downloadTextFile(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function FixStudio({ report }: { report: AuditReport }) {
  const [tab, setTab] = useState<FixTab>('llms');
  const [llmsDraft, setLlmsDraft] = useState(report.fixKit.llmsTxt);
  const [robotsMode, setRobotsMode] = useState<RobotsPolicyMode>('smart');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    setLlmsDraft(report.fixKit.llmsTxt);
  }, [report.id, report.fixKit.llmsTxt]);

  const activeRobotsContent =
    robotsMode === 'smart'
      ? report.fixKit.robotsTxtSmartPolicy
      : robotsMode === 'allowAll'
        ? report.fixKit.robotsTxtAllowAllPolicy
        : report.fixKit.robotsTxtStrictPolicy;

  const estimatedLlmsTokens = Math.ceil(llmsDraft.length / 4);

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // ignore
    }
  };

  const tabs: Array<{ id: FixTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'llms', label: 'llms.txt Generator', icon: FileCode2 },
    { id: 'robots', label: 'robots.txt AI Policy', icon: Shield },
    { id: 'jsonld', label: 'JSON-LD Schema Patch', icon: Braces },
    { id: 'badge', label: 'Viral GEO Badge', icon: Award },
  ];

  return (
    <div className="surface-card overflow-hidden rounded-2xl">
      {/* Studio Header & Tabs */}
      <div className="border-b border-slate-200 bg-slate-50/70 px-5 pt-4 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="mb-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              Production Fix Studio — Tailored for {report.hostname}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Synthesized directly from your crawled headings, metadata, sitemap, and internal links. Ready to deploy.
            </p>
          </div>
        </div>
        <div role="tablist" aria-label="Production fix generators" className="flex flex-wrap gap-1">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setTab(t.id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-t-lg border-x border-t px-3.5 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-slate-200 bg-white text-blue-700 dark:border-slate-700 dark:bg-[#111827] dark:text-blue-400'
                    : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Studio Body */}
      <div className="p-5">
        {tab === 'llms' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs text-slate-600 dark:text-slate-300">
                Save to <code className="font-mono-tabular rounded bg-slate-100 px-1.5 py-0.5 font-semibold dark:bg-slate-800">/public/llms.txt</code>{' '}
                · Editable draft ·{' '}
                <span className="font-mono-tabular font-semibold text-blue-600 dark:text-blue-400">
                  ~{estimatedLlmsTokens.toLocaleString()} tokens
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy('llms', llmsDraft)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  {copiedKey === 'llms' ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {copiedKey === 'llms' ? 'Copied' : 'Copy'}
                </button>
                <button
                  type="button"
                  onClick={() => downloadTextFile('llms.txt', llmsDraft)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Download llms.txt
                </button>
              </div>
            </div>
            <label htmlFor="llms-editor" className="sr-only">
              Editable llms.txt content
            </label>
            <textarea
              id="llms-editor"
              value={llmsDraft}
              onChange={(e) => setLlmsDraft(e.target.value)}
              rows={15}
              spellCheck={false}
              className="font-mono-tabular w-full rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs leading-relaxed text-slate-100 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
          </div>
        )}

        {tab === 'robots' && (
          <div className="space-y-4">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'smart', label: 'Smart Citation Only (Recommended)' },
                    { id: 'allowAll', label: 'Max AI Visibility' },
                    { id: 'strict', label: 'Strict Block All AI' },
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setRobotsMode(mode.id)}
                    className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      robotsMode === mode.id
                        ? 'bg-slate-900 text-white dark:bg-blue-600'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy('robots', activeRobotsContent)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  {copiedKey === 'robots' ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {copiedKey === 'robots' ? 'Copied' : 'Copy'}
                </button>
                <button
                  type="button"
                  onClick={() => downloadTextFile('robots.txt', activeRobotsContent)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Download robots.txt
                </button>
              </div>
            </div>
            <pre className="font-mono-tabular max-h-96 overflow-auto rounded-xl bg-slate-950 p-4 text-xs leading-relaxed text-slate-100">
              {activeRobotsContent}
            </pre>
          </div>
        )}

        {tab === 'jsonld' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Paste inside <code className="font-mono-tabular rounded bg-slate-100 px-1.5 py-0.5 font-semibold dark:bg-slate-800">&lt;head&gt;</code> — declares linked{' '}
                <span className="font-semibold">Organization + WebSite + FAQPage</span> entity graph.
              </p>
              <button
                type="button"
                onClick={() => handleCopy('jsonld', report.fixKit.jsonLdPatch)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
              >
                {copiedKey === 'jsonld' ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {copiedKey === 'jsonld' ? 'Copied Patch' : 'Copy JSON-LD Script'}
              </button>
            </div>
            <pre className="font-mono-tabular max-h-96 overflow-auto rounded-xl bg-slate-950 p-4 text-xs leading-relaxed text-emerald-300">
              {report.fixKit.jsonLdPatch}
            </pre>
          </div>
        )}

        {tab === 'badge' && (
          <div className="space-y-4">
            <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900/60 sm:flex-row sm:items-center">
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Live Dynamic SVG Verification Badge
                </h4>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  Embed your verified AI Search Readiness badge in GitHub READMEs, docs, or site footers. Clicking links directly to your live audit report.
                </p>
              </div>
              <div className="shrink-0 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-950">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/api/badge?id=${encodeURIComponent(report.id)}`}
                  alt={`CiteScope GEO Score ${report.overallScore}/100`}
                  height={28}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Markdown Embed (GitHub README)
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy('badge-md', report.fixKit.embedBadgeMarkdown)}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400"
                  >
                    {copiedKey === 'badge-md' ? 'Copied!' : 'Copy'}
                  </button>
                </div>
                <pre className="font-mono-tabular overflow-x-auto rounded-lg bg-slate-950 p-3 text-xs text-slate-200">
                  {report.fixKit.embedBadgeMarkdown}
                </pre>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    HTML Embed (Docs / Footer)
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy('badge-html', report.fixKit.embedBadgeHtml)}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400"
                  >
                    {copiedKey === 'badge-html' ? 'Copied!' : 'Copy'}
                  </button>
                </div>
                <pre className="font-mono-tabular overflow-x-auto rounded-lg bg-slate-950 p-3 text-xs text-slate-200">
                  {report.fixKit.embedBadgeHtml}
                </pre>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
