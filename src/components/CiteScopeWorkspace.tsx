'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  ClipboardCheck,
  Bot,
  Wrench,
  Sparkles,
  FileCode2,
  Swords,
  FileText,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import type { AuditReport, AuditSummaryRow } from '@/lib/geo/types';
import type { PlanTier } from '@/lib/db';
import { Header, type WorkspaceTab } from './Header';
import { AuditLauncher } from './AuditLauncher';
import { ScoreOverview } from './ScoreOverview';
import { DiagnosticBreakdown } from './DiagnosticBreakdown';
import { BotAccessMatrix } from './BotAccessMatrix';
import { FixStudio } from './FixStudio';
import { GeminiLab } from './GeminiLab';
import { CompetitorBattle } from './CompetitorBattle';
import { HistoryDashboard } from './HistoryDashboard';
import { MonetizationHub } from './MonetizationHub';
import { LicenseModal } from './LicenseModal';
import { RecommendedStack } from './RecommendedStack';

type AuditSubTab = 'diagnostics' | 'bots' | 'fixstudio' | 'gemini';

interface CiteScopeWorkspaceProps {
  initialHistory: AuditSummaryRow[];
  initialReport: AuditReport | null;
  initialPlan: PlanTier;
  initialMaskedKey: string | null;
  storageMode: 'turso-cloud' | 'local-sqlite';
}

