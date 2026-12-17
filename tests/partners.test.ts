import { describe, expect, it } from 'vitest';
import {
  AFFILIATE_PARTNERS,
  COMPARISON_MATCHUPS,
  getPartnerBySlug,
  getRecommendedPartnersForPillars,
} from '@/data/partners';

describe('Global Affiliate Partner Catalog & Diagnostic Matching', () => {
  it('resolves every partner referenced in programmatic comparison matchups', () => {
    expect(AFFILIATE_PARTNERS.length).toBeGreaterThanOrEqual(6);
    for (const matchup of COMPARISON_MATCHUPS) {
      expect(getPartnerBySlug(matchup.partnerASlug)).toBeDefined();
      expect(getPartnerBySlug(matchup.partnerBSlug)).toBeDefined();
    }
  });

  it('matches hosting speed partners first when technical_retrieval is the weak pillar', () => {
    const picks = getRecommendedPartnersForPillars(['technical_retrieval']);
    expect(picks).toHaveLength(3);
    expect(picks[0]?.category).toBe('Edge Hosting & Speed');
  });

  it('matches AI visibility / content partners when content_citability is weak', () => {
    const picks = getRecommendedPartnersForPillars(['content_citability', 'structured_data']);
    const slugs = picks.map((p) => p.slug);
    expect(slugs).toContain('surfer-seo');
  });
});
