'use client';

import React, { useState } from 'react';
import {
  Calculator,
  Building2,
  Check,
  TrendingUp,
  Layers,
  ShieldCheck,
} from 'lucide-react';

import type { PlanTier } from '@/lib/db';

interface MonetizationHubProps {
  agencyName: string;
  onChangeAgencyName: (name: string) => void;
  latestScore?: number;
  plan: PlanTier;
  onOpenLicenseModal: () => void;
}

export function MonetizationHub({
  agencyName,
  onChangeAgencyName,
  latestScore,
  plan,
  onOpenLicenseModal,
}: MonetizationHubProps) {
  const [monthlyVisits, setMonthlyVisits] = useState(45000);
  const [conversionPct, setConversionPct] = useState(2.2);
  const [customerValue, setCustomerValue] = useState(480);
  const [aiShiftPct, setAiShiftPct] = useState(30);
  const [annualBilling, setAnnualBilling] = useState(true);
  const [selectedPlanNotice, setSelectedPlanNotice] = useState<string | null>(null);

  const currentReadiness = latestScore ?? 58;
  const visibilityGapRatio = Math.max(0.05, (100 - currentReadiness) / 100);
  const monthlyOrganicRevenue = monthlyVisits * (conversionPct / 100) * customerValue;
  const annualRevenueExposedToAi = monthlyOrganicRevenue * 12 * (aiShiftPct / 100);
  const estimatedAnnualAtRisk = Math.round(annualRevenueExposedToAi * visibilityGapRatio);
  const monthlyAtRisk = Math.round(estimatedAnnualAtRisk / 12);
  const agencyRetainerPotential = 15 * 199; // 15 agency seats illustration

  const checkoutUrls = {
    growthMonthly: process.env.NEXT_PUBLIC_LS_GROWTH_MONTHLY_URL || '',
    growthAnnual: process.env.NEXT_PUBLIC_LS_GROWTH_ANNUAL_URL || '',
    agencyMonthly: process.env.NEXT_PUBLIC_LS_AGENCY_MONTHLY_URL || '',
    agencyAnnual: process.env.NEXT_PUBLIC_LS_AGENCY_ANNUAL_URL || '',
  };

  const tiers = [
    {
      id: 'free' as const,
      name: 'Starter',
      tagline: 'Solo founders checking launch readiness',
      monthlyPrice: 0,
      annualPrice: 0,
      cta: plan === 'free' ? 'Current Active Plan' : 'Starter Plan',
      checkoutUrl: '',
      highlight: false,
      features: [
        '5 live single-URL GEO audits per day',
        '12 AI crawler robots.txt matrix',
        'Auto-generated llms.txt & JSON-LD patches',
        'Dynamic SVG readiness shield badge',
      ],
    },
    {
      id: 'growth' as const,
      name: 'Growth SaaS',
      tagline: 'Marketing teams defending pipeline in AI search',
      monthlyPrice: 49,
      annualPrice: 39,
      cta: plan === 'growth' ? 'Active Growth License' : 'Upgrade via Lemon Squeezy',
      checkoutUrl: annualBilling ? checkoutUrls.growthAnnual : checkoutUrls.growthMonthly,
      highlight: true,
      features: [
        'Unlimited daily live audits & Competitor Battles',
        '1-click CSV audit archive exports',
        'Gemini 2.5 Flash Citation Lab & Answer-First rewriter',
        'Permanent Turso/SQLite report permalinks',
      ],
    },
    {
      id: 'agency' as const,
      name: 'Agency White-Label',
      tagline: 'SEO & GEO agencies selling $1,500+/mo client retainers',
      monthlyPrice: 199,
      annualPrice: 159,
      cta: plan === 'agency' ? 'Active Agency License' : 'Activate Agency White-Label',
      checkoutUrl: annualBilling ? checkoutUrls.agencyAnnual : checkoutUrls.agencyMonthly,
      highlight: false,
      features: [
        'Custom agency branding on all shareable PDF reports',
        'Unlimited client workspaces & competitor battles',
        'CSV client tracking exports & dynamic OG score cards',
        '1 client retainer covers 9+ months of CiteScope',
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Grid: ROI Calculator + Agency White-Label Studio */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Interactive Revenue Risk Calculator */}
        <div className="surface-card rounded-2xl p-6 lg:col-span-7">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
            <Calculator className="h-4 w-4" aria-hidden="true" />
            Interactive B2B Value Calculator
          </div>
          <h2 className="mt-1.5 text-xl font-extrabold text-slate-900 dark:text-white">
            AI Search Pipeline-at-Risk Estimator
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Model how much organic revenue is exposed as buyers shift queries to ChatGPT, Perplexity, and Gemini — using your own assumptions and latest audit score ({currentReadiness}/100).
          </p>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <div className="flex justify-between text-xs font-semibold">
                <label htmlFor="calc-visits" className="text-slate-700 dark:text-slate-300">
                  Monthly Organic Visits
                </label>
                <span className="font-mono-tabular text-blue-700 dark:text-blue-400">
                  {monthlyVisits.toLocaleString()}
                </span>
              </div>
              <input
                id="calc-visits"
                type="range"
                min={2000}
                max={300000}
                step={1000}
                value={monthlyVisits}
                onChange={(e) => setMonthlyVisits(Number(e.target.value))}
                className="mt-2 w-full accent-blue-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold">
                <label htmlFor="calc-cvr" className="text-slate-700 dark:text-slate-300">
                  Site Conversion Rate
                </label>
                <span className="font-mono-tabular text-blue-700 dark:text-blue-400">
                  {conversionPct.toFixed(1)}%
                </span>
              </div>
              <input
                id="calc-cvr"
                type="range"
                min={0.5}
                max={8}
                step={0.1}
                value={conversionPct}
                onChange={(e) => setConversionPct(Number(e.target.value))}
                className="mt-2 w-full accent-blue-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold">
                <label htmlFor="calc-acv" className="text-slate-700 dark:text-slate-300">
                  Avg Customer Value (LTV/ACV)
                </label>
                <span className="font-mono-tabular text-blue-700 dark:text-blue-400">
                  ${customerValue.toLocaleString()}
                </span>
              </div>
              <input
                id="calc-acv"
                type="range"
                min={50}
                max={5000}
                step={50}
                value={customerValue}
                onChange={(e) => setCustomerValue(Number(e.target.value))}
                className="mt-2 w-full accent-blue-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold">
                <label htmlFor="calc-shift" className="text-slate-700 dark:text-slate-300">
                  Buyers Shifting to AI Answers
                </label>
                <span className="font-mono-tabular text-blue-700 dark:text-blue-400">
                  {aiShiftPct}%
                </span>
              </div>
              <input
                id="calc-shift"
                type="range"
                min={10}
                max={60}
                step={5}
                value={aiShiftPct}
                onChange={(e) => setAiShiftPct(Number(e.target.value))}
                className="mt-2 w-full accent-blue-600"
              />
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60 sm:grid-cols-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Estimated Monthly Revenue Exposed
              </p>
              <p className="font-mono-tabular mt-1 text-2xl font-extrabold text-orange-600 dark:text-orange-400">
                ${monthlyAtRisk.toLocaleString()}
                <span className="text-xs font-medium text-slate-500">/mo</span>
              </p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Annualized Visibility Opportunity
              </p>
              <p className="font-mono-tabular mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                ${estimatedAnnualAtRisk.toLocaleString()}
                <span className="text-xs font-medium text-slate-500">/yr</span>
              </p>
            </div>
          </div>
          <p className="mt-2.5 text-[11px] text-slate-400">
            Formula: Monthly Visits × Conversion Rate × Customer Value × AI Shift % × (1 − Readiness Score / 100). Scenario projection based strictly on your inputs above.
          </p>
        </div>

        {/* Agency White-Label Customizer */}
        <div className="surface-card flex flex-col justify-between rounded-2xl p-6 lg:col-span-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              <Building2 className="h-4 w-4" aria-hidden="true" />
              Agency White-Label Mode (Live)
            </div>
            <h2 className="mt-1.5 text-xl font-extrabold text-slate-900 dark:text-white">
              Sell White-Label GEO Audits Today
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Enter your agency name below. Every printable Executive PDF Report and header immediately rebrands to your agency — ready to close $1,500–$3,000/mo GEO retainers.
            </p>

            <div className="mt-5 space-y-3">
              <div>
                <label
                  htmlFor="agency-brand-input"
                  className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300"
                >
                  Custom Agency Brand Name
                </label>
                <input
                  id="agency-brand-input"
                  type="text"
                  value={agencyName}
                  onChange={(e) => onChangeAgencyName(e.target.value)}
                  placeholder="e.g. Apex Search Partners (leave blank for CiteScope)"
                  className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm font-medium text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/20">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 dark:text-emerald-300">
                  <TrendingUp className="h-4 w-4" aria-hidden="true" />
                  Unit Economics Benchmark
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                  Just <span className="font-mono-tabular font-bold">15 Agency seats</span> at $199/mo generates{' '}
                  <span className="font-mono-tabular font-bold">${agencyRetainerPotential.toLocaleString()}/mo MRR</span>{' '}
                  with ~94% gross margin (zero LLM inference cost on core crawler audits).
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-[11px] font-medium text-slate-600 dark:bg-slate-800/80 dark:text-slate-300">
            <ShieldCheck className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <span>
              HMAC-verified webhook endpoint live at <code className="font-mono-tabular">/api/billing/webhook</code>
            </span>
          </div>
        </div>
      </div>

      {/* Pricing Matrix */}
      <div className="space-y-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Layers className="h-4 w-4" aria-hidden="true" />
              SaaS Monetization Architecture
            </div>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Ready-to-Launch B2B Pricing Tiers
            </h2>
          </div>

          <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-1 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setAnnualBilling(false)}
              className={`cursor-pointer rounded-lg px-3 py-1.5 transition-colors ${
                !annualBilling
                  ? 'bg-slate-900 text-white dark:bg-blue-600'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setAnnualBilling(true)}
              className={`cursor-pointer rounded-lg px-3 py-1.5 transition-colors ${
                annualBilling
                  ? 'bg-slate-900 text-white dark:bg-blue-600'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Annual <span className="ml-1 text-emerald-400">-20%</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {tiers.map((tier) => {
            const price = annualBilling ? tier.annualPrice : tier.monthlyPrice;
            return (
              <div
                key={tier.name}
                className={`flex flex-col justify-between rounded-2xl p-6 ${
                  tier.highlight
                    ? 'border-2 border-blue-600 bg-white shadow-md dark:bg-[#111827]'
                    : 'surface-card'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                      {tier.name}
                    </h3>
                    {tier.highlight && (
                      <span className="rounded-full bg-blue-600 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                        Most Popular
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {tier.tagline}
                  </p>
                  <div className="mt-5 flex items-baseline gap-1">
                    <span className="font-mono-tabular text-4xl font-extrabold text-slate-900 dark:text-white">
                      ${price}
                    </span>
                    <span className="text-xs font-medium text-slate-500">/month</span>
                  </div>

                  <ul className="mt-5 space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
                    {tier.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                          aria-hidden="true"
                        />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {tier.checkoutUrl ? (
                  <a
                    href={tier.checkoutUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`mt-6 inline-flex w-full items-center justify-center rounded-xl px-4 py-2.5 text-xs font-bold transition-colors ${
                      tier.highlight
                        ? 'bg-blue-600 text-white hover:bg-blue-700'
                        : 'border border-slate-300 bg-white text-slate-900 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800'
                    }`}
                  >
                    {tier.cta}
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      if (tier.id === 'free') {
                        onOpenLicenseModal();
                        return;
                      }
                      setSelectedPlanNotice(
                        `Ready for Lemon Squeezy Checkout: set NEXT_PUBLIC_LS_${tier.id.toUpperCase()}_${annualBilling ? 'ANNUAL' : 'MONTHLY'}_URL in Vercel env vars, or click "License Key" in the header to activate an existing key.`
                      );
                    }}
                    className={`mt-6 w-full cursor-pointer rounded-xl px-4 py-2.5 text-xs font-bold transition-colors ${
                      tier.highlight
                        ? 'bg-blue-600 text-white hover:bg-blue-700'
                        : 'border border-slate-300 bg-white text-slate-900 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800'
                    }`}
                  >
                    {tier.cta}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {selectedPlanNotice && (
          <div
            role="status"
            className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-xs font-medium text-blue-900 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-200"
          >
            {selectedPlanNotice}
          </div>
        )}
      </div>
    </div>
  );
}
