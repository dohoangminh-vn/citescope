import React from 'react';
import { AFFILIATE_PARTNERS } from '@/data/partners';
import { getPartnerClickAnalytics, getStorageMode } from '@/lib/db';
import { PartnerDeskClient } from '@/components/PartnerDeskClient';

export const dynamic = 'force-dynamic';

export default async function PartnerDeskPage() {
  const [analytics, storageMode] = await Promise.all([
    getPartnerClickAnalytics(),
    getStorageMode(),
  ]);

  return (
    <PartnerDeskClient
      initialAnalytics={analytics}
      partners={AFFILIATE_PARTNERS}
      storageMode={storageMode}
    />
  );
}
