'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { KeyRound, X, CheckCircle2, AlertCircle, Loader2, LogOut } from 'lucide-react';
import type { PlanTier } from '@/lib/db';

interface LicenseModalProps {
  open: boolean;
  onClose: () => void;
  plan: PlanTier;
  maskedKey: string | null;
  onPlanChanged: (plan: PlanTier, maskedKey: string | null) => void;
}

export function LicenseModal({
  open,
  onClose,
  plan,
  maskedKey,
  onPlanChanged,
}: LicenseModalProps) {
  const [mounted, setMounted] = useState(false);
  const [keyInput, setKeyInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open || !mounted) return null;

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyInput.trim()) return;
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch('/api/license', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ licenseKey: keyInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'License verification failed.');
        return;
      }
      onPlanChanged(data.plan as PlanTier, data.maskedKey ?? null);
      setKeyInput('');
      setSuccess(`Activated ${String(data.plan).toUpperCase()} workspace successfully.`);
    } catch {
      setError('Network error activating license key.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeactivate = async () => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      await fetch('/api/license', { method: 'DELETE' });
      onPlanChanged('free', null);
      setSuccess('Switched back to Starter Free plan.');
    } finally {
      setLoading(false);
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Workspace Plan and License Activation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs"
    >
      <div className="surface-card w-full max-w-md rounded-2xl p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/70 dark:text-blue-400">
              <KeyRound className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Workspace License Key
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Activate Growth ($49/mo) or Agency ($199/mo) via Lemon Squeezy.
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close license modal"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-900/60">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-500 dark:text-slate-400">Current Tier</span>
            <span className="font-mono-tabular rounded-full bg-slate-900 px-2.5 py-0.5 font-bold uppercase text-white dark:bg-blue-600">
              {plan}
            </span>
          </div>
          {maskedKey && (
            <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-2 dark:border-slate-800">
              <span className="text-slate-500">Active Key</span>
              <span className="font-mono-tabular font-semibold text-slate-800 dark:text-slate-200">
                {maskedKey}
              </span>
            </div>
          )}
        </div>

        <form onSubmit={handleActivate} className="mt-4 space-y-3">
          <div>
            <label
              htmlFor="license-key-input"
              className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300"
            >
              Paste License Key
            </label>
            <input
              id="license-key-input"
              type="text"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="CS-PRO-XXXX-XXXX-XXXX or Lemon Squeezy key"
              disabled={loading}
              className="font-mono-tabular h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !keyInput.trim()}
            className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                <span>Verifying...</span>
              </>
            ) : (
              <span>Activate License Key</span>
            )}
          </button>
        </form>

        {plan !== 'free' && (
          <button
            type="button"
            onClick={handleDeactivate}
            disabled={loading}
            className="mt-2.5 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Deactivate Key on This Browser
          </button>
        )}

        {error && (
          <div
            role="alert"
            className="mt-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
          >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mt-3 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200"
          >
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{success}</span>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