export function CiteScopeWorkspace({
  initialHistory,
  initialReport,
  initialPlan,
  initialMaskedKey,
  storageMode,
}: CiteScopeWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('audit');
  const [auditSubTab, setAuditSubTab] = useState<AuditSubTab>('diagnostics');
  const [darkMode, setDarkMode] = useState(false);
  const [agencyName, setAgencyName] = useState('');
  const [plan, setPlan] = useState<PlanTier>(initialPlan);
  const [maskedKey, setMaskedKey] = useState<string | null>(initialMaskedKey);
  const [licenseModalOpen, setLicenseModalOpen] = useState(false);

  const [urlInput, setUrlInput] = useState(initialReport?.finalUrl ?? '');
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditError, setAuditError] = useState<string | null>(null);
  const [activeReport, setActiveReport] = useState<AuditReport | null>(initialReport);
  const [history, setHistory] = useState<AuditSummaryRow[]>(initialHistory);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  const refreshHistory = useCallback(async () => {
    try {
      const res = await fetch('/api/audits?limit=50');
      if (!res.ok) return;
      const data = (await res.json()) as { audits?: AuditSummaryRow[] };
      if (Array.isArray(data.audits)) {
        setHistory(data.audits);
      }
    } catch {
      // ignore transient refresh failure
    }
  }, []);

  const handleRunAudit = async (overrideUrl?: string) => {
    const target = (overrideUrl ?? urlInput).trim();
    if (!target) return;
    setActiveTab('audit');
    setIsAuditing(true);
    setAuditError(null);

    try {
      const res = await fetch('/api/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: target }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuditError(data.error || 'Audit failed. Verify the URL is publicly reachable.');
        return;
      }
      setActiveReport(data as AuditReport);
      setUrlInput((data as AuditReport).finalUrl);
      setAuditSubTab('diagnostics');
      await refreshHistory();
    } catch {
      setAuditError('Network error communicating with CiteScope crawler API.');
    } finally {
      setIsAuditing(false);
    }
  };

  const handleLoadHistoryAudit = async (id: string) => {
    try {
      const res = await fetch(`/api/audits/${encodeURIComponent(id)}`);
      if (!res.ok) return;
      const report = (await res.json()) as AuditReport;
      setActiveReport(report);
      setUrlInput(report.finalUrl);
      setActiveTab('audit');
      setAuditSubTab('diagnostics');
    } catch {
      // ignore
    }
  };

  const handleDeleteAudit = async (id: string) => {
    try {
      const res = await fetch(`/api/audits?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) return;
      setHistory((prev) => prev.filter((item) => item.id !== id));
      if (activeReport?.id === id) {
        setActiveReport(null);
      }
    } catch {
      // ignore
    }
  };

  const auditSubTabs: Array<{
    id: AuditSubTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
  }> = [
    {
      id: 'diagnostics',
      label: 'Diagnostics & Roadmap',
      icon: ClipboardCheck,
      badge: activeReport
        ? `${activeReport.checks.filter((c) => c.status !== 'pass').length} fixes`
        : undefined,
    },
    {
      id: 'bots',
      label: 'AI Bot Matrix (12)',
      icon: Bot,
      badge: activeReport
        ? `${activeReport.robots.searchBotsAllowed}/${activeReport.robots.searchBotsTotal}`
        : undefined,
    },
    {
      id: 'fixstudio',
      label: 'Production Fix Studio',
      icon: Wrench,
      badge: 'Code Ready',
    },
    {
      id: 'gemini',
      label: 'Gemini Citation Lab',
      icon: Sparkles,
    },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        agencyName={agencyName}
        historyCount={history.length}
        plan={plan}
        onOpenLicenseModal={() => setLicenseModalOpen(true)}
      />

      <LicenseModal
        open={licenseModalOpen}
        onClose={() => setLicenseModalOpen(false)}
        plan={plan}
        maskedKey={maskedKey}
        onPlanChanged={(newPlan, newMasked) => {
          setPlan(newPlan);
          setMaskedKey(newMasked);
        }}
      />

      <main className="flex-1">
        {activeTab === 'audit' && (
          <>
            <AuditLauncher
              url={urlInput}
              onChangeUrl={setUrlInput}
              onSubmit={handleRunAudit}
              isLoading={isAuditing}
              error={auditError}
              compact={Boolean(activeReport)}
            />

            {activeReport ? (
              <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
                <ScoreOverview report={activeReport} agencyName={agencyName} />

                {/* Sub-navigation bar */}
                <div
                  role="tablist"
                  aria-label="Audit inspection sections"
                  className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3 dark:border-slate-800"
                >
                  {auditSubTabs.map((t) => {
                    const Icon = t.icon;
                    const active = auditSubTab === t.id;
                    return (
                      <button
                        key={t.id}
                        role="tab"
                        type="button"
                        aria-selected={active}
                        onClick={() => setAuditSubTab(t.id)}
                        className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                          active
                            ? 'bg-slate-900 text-white shadow-xs dark:bg-blue-600'
                            : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                        }`}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                        <span>{t.label}</span>
                        {t.badge && (
                          <span
                            className={`font-mono-tabular rounded-full px-2 py-0.5 text-[10px] ${
                              active
                                ? 'bg-white/20 text-white'
                                : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                            }`}
                          >
                            {t.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Active Audit Sub-View */}
                {auditSubTab === 'diagnostics' && (
                  <div className="space-y-6">
                    <RecommendedStack report={activeReport} />
                    <DiagnosticBreakdown
                      checks={activeReport.checks}
                      pillars={activeReport.pillars}
                    />
                  </div>
                )}
                {auditSubTab === 'bots' && <BotAccessMatrix robots={activeReport.robots} />}
                {auditSubTab === 'fixstudio' && <FixStudio report={activeReport} />}
                {auditSubTab === 'gemini' && <GeminiLab report={activeReport} />}
              </div>
            ) : (
              /* Clean Feature Architecture Grid when first visiting */
              <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                      Built for B2B SaaS Growth Teams & SEO Agencies
                    </p>
                    <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                      Everything needed to audit, fix, and monetize AI Search Readiness
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('compare')}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400"
                  >
                    <span>Try Competitor Battle Mode</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
                  {[
                    {
                      icon: Bot,
                      title: '12-Bot AI Crawler Matrix',
                      desc: 'RFC 9309 robots.txt evaluation separating live AI Search bots (OAI-SearchBot, PerplexityBot, Claude-SearchBot) from model training scrapers.',
                    },
                    {
                      icon: FileCode2,
                      title: 'One-Click Fix Studio',
                      desc: 'Auto-synthesizes a spec-compliant /llms.txt, tailored robots.txt AI policy, and linked JSON-LD @graph from your real crawled DOM.',
                    },
                    {
                      icon: Swords,
                      title: 'Live Competitor Battles',
                      desc: 'Crawl any two domains in parallel to overlay 6-axis GEO radar charts and extract the exact point-gain moves to overtake rivals.',
                    },
                    {
                      icon: FileText,
                      title: 'White-Label Agency PDFs',
                      desc: 'Permanent SQLite report permalinks, custom agency rebranding, live SVG embed badges, and print-perfect client executive PDFs.',
                    },
                  ].map((feat) => {
                    const Icon = feat.icon;
                    return (
                      <div key={feat.title} className="surface-card rounded-2xl p-5">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <h3 className="mt-4 text-sm font-extrabold text-slate-900 dark:text-white">
                          {feat.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                          {feat.desc}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </>
        )}

        {activeTab === 'compare' && <CompetitorBattle onAuditsUpdated={refreshHistory} />}

        {activeTab === 'history' && (
          <HistoryDashboard
            audits={history}
            onLoadAudit={handleLoadHistoryAudit}
            onDeleteAudit={handleDeleteAudit}
            agencyName={agencyName}
          />
        )}

        {activeTab === 'monetize' && (
          <MonetizationHub
            agencyName={agencyName}
            onChangeAgencyName={setAgencyName}
            latestScore={activeReport?.overallScore}
            plan={plan}
            onOpenLicenseModal={() => setLicenseModalOpen(true)}
          />
        )}
      </main>

      <footer className="no-print border-t border-slate-200 bg-white py-6 dark:border-slate-800 dark:bg-[#090D16]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {agencyName || 'CiteScope'}
            </span>
            <span>· Deterministic live crawler + optional Gemini 2.5 Flash enhancement</span>
          </div>
          <div className="font-mono-tabular flex flex-wrap items-center gap-4">
            <a href="/benchmarks" className="hover:text-blue-600 hover:underline">
              /benchmarks
            </a>
            <a href="/tools" className="hover:text-blue-600 hover:underline">
              /tools
            </a>
            <a href="/partner-desk" className="hover:text-blue-600 hover:underline">
              /partner-desk
            </a>
            <a href="/llms.txt" className="hover:text-blue-600 hover:underline">
              /llms.txt
            </a>
            <span>
              Storage: {storageMode === 'turso-cloud' ? 'Turso Serverless' : 'Local SQLite'}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
