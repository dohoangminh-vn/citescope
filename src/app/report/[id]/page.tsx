import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getAuditReportById } from '@/lib/db';
import { PrintReportView } from '@/components/PrintReportView';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const report = await getAuditReportById(id);
  if (!report) {
    return { title: 'Report Not Found — CiteScope' };
  }

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://citescope.app').replace(/\/$/, '');
  const ogUrl = `${siteUrl}/og-image?host=${encodeURIComponent(
    report.hostname
  )}&score=${report.overallScore}&grade=${encodeURIComponent(
    report.grade
  )}&tier=${encodeURIComponent(report.readinessTier)}`;

  const title = `${report.hostname} scored ${report.overallScore}/100 (${report.grade}) — CiteScope GEO Audit`;
  const description = `${report.readinessTier}: ${report.robots.searchBotsAllowed}/${report.robots.searchBotsTotal} AI search bots allowed, TTFB ${report.ttfbMs} ms, llms.txt ${report.llms.found ? 'Active' : 'Missing'}.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [{ url: ogUrl, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogUrl],
    },
  };
}

export default async function ReportPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ agency?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const report = await getAuditReportById(id);

  if (!report) {
    notFound();
  }

  return <PrintReportView report={report} agencyName={query.agency} />;
}
