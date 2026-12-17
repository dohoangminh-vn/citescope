'use client';

import React, { useState } from 'react';
import { Swords, Loader2, AlertCircle, Trophy, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import type { ComparisonReport } from '@/lib/geo/types';
import { PillarRadarChart } from './Charts';

const BATTLE_PRESETS = [
  { label: 'vercel.com vs netlify.com', a: 'https://vercel.com', b: 'https://netlify.com' },
  { label: 'nextjs.org vs astro.build', a: 'https://nextjs.org', b: 'https://astro.build' },
  { label: 'stripe.com vs paddle.com', a: 'https://stripe.com', b: 'https://paddle.com' },
];

export function CompetitorBattle({
  onAuditsUpdated,
}: {
  onAuditsUpdated: () => void;
}) {
  const [primaryUrl, setPrimaryUrl] = useState('https://vercel.com');
  const [competitorUrl, setCompetitorUrl] = useState('https://netlify.com');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [battle, setBattle] = useState<ComparisonReport | null>(null);

  const runBattle = async (urlA?: string, urlB?: string) => {
    const a = (urlA ?? primaryUrl).trim();
    const b = (urlB ?? competitorUrl).trim();
    if (!a || !b) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ primaryUrl: a, competitorUrl: b }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Comparison failed.');
        return;
      }
      setBattle(data as ComparisonReport);
      onAuditsUpdated();
    } catch {
      setError('Network error running parallel competitor crawl.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runBattle();
  };

  const formatTargetLabel = (
    target: { hostname: string; finalUrl: string },
    other: { hostname: string; finalUrl: string }
  ) => {
    if (target.hostname !== other.hostname) return target.hostname;
    try {
      const p = new URL(target.finalUrl).pathname || '/';
      return `${target.hostname}${p}`;
    } catch {
      return target.finalUrl;
    }
  };

  const primaryDisplay = battle
    ? formatTargetLabel(battle.primary, battle.competitor)
    : '';
  const competitorDisplay = battle
    ? formatTargetLabel(battle.competitor, battle.primary)
    : '';

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      {/* Battle Launcher */}
      <div className="surface-card rounded-2xl p-6 shadow-xs">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-bold text-orange-700 dark:bg-orange-950/60 dark:text-orange-300">
            <Swords className="h-3.5 w-3.5" aria-hidden="true" />
            Parallel Live GEO Head-to-Head
          </div>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Competitor AI Citation Battle Mode
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Crawl your website and your top rival simultaneously. Compare AI bot permissions, <code className="font-mono-tabular">llms.txt</code>, schema depth, and extract the exact moves required to outrank them inside ChatGPT & Perplexity.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-11">
          <div className="md:col-span-4">
            <label htmlFor="battle-primary" className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
              Your Website (Blue)
            </label>
            <input
              id="battle-primary"
              type="text"
              value={primaryUrl}
              onChange={(e) => setPrimaryUrl(e.target.value)}
              disabled={loading}
              placeholder="https://yoursite.com"
              className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm font-medium text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
          <div className="flex items-end justify-center pb-2.5 text-xs font-extrabold uppercase text-slate-400 md:col-span-1">
            VS
          </div>
          <div className="md:col-span-4">
            <label htmlFor="battle-competitor" className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
              Competitor Website (Orange)
            </label>
            <input
              id="battle-competitor"
              type="text"
              value={competitorUrl}
              onChange={(e) => setCompetitorUrl(e.target.value)}
              disabled={loading}
              placeholder="https://competitor.com"
              className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm font-medium text-slate-900 focus:border-orange-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
          <div className="flex items-end md:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-bold text-white transition-colors hover:bg-slate-800 disabled:opacity-60 dark:bg-blue-600 dark:hover:bg-blue-700"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Crawling...</span>
                </>
              ) : (
                <>
                  <Swords className="h-4 w-4" aria-hidden="true" />
                  <span>Battle</span>
                </>
              )}
            </button>
          </div>
        </form>

        <div className="mt-3.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span>Quick matchups:</span>
          {BATTLE_PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              disabled={loading}
              onClick={() => {
                setPrimaryUrl(p.a);
                setCompetitorUrl(p.b);
                runBattle(p.a, p.b);
              }}
              className="font-mono-tabular cursor-pointer rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            >
              {p.label}
            </button>
          ))}
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Battle Results */}
      {battle && (
        <div className="space-y-6">
          {/* Scoreboard Banner */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="surface-card flex flex-col justify-between rounded-2xl p-6 lg:col-span-7">
              <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-amber-500" aria-hidden="true" />
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                    {battle.winner === 'tie'
                      ? 'Dead Heat in AI Search Readiness'
                      : `${
                          battle.winner === 'primary'
                            ? primaryDisplay
                            : competitorDisplay
                        } Leads by ${Math.abs(battle.overallDiff)} pts`}
                  </h3>
                </div>
                <span className="font-mono-tabular text-xs text-slate-500">
                  Live parallel crawl
                </span>
              </div>

              <div className="my-5 grid grid-cols-2 gap-4">
                <div className="rounded-xl border-2 border-blue-600/30 bg-blue-50/40 p-4 dark:bg-blue-950/20">
                  <p className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                    Your Site
                  </p>
                  <p className="mt-0.5 truncate text-sm font-bold text-slate-900 dark:text-white">
                    {primaryDisplay}
                  </p>
                  <p className="font-mono-tabular mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
                    {battle.primary.overallScore}
                    <span className="ml-1.5 text-sm font-semibold text-slate-500">
                      /100 ({battle.primary.grade})
                    </span>
                  </p>
                  <p className="font-mono-tabular mt-1 text-[11px] text-slate-500">
                    TTFB {battle.primary.ttfbMs} ms · llms.txt:{' '}
                    {battle.primary.llms.found ? 'Yes' : 'No'}
                  </p>
                </div>

                <div className="rounded-xl border-2 border-orange-600/30 bg-orange-50/40 p-4 dark:bg-orange-950/20">
                  <p className="text-xs font-bold uppercase tracking-wider text-orange-700 dark:text-orange-400">
                    Competitor
                  </p>
                  <p className="mt-0.5 truncate text-sm font-bold text-slate-900 dark:text-white">
                    {competitorDisplay}
                  </p>
                  <p className="font-mono-tabular mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
                    {battle.competitor.overallScore}
                    <span className="ml-1.5 text-sm font-semibold text-slate-500">
                      /100 ({battle.competitor.grade})
                    </span>
                  </p>
                  <p className="font-mono-tabular mt-1 text-[11px] text-slate-500">
                    TTFB {battle.competitor.ttfbMs} ms · llms.txt:{' '}
                    {battle.competitor.llms.found ? 'Yes' : 'No'}
                  </p>
                </div>
              </div>

              {/* Pillar Diff Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-[11px] uppercase text-slate-500 dark:border-slate-800">
                      <th className="py-2">GEO Pillar</th>
                      <th className="py-2 text-right">{primaryDisplay}</th>
                      <th className="py-2 text-right">{competitorDisplay}</th>
                      <th className="py-2 text-right">Delta</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {battle.pillarDeltas.map((d) => (
                      <tr key={d.pillarId}>
                        <td className="py-2.5 font-semibold text-slate-800 dark:text-slate-200">
                          {d.label}
                        </td>
                        <td className="font-mono-tabular py-2.5 text-right font-bold text-blue-700 dark:text-blue-400">
                          {d.primaryScore}%
                        </td>
                        <td className="font-mono-tabular py-2.5 text-right font-bold text-orange-700 dark:text-orange-400">
                          {d.competitorScore}%
                        </td>
                        <td className="font-mono-tabular py-2.5 text-right font-bold">
                          {d.diff > 0 ? (
                            <span className="inline-flex items-center text-emerald-600 dark:text-emerald-400">
                              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />+{d.diff}%
                            </span>
                          ) : d.diff < 0 ? (
                            <span className="inline-flex items-center text-red-600 dark:text-red-400">
                              <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                              {d.diff}%
                            </span>
                          ) : (
                            <span className="text-slate-400">0%</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Dual Radar Overlay */}
            <div className="surface-card flex flex-col items-center justify-center rounded-2xl p-6 lg:col-span-5">
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                6-Axis Competitive Footprint
              </h3>
              <PillarRadarChart
                primaryPillars={battle.primary.pillars}
                competitorPillars={battle.competitor.pillars}
                primaryLabel={primaryDisplay}
                competitorLabel={competitorDisplay}
                size={300}
              />
            </div>
          </div>

          {/* How to Beat Them Playbook */}
          <div className="surface-card rounded-2xl p-6">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              Priority Playbook: How {primaryDisplay} Beats {competitorDisplay}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Ranked by immediate GEO point lift directly closing competitive visibility gaps.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              {battle.winPlaybook.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      {idx + 1}. {item.title}
                    </h4>
                    <span className="font-mono-tabular shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                      +{item.estimatedGain} pts
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-medium text-slate-600 dark:text-slate-400">
                    {item.gapDescription}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                    {item.action}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
