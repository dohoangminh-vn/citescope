'use client';

import React, { useState } from 'react';
import { CheckCircle2, XCircle, ChevronDown, ChevronUp, ShieldAlert, Search } from 'lucide-react';
import type { AiBotRuleResult, RobotsAnalysis } from '@/lib/geo/types';

function BotTable({
  title,
  subtitle,
  bots,
  icon,
}: {
  title: string;
  subtitle: string;
  bots: AiBotRuleResult[];
  icon: React.ReactNode;
}) {
  return (
    <div className="surface-card overflow-hidden rounded-xl">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          {icon}
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
          </div>
        </div>
        <span className="font-mono-tabular rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
          {bots.filter((b) => b.allowed).length}/{bots.length} Allowed
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
              <th className="px-5 py-2.5">Crawler</th>
              <th className="px-4 py-2.5">Vendor</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5">Matched Rule</th>
              <th className="hidden px-4 py-2.5 md:table-cell">Role in AI Ecosystem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
            {bots.map((bot) => (
              <tr
                key={bot.botName}
                className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/30"
              >
                <td className="font-mono-tabular whitespace-nowrap px-5 py-3 font-semibold text-slate-900 dark:text-slate-100">
                  {bot.botName}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600 dark:text-slate-300">{bot.vendor}</td>
                <td className="whitespace-nowrap px-4 py-3">
                  {bot.allowed ? (
                    <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Allowed
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-red-50 px-2.5 py-0.5 font-semibold text-red-700 dark:bg-red-950/60 dark:text-red-300">
                      <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      Blocked
                    </span>
                  )}
                </td>
                <td className="font-mono-tabular px-4 py-3 text-[11px] text-slate-600 dark:text-slate-400">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    [{bot.matchedAgent}]
                  </span>{' '}
                  {bot.matchedDirective}
                </td>
                <td className="hidden px-4 py-3 text-slate-500 dark:text-slate-400 md:table-cell">
                  {bot.purpose}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function BotAccessMatrix({ robots }: { robots: RobotsAnalysis }) {
  const [showRaw, setShowRaw] = useState(false);

  const searchBots = robots.bots.filter(
    (b) => b.category === 'search' || b.category === 'assistant'
  );
  const trainingBots = robots.bots.filter((b) => b.category === 'training');

  return (
    <div className="space-y-5">
      <BotTable
        title="AI Search & Live Citation Crawlers"
        subtitle="Blocking these removes your brand from real-time ChatGPT, Perplexity, Claude, and Gemini citations."
        bots={searchBots}
        icon={<Search className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />}
      />

      <BotTable
        title="AI Foundation Model Training Crawlers"
        subtitle="Optional policy layer: you can restrict training scrapers while keeping AI search citations open."
        bots={trainingBots}
        icon={<ShieldAlert className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />}
      />

      {/* Raw robots.txt Inspector */}
      <div className="surface-card rounded-xl">
        <button
          type="button"
          onClick={() => setShowRaw((v) => !v)}
          aria-expanded={showRaw}
          className="flex w-full cursor-pointer items-center justify-between px-5 py-3.5 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/40"
        >
          <span>
            Inspect Live <code className="font-mono-tabular">{robots.rawUrl}</code>{' '}
            <span className="font-mono-tabular text-slate-400">
              ({robots.found ? `HTTP ${robots.statusCode} · ${robots.byteLength} bytes` : `Not found · HTTP ${robots.statusCode ?? 'N/A'}`})
            </span>
          </span>
          {showRaw ? (
            <ChevronUp className="h-4 w-4 text-slate-400" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-400" aria-hidden="true" />
          )}
        </button>
        {showRaw && (
          <div className="border-t border-slate-200 p-4 dark:border-slate-800">
            <pre className="font-mono-tabular max-h-72 overflow-auto rounded-lg bg-slate-950 p-4 text-xs leading-relaxed text-slate-200">
              {robots.rawText || '# No robots.txt returned by server.'}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
