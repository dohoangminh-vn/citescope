'use client';

import React from 'react';
import type { PillarScore } from '@/lib/geo/types';

export function ScoreGauge({
  score,
  grade,
  tier,
  size = 176,
}: {
  score: number;
  grade: string;
  tier: string;
  size?: number;
}) {
  const strokeWidth = 11;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const offset = circumference - (clamped / 100) * circumference;

  const strokeColor =
    clamped >= 85
      ? '#059669'
      : clamped >= 70
        ? '#2563EB'
        : clamped >= 50
          ? '#D97706'
          : '#DC2626';

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={`GEO Readiness Score ${clamped} out of 100, Grade ${grade}, ${tier}`}
        className="-rotate-90"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          className="text-slate-200 dark:text-slate-800"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 650ms cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-mono-tabular text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
          {clamped}
        </span>
        <span className="font-mono-tabular text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          / 100 · {grade}
        </span>
        <span
          className="mt-1.5 inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
          style={{
            backgroundColor: `${strokeColor}18`,
            color: strokeColor,
          }}
        >
          {tier}
        </span>
      </div>
    </div>
  );
}

export function PillarRadarChart({
  primaryPillars,
  competitorPillars,
  primaryLabel = 'Target Site',
  competitorLabel,
  size = 290,
}: {
  primaryPillars: PillarScore[];
  competitorPillars?: PillarScore[];
  primaryLabel?: string;
  competitorLabel?: string;
  size?: number;
}) {
  const cx = size / 2;
  const cy = size / 2;
  const maxR = size * 0.34;
  const count = primaryPillars.length;

  const angleFor = (idx: number) => (Math.PI * 2 * idx) / count - Math.PI / 2;

  const pointAt = (idx: number, pct: number) => {
    const angle = angleFor(idx);
    const r = (Math.max(4, Math.min(100, pct)) / 100) * maxR;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const toPolygon = (pillars: PillarScore[]) =>
    pillars
      .map((p, idx) => {
        const pt = pointAt(idx, p.percentage);
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      })
      .join(' ');

  const rings = [25, 50, 75, 100];

  return (
    <div className="flex flex-col items-center">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={`6-pillar GEO radar chart for ${primaryLabel}`}
        className="overflow-visible"
      >
        {/* Concentric grid polygons */}
        {rings.map((ringPct) => {
          const pts = primaryPillars
            .map((_p, idx) => {
              const pt = pointAt(idx, ringPct);
              return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
            })
            .join(' ');
          return (
            <polygon
              key={ringPct}
              points={pts}
              fill="none"
              stroke="currentColor"
              className="text-slate-200 dark:text-slate-800"
              strokeWidth={ringPct === 100 ? 1.25 : 0.9}
              strokeDasharray={ringPct === 100 ? undefined : '3 3'}
            />
          );
        })}

        {/* Spokes */}
        {primaryPillars.map((p, idx) => {
          const outer = pointAt(idx, 100);
          return (
            <line
              key={p.id}
              x1={cx}
              y1={cy}
              x2={outer.x}
              y2={outer.y}
              stroke="currentColor"
              className="text-slate-200 dark:text-slate-800"
              strokeWidth={1}
            />
          );
        })}

        {/* Competitor polygon (optional overlay) */}
        {competitorPillars && competitorPillars.length === count && (
          <g>
            <polygon
              points={toPolygon(competitorPillars)}
              fill="#EA580C"
              fillOpacity={0.14}
              stroke="#EA580C"
              strokeWidth={2}
              strokeDasharray="5 3"
            />
            {competitorPillars.map((p, idx) => {
              const pt = pointAt(idx, p.percentage);
              return <circle key={`comp-${p.id}`} cx={pt.x} cy={pt.y} r={3.5} fill="#EA580C" />;
            })}
          </g>
        )}

        {/* Primary polygon */}
        <polygon
          points={toPolygon(primaryPillars)}
          fill="#2563EB"
          fillOpacity={0.18}
          stroke="#2563EB"
          strokeWidth={2.25}
        />
        {primaryPillars.map((p, idx) => {
          const pt = pointAt(idx, p.percentage);
          return (
            <circle
              key={`prim-${p.id}`}
              cx={pt.x}
              cy={pt.y}
              r={4}
              fill="#2563EB"
              stroke="#FFFFFF"
              strokeWidth={1.5}
            />
          );
        })}

        {/* Axis labels */}
        {primaryPillars.map((p, idx) => {
          const angle = angleFor(idx);
          const labelR = maxR + 28;
          const x = cx + labelR * Math.cos(angle);
          const y = cy + labelR * Math.sin(angle);
          const anchor =
            Math.cos(angle) > 0.25 ? 'start' : Math.cos(angle) < -0.25 ? 'end' : 'middle';

          return (
            <g key={`lbl-${p.id}`}>
              <text
                x={x}
                y={y - 4}
                textAnchor={anchor}
                className="fill-slate-700 text-[11px] font-semibold dark:fill-slate-300"
              >
                {p.shortLabel}
              </text>
              <text
                x={x}
                y={y + 10}
                textAnchor={anchor}
                className="font-mono-tabular fill-slate-500 text-[10.5px] font-medium dark:fill-slate-400"
              >
                {p.percentage}%
              </text>
            </g>
          );
        })}
      </svg>

      {competitorLabel && (
        <div className="mt-2 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
            {primaryLabel}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-orange-600" />
            {competitorLabel}
          </span>
        </div>
      )}
    </div>
  );
}

export function ScoreTrendChart({
  points,
}: {
  points: Array<{ label: string; score: number; host: string }>;
}) {
  if (points.length < 2) return null;

  const width = 560;
  const height = 148;
  const padX = 32;
  const padY = 18;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const ordered = [...points].reverse().slice(-12);
  const coords = ordered.map((pt, i) => {
    const x = padX + (ordered.length === 1 ? innerW / 2 : (i / (ordered.length - 1)) * innerW);
    const y = padY + innerH - (Math.max(0, Math.min(100, pt.score)) / 100) * innerH;
    return { ...pt, x, y };
  });

  const linePath = coords
    .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padY + innerH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padY + innerH).toFixed(1)} Z`;

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-36 w-full min-w-[360px]"
        role="img"
        aria-label="Recent audit score trajectory"
      >
        {[25, 50, 75, 100].map((v) => {
          const y = padY + innerH - (v / 100) * innerH;
          return (
            <g key={v}>
              <line
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke="currentColor"
                className="text-slate-200 dark:text-slate-800"
                strokeDasharray="3 3"
              />
              <text
                x={4}
                y={y + 3}
                className="font-mono-tabular fill-slate-400 text-[9.5px]"
              >
                {v}
              </text>
            </g>
          );
        })}

        <path d={areaPath} fill="#2563EB" fillOpacity={0.1} />
        <path d={linePath} fill="none" stroke="#2563EB" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" />

        {coords.map((c, idx) => (
          <g key={`${c.host}-${idx}`}>
            <circle cx={c.x} cy={c.y} r={4} fill="#2563EB" stroke="#FFFFFF" strokeWidth={1.5} />
            <text
              x={c.x}
              y={c.y - 8}
              textAnchor="middle"
              className="font-mono-tabular fill-slate-700 text-[9.5px] font-semibold dark:fill-slate-200"
            >
              {c.score}
            </text>
            <text
              x={c.x}
              y={height - 3}
              textAnchor="middle"
              className="fill-slate-400 text-[9px]"
            >
              {c.host.replace(/^www\./, '').slice(0, 12)}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
