'use client';

import React from 'react';
import Link from 'next/link';
import { Trash2, ExternalLink, ArrowUpRight, Database, Download } from 'lucide-react';
import type { AuditSummaryRow } from '@/lib/geo/types';
import { ScoreTrendChart } from './Charts';

interface HistoryDashboardProps {
  audits: AuditSummaryRow[];
  onLoadAudit: (id: string) => void;
  onDeleteAudit: (id: string) => void;
  agencyName: string;
}

function escapeCsvCell(val: string | number | boolean): string {
  const s = String(val);
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function HistoryDashboard({
  audits,
  onLoadAudit,
  onDeleteAudit,
  agencyName,
}: HistoryDashboardProps) {
  const handleExportCsv = () => {
    const header = [
      'Audit ID',
      'Audited At',
      'Hostname',
      'Final URL',
      'GEO Score',
      'Grade',
      'Tier',
      'Search Bots Allowed',
      'Search Bots Total',
      'llms.txt Valid',
      'TTFB (ms)',
    ];
    const rows = audits.map((a) => [
      a.id,
      a.createdAt,
      a.hostname,
      a.finalUrl,
      a.overallScore,
      a.grade,
      a.readinessTier,
      a.searchBotsAllowed,
      a.searchBotsTotal,
      a.llmsFound ? 'Yes' : 'No',
      a.ttfbMs,
    ]);
    const csv = [header, ...rows].map((r) => r.map(escapeCsvCell).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `citescope-audits-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            <Database className="h-3.5 w-3.5" aria-hidden="true" />
            Persisted in Native SQLite (node:sqlite)
          </div>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Audit Archive & Score Trajectory
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Every live crawl is stored with a permanent shareable report URL so you can prove client GEO improvements over time.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono-tabular text-xs font-semibold text-slate-500">
            {audits.length} saved audit(s)
          </span>
          {audits.length > 0 && (
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Export CSV
            </button>
          )}
        </div>
      </div>

      {audits.length >= 2 && (
        <div className="surface-card rounded-2xl p-5">
          <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Recent GEO Readiness Scores Across Audited Domains
          </h3>
          <ScoreTrendChart
            points={audits.map((a) => ({
              label: new Date(a.createdAt).toLocaleDateString(),
              score: a.overallScore,
              host: a.hostname,
            }))}
          />
        </div>
      )}

      {audits.length === 0 ? (
        <div className="surface-card rounded-2xl py-16 text-center">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            No saved audits yet
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Run a live audit on the Live Audit tab and it will be persisted here automatically.
          </p>
        </div>
      ) : (
        <div className="surface-card overflow-hidden rounded-2xl">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                  <th className="px-5 py-3">Domain</th>
                  <th className="px-4 py-3">GEO Score</th>
                  <th className="px-4 py-3">AI Search Bots</th>
                  <th className="px-4 py-3">llms.txt</th>
                  <th className="px-4 py-3">TTFB</th>
                  <th className="px-4 py-3">Audited</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
                {audits.map((row) => {
                  const scorePill =
                    row.overallScore >= 85
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : row.overallScore >= 70
                        ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                        : row.overallScore >= 50
                          ? 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                          : 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300';
                  const reportHref = agencyName
                    ? `/report/${row.id}?agency=${encodeURIComponent(agencyName)}`
                    : `/report/${row.id}`;
                  return (
                    <tr
                      key={row.id}
                      className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/30"
                    >
                      <td className="px-5 py-3.5">
                        <button
                          type="button"
                          onClick={() => onLoadAudit(row.id)}
                          className="cursor-pointer text-left font-bold text-slate-900 hover:text-blue-600 dark:text-white dark:hover:text-blue-400"
                        >
                          {row.hostname}
                        </button>
                        <p className="max-w-xs truncate text-[11px] text-slate-400">
                          {row.finalUrl}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <span
                          className={`font-mono-tabular inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 font-bold ${scorePill}`}
                        >
                          {row.overallScore}/100 · {row.grade}
                        </span>
                      </td>
                      <td className="font-mono-tabular whitespace-nowrap px-4 py-3.5 font-semibold text-slate-700 dark:text-slate-300">
                        {row.searchBotsAllowed}/{row.searchBotsTotal}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <span
                          className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            row.llmsFound
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                          }`}
                        >
                          {row.llmsFound ? 'Valid' : 'Missing'}
                        </span>
                      </td>
                      <td className="font-mono-tabular whitespace-nowrap px-4 py-3.5 text-slate-600 dark:text-slate-300">
                        {row.ttfbMs} ms
                      </td>
                      <td className="font-mono-tabular whitespace-nowrap px-4 py-3.5 text-slate-500 dark:text-slate-400">
                        {new Date(row.createdAt).toLocaleString()}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onLoadAudit(row.id)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                          >
                            Inspect
                            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                          </button>
                          <Link
                            href={reportHref}
                            target="_blank"
                            aria-label={`Open printable report for ${row.hostname}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-blue-600 dark:border-slate-700 dark:text-slate-400"
                          >
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => onDeleteAudit(row.id)}
                            aria-label={`Delete audit for ${row.hostname}`}
                            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-slate-200 text-slate-400 hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:border-slate-700 dark:hover:bg-red-950/40"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
