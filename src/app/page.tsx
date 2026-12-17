import React from 'react';
import { listAuditSummaries, getAuditReportById, getStorageMode } from '@/lib/db';
import { getActiveSession } from '@/lib/licensing';
import { CiteScopeWorkspace } from '@/components/CiteScopeWorkspace';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [history, session, storageMode] = await Promise.all([
    listAuditSummaries(50),
    getActiveSession(),
    getStorageMode(),
  ]);
  const latestReport = history[0] ? await getAuditReportById(history[0].id) : null;

  return (
    <CiteScopeWorkspace
      initialHistory={history}
      initialReport={latestReport}
      initialPlan={session.plan}
      initialMaskedKey={session.maskedKey}
      storageMode={storageMode}
    />
  );
}
