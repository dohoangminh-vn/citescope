'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  KeyRound,
  Loader2,
  Copy,
  Check,
  AlertCircle,
  MessageSquareQuote,
} from 'lucide-react';
import type { AuditReport } from '@/lib/geo/types';
import type { AiCitationSimulation } from '@/app/api/ai-enhance/route';

export function GeminiLab({ report }: { report: AuditReport }) {
  const [apiKey, setApiKey] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AiCitationSimulation | null>(null);
  const [copiedRewrite, setCopiedRewrite] = useState(false);

  const handleRunSimulation = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/ai-enhance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          auditId: report.id,
          apiKey: apiKey.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gemini simulation failed.');
        return;
      }
      setResult(data as AiCitationSimulation);
    } catch {
      setError('Network error calling Gemini Citation Lab.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyRewrite = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.answerFirstRewrite);
      setCopiedRewrite(true);
      setTimeout(() => setCopiedRewrite(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="surface-card rounded-2xl p-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Optional Live Gemini 2.5 Flash Enhancement
          </div>
          <h3 className="mt-1.5 text-base font-extrabold text-slate-900 dark:text-white">
            AI Citation Prompt Simulator & Answer-First Rewriter
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Uses your crawled headings & excerpts from <span className="font-semibold">{report.hostname}</span> to simulate real buyer prompts and rewrite your lead copy for maximum LLM citability.
          </p>
        </div>
      </div>

      <form onSubmit={handleRunSimulation} className="mt-5 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <label htmlFor="gemini-byok" className="sr-only">
            Optional session-only Gemini API key
          </label>
          <KeyRound
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="gemini-byok"
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="Optional session Gemini API key (leave blank if GEMINI_API_KEY is in .env.local)"
            className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 text-xs font-bold text-white transition-colors hover:bg-slate-800 disabled:opacity-60 dark:bg-blue-600 dark:hover:bg-blue-700"
        >
          {loading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              <span>Simulating with Gemini...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Run Live Citation Simulation</span>
            </>
          )}
        </button>
      </form>
      <p className="mt-2 text-[11px] text-slate-400">
        Security guarantee: Session keys are transmitted only to the Gemini API for this request and are never stored in SQLite or logs.
      </p>

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div className="mt-6 space-y-5">
          {/* Executive Diagnosis */}
          <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4 dark:border-blue-900/60 dark:bg-blue-950/30">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">
                Gemini Diagnosis ({result.model})
              </span>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
              {result.executiveSummary}
            </p>
          </div>

          {/* Answer-First Rewrite */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                <MessageSquareQuote className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                Recommended Answer-First Lead Block (45–65 Words)
              </span>
              <button
                type="button"
                onClick={handleCopyRewrite}
                className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {copiedRewrite ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-600" aria-hidden="true" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" aria-hidden="true" />
                    Copy Block
                  </>
                )}
              </button>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
              {result.answerFirstRewrite}
            </p>
          </div>

          {/* Buyer Prompt Readiness Table */}
          <div>
            <h4 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              High-Intent Buyer Prompt Citability Matrix
            </h4>
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                    <th className="px-4 py-2.5">Simulated Buyer Prompt</th>
                    <th className="px-3 py-2.5">Intent</th>
                    <th className="px-3 py-2.5">Citability</th>
                    <th className="px-4 py-2.5">Grounded Reasoning</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {result.targetBuyerPrompts.map((row, idx) => {
                    const badge =
                      row.citabilityVerdict === 'Strong'
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : row.citabilityVerdict === 'Partial'
                          ? 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                          : 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300';
                    return (
                      <tr key={idx}>
                        <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                          &ldquo;{row.prompt}&rdquo;
                        </td>
                        <td className="px-3 py-3 capitalize text-slate-500 dark:text-slate-400">
                          {row.intent}
                        </td>
                        <td className="px-3 py-3">
                          <span className={`inline-flex rounded-full px-2.5 py-0.5 font-bold ${badge}`}>
                            {row.citabilityVerdict}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{row.reason}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Grounded FAQs */}
          {result.recommendedFaqs.length > 0 && (
            <div className="space-y-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Suggested High-Citation FAQ Pairs
              </h4>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                {result.recommendedFaqs.map((faq, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/50"
                  >
                    <p className="text-xs font-bold text-slate-900 dark:text-white">{faq.question}</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
