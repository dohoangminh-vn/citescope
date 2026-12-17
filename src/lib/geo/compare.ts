import crypto from 'node:crypto';
import type { AuditReport, ComparisonDelta, ComparisonReport } from './types';

export function buildComparisonReport(
  primary: AuditReport,
  competitor: AuditReport
): ComparisonReport {
  const overallDiff = primary.overallScore - competitor.overallScore;
  const winner: 'primary' | 'competitor' | 'tie' =
    overallDiff > 0 ? 'primary' : overallDiff < 0 ? 'competitor' : 'tie';

  const pillarDeltas: ComparisonDelta[] = primary.pillars.map((p) => {
    const comp = competitor.pillars.find((c) => c.id === p.id);
    const compScore = comp ? comp.percentage : 0;
    const diff = p.percentage - compScore;
    return {
      pillarId: p.id,
      label: p.label,
      primaryScore: p.percentage,
      competitorScore: compScore,
      diff,
      winner: diff > 0 ? 'primary' : diff < 0 ? 'competitor' : 'tie',
    };
  });

  const winPlaybook: ComparisonReport['winPlaybook'] = [];

  for (const check of primary.checks) {
    if (check.potentialGain <= 0) continue;
    const compCheck = competitor.checks.find((c) => c.id === check.id);
    const compScore = compCheck ? compCheck.score : 0;
    const trailing = compScore > check.score;

    winPlaybook.push({
      title: check.title,
      pillar: check.pillar,
      gapDescription: trailing
        ? `${competitor.hostname} scores ${compScore}/${check.maxScore} vs your ${check.score}/${check.maxScore} on this signal.`
        : `Both sites have room to gain; closing this adds +${check.potentialGain} pts to overtake ${competitor.hostname}.`,
      action: check.recommendation,
      estimatedGain: check.potentialGain,
    });
  }

  winPlaybook.sort((a, b) => b.estimatedGain - a.estimatedGain);

  return {
    id: crypto.randomBytes(6).toString('hex'),
    createdAt: new Date().toISOString(),
    primary,
    competitor,
    overallDiff,
    winner,
    pillarDeltas,
    winPlaybook: winPlaybook.slice(0, 6),
  };
}
