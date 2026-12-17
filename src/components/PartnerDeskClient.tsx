'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  MousePointerClick,
  DollarSign,
  ExternalLink,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Globe,
} from 'lucide-react';
import type { AffiliatePartner } from '@/data/partners';
import type { PartnerClickAnalytics } from '@/lib/db';

interface PartnerDeskClientProps {
  initialAnalytics: PartnerClickAnalytics;
  partners: AffiliatePartner[];
  storageMode: 'turso-cloud' | 'local-sqlite';
}

export function PartnerDeskClient({
  initialAnalytics,
  partners,
  storageMode,
}: PartnerDeskClientProps) {
  const [analytics, setAnalytics] = useState(initialAnalytics);
  const [refreshing, setRefreshing] = useState(false);

  // Interactive Global USD Affiliate Simulator
  const [monthlyOutboundClicks, setMonthlyOutboundClicks] = useState(600);
  const [trialSignupRatePct, setTrialSignupRatePct] = useState(8);
  const [paidConversionPct, setPaidConversionPct] = useState(2.2);
  const [avgPayoutUsd, setAvgPayoutUsd] = useState(120);

  const monthlyTrials = Math.round(monthlyOutboundClicks * (trialSignupRatePct / 100));
  const monthlyPaidSales = Math.round(monthlyOutboundClicks * (paidConversionPct / 100));
  const monthlyTrialIncome = Math.round(monthlyTrials * 0.4 * 10); // assuming ~40% of clicks are Semrush-like CPA trials
  const monthlySalesIncome = monthlyPaidSales * avgPayoutUsd;
  const totalMonthlyUsd = monthlyTrialIncome + monthlySalesIncome;
  const approxVnd = totalMonthlyUsd * 25400;

  const activeCount = partners.filter((p) => p.isAffiliateActive).length;

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const res = await fetch('/api/partner-clicks');
      if (res.ok) {
        const data = (await res.json()) as PartnerClickAnalytics;
        setAnalytics(data);
      }
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 hover:text-blue-600">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to CiteScope Free Auditor
          </Link>
          <div className="flex items-center gap-3 text-xs">
            <Link href="/benchmarks" className="font-semibold text-slate-600 hover:text-slate-900">
              /benchmarks
            </Link>
            <Link href="/tools" className="font-semibold text-slate-600 hover:text-slate-900">
              /tools
            </Link>
            <span className="font-mono-tabular rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
              DB: {storageMode}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              Global USD Affiliate Operations Console
            </div>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
              Partner Desk — Click Telemetry &amp; Global Affiliate Playbook
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Every outbound click on <code className="font-mono-tabular">/go/[partner]?src=...</code> is logged here in real time so you know exactly which diagnostic card, comparison page, or benchmark drives USD commissions.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-blue-600 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
            Refresh Live Clicks
          </button>
        </div>

        {/* KPI Row */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500">
              <span>Total Tracked Outbound Clicks</span>
              <MousePointerClick className="h-4 w-4 text-blue-600" aria-hidden="true" />
            </div>
            <p className="font-mono-tabular mt-2 text-3xl font-extrabold text-slate-950">
              {analytics.totalClicks.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Logged across audit diagnostics, /benchmarks, /tools &amp; /compare/*
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500">
              <span>Live Affiliate Links Wired</span>
              {activeCount === partners.length ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              ) : (
                <AlertTriangle className="h-4 w-4 text-amber-600" aria-hidden="true" />
              )}
            </div>
            <p className="font-mono-tabular mt-2 text-3xl font-extrabold text-slate-950">
              {activeCount} / {partners.length}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Paste your Impact.com &amp; PartnerStack links into <code className="font-mono-tabular">src/data/partners.ts</code>
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500">
              <span>Projected Monthly Commission</span>
              <DollarSign className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            </div>
            <p className="font-mono-tabular mt-2 text-3xl font-extrabold text-emerald-700">
              ${totalMonthlyUsd.toLocaleString()}
              <span className="text-xs font-semibold text-slate-500">/mo</span>
            </p>
            <p className="font-mono-tabular mt-1 text-xs text-slate-500">
              ≈ {approxVnd.toLocaleString('vi-VN')} VNĐ ({monthlyPaidSales} sales + {monthlyTrials} trials)
            </p>
          </div>
        </div>

        {/* USD Commission Simulator */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-sm font-extrabold text-slate-950">
            Global USD Affiliate Scenario Simulator (Free Tool Traffic → B2B Payouts)
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="flex justify-between text-xs font-semibold">
                <label htmlFor="pd-clicks">Outbound Partner Clicks/mo</label>
                <span className="font-mono-tabular text-blue-700">{monthlyOutboundClicks}</span>
              </div>
              <input
                id="pd-clicks"
                type="range"
                min={50}
                max={5000}
                step={50}
                value={monthlyOutboundClicks}
                onChange={(e) => setMonthlyOutboundClicks(Number(e.target.value))}
                className="mt-2 w-full accent-blue-600"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs font-semibold">
                <label htmlFor="pd-trial">Free Trial Signup Rate</label>
                <span className="font-mono-tabular text-blue-700">{trialSignupRatePct}%</span>
              </div>
              <input
                id="pd-trial"
                type="range"
                min={2}
                max={20}
                step={1}
                value={trialSignupRatePct}
                onChange={(e) => setTrialSignupRatePct(Number(e.target.value))}
                className="mt-2 w-full accent-blue-600"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs font-semibold">
                <label htmlFor="pd-cvr">Paid Conversion Rate</label>
                <span className="font-mono-tabular text-blue-700">{paidConversionPct.toFixed(1)}%</span>
              </div>
              <input
                id="pd-cvr"
                type="range"
                min={0.5}
                max={6}
                step={0.1}
                value={paidConversionPct}
                onChange={(e) => setPaidConversionPct(Number(e.target.value))}
                className="mt-2 w-full accent-blue-600"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs font-semibold">
                <label htmlFor="pd-payout">Avg Payout per Sale (USD)</label>
                <span className="font-mono-tabular text-blue-700">${avgPayoutUsd}</span>
              </div>
              <input
                id="pd-payout"
                type="range"
                min={40}
                max={250}
                step={10}
                value={avgPayoutUsd}
                onChange={(e) => setAvgPayoutUsd(Number(e.target.value))}
                className="mt-2 w-full accent-blue-600"
              />
            </div>
          </div>
        </div>

        {/* Partner Onboarding & Click Leaderboard Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-sm font-extrabold text-slate-950">
              6 Global Affiliate Programs — Onboarding &amp; Live Click Performance
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
                  <th className="px-5 py-3">Partner</th>
                  <th className="px-4 py-3">Network</th>
                  <th className="px-4 py-3">Commission Structure</th>
                  <th className="whitespace-nowrap px-4 py-3">Cookie</th>
                  <th className="whitespace-nowrap px-4 py-3 text-right">Real Clicks</th>
                  <th className="whitespace-nowrap px-4 py-3">Status</th>
                  <th className="whitespace-nowrap px-5 py-3 text-right">Apply / Signup</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {partners.map((p) => {
                  const row = analytics.byPartner.find((b) => b.partnerSlug === p.slug);
                  return (
                    <tr key={p.slug} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <p className="font-bold text-slate-900">{p.name}</p>
                        <p className="font-mono-tabular text-[11px] text-slate-400">/go/{p.slug}</p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-slate-700">
                        {p.network}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-emerald-800">
                        {p.commissionHeadline}
                      </td>
                      <td className="font-mono-tabular whitespace-nowrap px-4 py-3.5 text-slate-600">
                        {p.cookieDays} days
                      </td>
                      <td className="font-mono-tabular whitespace-nowrap px-4 py-3.5 text-right font-extrabold text-blue-700">
                        {row?.clicks ?? 0}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        {p.isAffiliateActive ? (
                          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-bold text-emerald-700">
                            Tracking Live
                          </span>
                        ) : (
                          <span className="rounded-full bg-amber-50 px-2.5 py-0.5 font-bold text-amber-800">
                            Needs Link
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-right">
                        <a
                          href={p.signupUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-bold text-slate-700 hover:border-blue-300 hover:text-blue-700"
                        >
                          Join Program
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Hands-On 5-Step Action Checklist */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-sm font-extrabold text-slate-950">
            5-Step Hands-On International Affiliate Execution Checklist
          </h2>
          <ol className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-700">
            <li>
              <strong>1. Deploy CiteScope Live First (Vercel + Turso Free):</strong> Impact.com and PartnerStack approve publishers 3x faster when you apply with a real live English tool URL (e.g. <code className="font-mono-tabular">citescope.vercel.app</code>) showing real original benchmarks (<code className="font-mono-tabular">/benchmarks</code>) and comparisons (<code className="font-mono-tabular">/tools</code>).
            </li>
            <li>
              <strong>2. Register Free Publisher Accounts:</strong> Apply on <strong>Impact.com</strong> (join Semrush, HubSpot, Hostinger) and <strong>PartnerStack.com</strong> (join Surfer SEO, GetResponse). Connect Payoneer / Wise / VN Bank for USD payouts.
            </li>
            <li>
              <strong>3. Paste Approved Links in One File:</strong> Replace the URLs in <code className="font-mono-tabular">src/data/partners.ts</code> and set <code className="font-mono-tabular">isAffiliateActive: true</code>, then push to GitHub (Vercel auto-deploys in 30s).
            </li>
            <li>
              <strong>4. Trigger Search &amp; AI Indexing Immediately:</strong> Submit <code className="font-mono-tabular">/sitemap.xml</code> to both <strong>Google Search Console</strong> (Gemini/Google) and <strong>Bing Webmaster Tools</strong> (ChatGPT Search).
            </li>
            <li>
              <strong>5. Capture High-Intent Global Traffic (Zero Ad Spend):</strong> Publish the 15-site benchmark thread from <code className="font-mono-tabular">launch-assets/LAUNCH_POSTS_READY.md</code> on <strong>Hacker News (Show HN)</strong>, <strong>X</strong>, and <strong>Reddit (r/SEO, r/SaaS)</strong>, then watch live clicks flow into this Partner Desk!
            </li>
          </ol>
        </div>
      </main>
    </div>
  );
}
