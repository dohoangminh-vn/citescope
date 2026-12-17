'use client';

import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Copy,
  Check,
  Filter,
} from 'lucide-react';
import type { CheckStatus, DiagnosticCheck, PillarId, PillarScore } from '@/lib/geo/types';

interface DiagnosticBreakdownProps {
  checks: DiagnosticCheck[];
  pillars: PillarScore[];
}

export function DiagnosticBreakdown({ checks, pillars }: DiagnosticBreakdownProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | 'action' | 'pass'>('all');
  const [pillarFilter, setPillarFilter] = useState<'all' | PillarId>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return checks.filter((c) => {
      if (statusFilter === 'action' && c.status === 'pass') return false;
      if (statusFilter === 'pass' && c.status !== 'pass') return false;
      if (pillarFilter !== 'all' && c.pillar !== pillarFilter) return false;
      return true;
    });
  }, [checks, statusFilter, pillarFilter]);

  const handleCopySnippet = async (id: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore
    }
  };

  const statusMeta: Record<
    CheckStatus,
    { label: string; badgeClass: string; icon: React.ComponentType<{ className?: string }> }
  > = {
    pass: {
      label: 'Pass',
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-900',
      icon: CheckCircle2,
    },
    warn: {
      label: 'Optimize',
      badgeClass: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-900',
      icon: AlertTriangle,
    },
    fail: {
      label: 'Fix Required',
      badgeClass: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-900',
      icon: XCircle,
    },
  };

  const pillarLabelMap = Object.fromEntries(pillars.map((p) => [p.id, p.shortLabel]));

  return (
    <div className="space-y-4">
      {/* Filter Controls */}
      <div className="surface-card flex flex-col justify-between gap-3 rounded-xl p-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-1.5">
          <Filter className="mr-1 h-4 w-4 text-slate-400" aria-hidden="true" />
          {(
            [
              { id: 'all', label: `All Checks (${checks.length})` },
              {
                id: 'action',
                label: `Action Needed (${checks.filter((c) => c.status !== 'pass').length})`,
              },
              {
                id: 'pass',
                label: `Passed (${checks.filter((c) => c.status === 'pass').length})`,
              },
            ] as const
          ).map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setStatusFilter(btn.id)}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                statusFilter === btn.id
                  ? 'bg-slate-900 text-white dark:bg-blue-600'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="pillar-select" className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Pillar:
          </label>
          <select
            id="pillar-select"
            value={pillarFilter}
            onChange={(e) => setPillarFilter(e.target.value as 'all' | PillarId)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <option value="all">All 6 Pillars</option>
            {pillars.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label} ({p.score}/{p.maxScore})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Diagnostic List */}
      <div className="space-y-3">
        {filtered.map((check) => {
          const meta = statusMeta[check.status];
          const Icon = meta.icon;
          return (
            <article
              key={check.id}
              className="surface-card rounded-xl p-5 transition-colors hover:border-slate-300 dark:hover:border-slate-700"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-bold ${meta.badgeClass}`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {meta.label}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {check.title}
                      </h3>
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {pillarLabelMap[check.pillar] ?? check.pillar}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                      {check.summary}
                    </p>
                  </div>
                </div>

                {/* Right Score & Effort */}
                <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                  <span className="font-mono-tabular text-sm font-extrabold text-slate-900 dark:text-white">
                    {check.score}/{check.maxScore}{' '}
                    <span className="text-xs font-normal text-slate-400">pts</span>
                  </span>
                  <div className="flex items-center gap-1.5">
                    {check.potentialGain > 0 && (
                      <span className="font-mono-tabular rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700 dark:bg-blue-950/70 dark:text-blue-300">
                        +{check.potentialGain} pts gain
                      </span>
                    )}
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                      {check.effort}
                    </span>
                  </div>
                </div>
              </div>

              {/* Crawled Evidence + Fix */}
              <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-3.5 dark:border-slate-800/80 md:grid-cols-2">
                <div className="rounded-lg bg-slate-50 px-3.5 py-2.5 dark:bg-slate-900/70">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Measured Live Evidence
                  </p>
                  <p className="font-mono-tabular mt-1 break-words text-xs text-slate-700 dark:text-slate-300">
                    {check.evidence}
                  </p>
                </div>
                <div className="rounded-lg bg-blue-50/50 px-3.5 py-2.5 dark:bg-blue-950/20">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                    Actionable Fix Playbook
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    {check.recommendation}
                  </p>
                </div>
              </div>

              {check.codeSnippet && (
                <div className="mt-3">
                  <div className="flex items-center justify-between rounded-t-lg bg-slate-900 px-3.5 py-1.5 text-[11px] text-slate-300">
                    <span className="font-mono-tabular">Quick Patch Snippet</span>
                    <button
                      type="button"
                      onClick={() => handleCopySnippet(check.id, check.codeSnippet!)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold text-slate-200 hover:bg-slate-800"
                    >
                      {copiedId === check.id ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" aria-hidden="true" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="font-mono-tabular overflow-x-auto rounded-b-lg bg-slate-950 p-3.5 text-xs text-slate-200">
                    {check.codeSnippet}
                  </pre>
                </div>
              )}
            </article>
          );
        })}

        {filtered.length === 0 && (
          <div className="surface-card rounded-xl py-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No diagnostic checks match this filter.
          </div>
        )}
      </div>
    </div>
  );
}
