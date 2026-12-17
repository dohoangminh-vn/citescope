/**
 * SINGLE SOURCE OF TRUTH — GLOBAL USD AFFILIATE PARTNERS
 * ======================================================
 * How to start earning real USD commissions (no US LLC required — pays to VN bank/Wise/Payoneer):
 * 1. Sign up free as a Publisher on Impact.com (Semrush, HubSpot, Hostinger)
 *    and PartnerStack.com (Surfer SEO, GetResponse, Copy.ai).
 * 2. Copy your approved affiliate tracking link for each partner.
 * 3. Paste it into `affiliateUrl` below and flip `isAffiliateActive: true`.
 *
 * Every outbound click routes through /go/[slug]?src=... and is logged in Turso/SQLite
 * so you can inspect exact CTR by page & diagnostic trigger inside /partner-desk.
 */

import type { PillarId } from '@/lib/geo/types';

export type PartnerNetwork = 'Impact.com' | 'PartnerStack' | 'Direct';

export interface AffiliatePartner {
  slug: string;
  name: string;
  category: 'AI Visibility & SEO' | 'AI Content & GEO' | 'Edge Hosting & Speed' | 'CRM & Lead Capture';
  network: PartnerNetwork;
  signupUrl: string;
  commissionHeadline: string;
  commissionType: 'cpa' | 'recurring';
  estPayoutUsd: number;
  cookieDays: number;
  tagline: string;
  bestFor: string;
  triggerPillars: PillarId[];
  diagnosticPitch: string;
  ctaLabel: string;
  pros: string[];
  cons: string[];
  pricingNote: string;
  /** Replace with your real Impact.com / PartnerStack tracking link */
  affiliateUrl: string;
  isAffiliateActive: boolean;
}

export const AFFILIATE_PARTNERS: AffiliatePartner[] = [
  {
    slug: 'semrush',
    name: 'Semrush AI Visibility Toolkit',
    category: 'AI Visibility & SEO',
    network: 'Impact.com',
    signupUrl: 'https://www.semrush.com/lp/affiliate-program/en/',
    commissionHeadline: '$200 / sale + $10 / free trial',
    commissionType: 'cpa',
    estPayoutUsd: 200,
    cookieDays: 120,
    tagline: 'Track brand mentions across ChatGPT, Perplexity & Google AI Overviews alongside classic SERPs.',
    bestFor: 'Growth teams & agencies needing daily multi-prompt AI Share-of-Voice tracking and backlink intel',
    triggerPillars: ['crawler_access', 'llm_discovery', 'structured_data'],
    diagnosticPitch:
      'Need automated daily AI Overview & LLM mention tracking across hundreds of buyer prompts beyond a single-page crawl?',
    ctaLabel: 'Start Semrush Free Trial',
    pros: [
      'Combines AI Visibility tracking with the industry-standard keyword & backlink index',
      'Tracks competitor share of voice across Google AI Overviews and LLM prompts',
      '120-day attribution window and $10 paid even on qualified free trials',
    ],
    cons: [
      'Entry plans start at $139.95/mo—overkill for tiny hobby sites',
    ],
    pricingNote: 'Free trial available · Paid from $139.95/mo',
    affiliateUrl: 'https://www.semrush.com/',
    isAffiliateActive: false,
  },
  {
    slug: 'surfer-seo',
    name: 'Surfer SEO',
    category: 'AI Content & GEO',
    network: 'PartnerStack',
    signupUrl: 'https://surferseo.com/affiliate-program/',
    commissionHeadline: '25% lifetime recurring USD',
    commissionType: 'recurring',
    estPayoutUsd: 25,
    cookieDays: 60,
    tagline: 'Optimize headings, NLP entity coverage, and Answer-First content blocks for AI & Google citations.',
    bestFor: 'Content teams and niche publishers rewriting articles to win featured answers and RAG snippets',
    triggerPillars: ['content_citability', 'structured_data'],
    diagnosticPitch:
      'Weak Answer-First Citability or missing question-anchored entities? Use real-time NLP scoring to rewrite pages for AI retrieval.',
    ctaLabel: 'Optimize Content with Surfer',
    pros: [
      'Real-time entity coverage & heading structure editor backed by live SERP correlation',
      'Built-in AI Content Humanizer & Internal Link audit workflow',
      'Low customer churn creates compounding 25% lifetime recurring payouts',
    ],
    cons: [
      'Focuses on on-page content rather than server/hosting infrastructure',
    ],
    pricingNote: 'From $99/mo (annual plans available)',
    affiliateUrl: 'https://surferseo.com/',
    isAffiliateActive: false,
  },
  {
    slug: 'cloudways',
    name: 'Cloudways Managed Edge Hosting',
    category: 'Edge Hosting & Speed',
    network: 'Direct',
    signupUrl: 'https://www.cloudways.com/en/affiliate.php',
    commissionHeadline: 'Up to $125/sale or $30 + 7% recurring',
    commissionType: 'cpa',
    estPayoutUsd: 75,
    cookieDays: 90,
    tagline: 'Sub-200ms TTFB managed cloud servers with Cloudflare Enterprise CDN so AI crawlers never time out.',
    bestFor: 'WordPress, WooCommerce & PHP sites suffering from slow TTFB (> 450ms) and crawler drops',
    triggerPillars: ['technical_retrieval'],
    diagnosticPitch:
      'High TTFB causes real-time AI browsing bots (ChatGPT-User, PerplexityBot) to abort fetches. Upgrade to edge-cached cloud infrastructure.',
    ctaLabel: 'Cut TTFB with Cloudways',
    pros: [
      'Built-in Breeze/Varnish/Redis + Cloudflare Enterprise edge caching slashes TTFB',
      'Zero DevOps overhead on top of DigitalOcean, Vultr, AWS, or GCP',
      'Flexible slab ($50-$125/sale) or hybrid recurring commission model',
    ],
    cons: [
      'No built-in email hosting (requires separate workspace email)',
    ],
    pricingNote: '3-day free trial (no card) · From $14/mo',
    affiliateUrl: 'https://www.cloudways.com/',
    isAffiliateActive: false,
  },
  {
    slug: 'hostinger',
    name: 'Hostinger Business & Cloud',
    category: 'Edge Hosting & Speed',
    network: 'Impact.com',
    signupUrl: 'https://www.hostinger.com/affiliates',
    commissionHeadline: 'Up to 40% per sale',
    commissionType: 'cpa',
    estPayoutUsd: 40,
    cookieDays: 30,
    tagline: 'Fast LiteSpeed server stack + global CDN for indie founders and SMB sites migrating off slow shared hosts.',
    bestFor: 'Budget-conscious founders and agencies deploying fast SSR sites or WordPress blogs under $10/mo',
    triggerPillars: ['technical_retrieval'],
    diagnosticPitch:
      'Need an affordable upgrade to HTTPS + LiteSpeed caching + global CDN for fast AI crawler retrieval?',
    ctaLabel: 'Check Hostinger Plans',
    pros: [
      'LiteSpeed Enterprise + built-in CDN delivers fast global TTFB at entry-level pricing',
      'Free SSL, automatic backups, and simple DNS/robots management',
      'High checkout conversion rate for solo builders and SMBs',
    ],
    cons: [
      'Best pricing requires multi-year billing commitment',
    ],
    pricingNote: 'From $2.99–$8.99/mo promotional plans',
    affiliateUrl: 'https://www.hostinger.com/',
    isAffiliateActive: false,
  },
  {
    slug: 'hubspot',
    name: 'HubSpot AI CRM & Marketing Hub',
    category: 'CRM & Lead Capture',
    network: 'Impact.com',
    signupUrl: 'https://www.hubspot.com/partners/affiliates',
    commissionHeadline: '30% recurring (1st year) · 180d cookie',
    commissionType: 'recurring',
    estPayoutUsd: 150,
    cookieDays: 180,
    tagline: 'Capture, qualify, and convert high-intent visitors arriving from ChatGPT, Perplexity, and Google AI.',
    bestFor: 'B2B SaaS teams and agencies turning AI search referrals into tracked pipeline and attribution reports',
    triggerPillars: ['trust_attribution'],
    diagnosticPitch:
      'AI-referred visitors convert higher than classic search clicks—capture and attribute every referral in a free-to-start CRM.',
    ctaLabel: 'Start Free with HubSpot',
    pros: [
      'Generous free CRM tier makes visitor signups virtually frictionless',
      'Industry-longest 180-day affiliate cookie window on Impact.com',
      'Scales smoothly into $500–$1,000+/mo enterprise marketing tiers',
    ],
    cons: [
      'Advanced automation tiers get expensive as contact lists grow',
    ],
    pricingNote: 'Free CRM forever · Paid hubs from $20/mo',
    affiliateUrl: 'https://www.hubspot.com/',
    isAffiliateActive: false,
  },
  {
    slug: 'getresponse',
    name: 'GetResponse AI Marketing Suite',
    category: 'CRM & Lead Capture',
    network: 'PartnerStack',
    signupUrl: 'https://www.getresponse.com/affiliate-programs',
    commissionHeadline: '40%–60% recurring (12 months)',
    commissionType: 'recurring',
    estPayoutUsd: 45,
    cookieDays: 90,
    tagline: 'AI email funnels, newsletters, and landing pages to retain and monetize organic AI search traffic.',
    bestFor: 'Solo founders, newsletters, and SMB agencies building automated email conversion funnels',
    triggerPillars: ['trust_attribution', 'content_citability'],
    diagnosticPitch:
      'Turn one-time AI search visitors into repeat newsletter subscribers and automated product buyers.',
    ctaLabel: 'Try GetResponse Free',
    pros: [
      'Among the highest recurring affiliate cuts in SaaS (40%–60% for 12 months)',
      'All-in-one email automation, AI landing pages, and webinar funnels',
      '90-day PartnerStack cookie tracking',
    ],
    cons: [
      'Less enterprise CRM depth compared to HubSpot',
    ],
    pricingNote: 'Free plan up to 500 contacts · Paid from $19/mo',
    affiliateUrl: 'https://www.getresponse.com/',
    isAffiliateActive: false,
  },
];

export interface PartnerComparisonMatchup {
  slug: string;
  title: string;
  subtitle: string;
  partnerASlug: string;
  partnerBSlug: string;
  answerFirstVerdict: string;
  criteriaRows: Array<{
    criterion: string;
    partnerAValue: string;
    partnerBValue: string;
    winner: 'A' | 'B' | 'Tie';
  }>;
  faqs: Array<{ question: string; answer: string }>;
}

export const COMPARISON_MATCHUPS: PartnerComparisonMatchup[] = [
  {
    slug: 'semrush-vs-surfer-seo-for-ai-search',
    title: 'Semrush vs Surfer SEO for AI Search (GEO) in 2026–2027',
    subtitle: 'Full-suite AI Visibility & backlink telemetry vs real-time NLP Answer-First content optimization.',
    partnerASlug: 'semrush',
    partnerBSlug: 'surfer-seo',
    answerFirstVerdict:
      'Choose Semrush if you need multi-engine AI Overview tracking, competitor prompt analytics, and technical site audits in one platform (starting at $139.95/mo with a free trial). Choose Surfer SEO if your technical crawl is already healthy and your main bottleneck is rewriting articles with stronger NLP entity density and Answer-First blocks ($99/mo).',
    criteriaRows: [
      {
        criterion: 'AI Search & LLM Visibility Tracking',
        partnerAValue: 'Dedicated AI Visibility Toolkit tracking AI Overviews & brand mentions',
        partnerBValue: 'Focuses on on-page content & NLP entity optimization',
        winner: 'A',
      },
      {
        criterion: 'Real-Time Content & Answer-First Editor',
        partnerAValue: 'SEO Writing Assistant (solid baseline)',
        partnerBValue: 'Best-in-class live NLP term coverage & outline editor',
        winner: 'B',
      },
      {
        criterion: 'Technical Crawl, Backlinks & Competitor Intel',
        partnerAValue: 'Industry-leading link index + site audit suite',
        partnerBValue: 'Limited technical crawling / no full backlink DB',
        winner: 'A',
      },
      {
        criterion: 'Entry Price for Solo Publishers',
        partnerAValue: 'From $139.95/mo (free trial available)',
        partnerBValue: 'From $99/mo',
        winner: 'B',
      },
    ],
    faqs: [
      {
        question: 'Can you use CiteScope together with Semrush or Surfer SEO?',
        answer:
          'Yes. CiteScope runs an instant free technical GEO check (12 AI bots, /llms.txt, JSON-LD, TTFB, CSR traps) in 3 seconds. Once technical blockers are fixed, Surfer SEO helps rewrite content for higher citability while Semrush tracks ongoing rankings and AI visibility across thousands of keywords.',
      },
      {
        question: 'Which tool is better for B2B SEO agencies selling GEO retainers?',
        answer:
          'Agencies typically lead with CiteScope for fast white-label prospect audits, pair it with Semrush for client-wide keyword and AI Overview reporting, and use Surfer SEO when producing high-volume Answer-First content briefs.',
      },
    ],
  },
  {
    slug: 'cloudways-vs-hostinger-for-ai-crawler-ttfb',
    title: 'Cloudways vs Hostinger for Sub-200ms TTFB & AI Crawlers',
    subtitle: 'Managed cloud edge performance vs budget LiteSpeed hosting for ChatGPT Search & Perplexity bots.',
    partnerASlug: 'cloudways',
    partnerBSlug: 'hostinger',
    answerFirstVerdict:
      'Choose Cloudways if you run revenue-generating SaaS marketing sites, WooCommerce stores, or high-traffic WordPress builds needing dedicated cloud RAM and Cloudflare Enterprise edge caching under 200ms TTFB ($14+/mo). Choose Hostinger if you are launching lean content or portfolio sites under $10/mo with solid LiteSpeed caching and free SSL.',
    criteriaRows: [
      {
        criterion: 'Dedicated Cloud Isolation & Burst Handling',
        partnerAValue: 'Dedicated cloud instances (DO, Vultr, AWS, GCP)',
        partnerBValue: 'Shared / managed LiteSpeed tiers (cloud tiers cost more)',
        winner: 'A',
      },
      {
        criterion: 'AI Crawler Burst Tolerance (GPTBot, PerplexityBot)',
        partnerAValue: 'Handles heavy crawler spikes cleanly with Varnish + Redis',
        partnerBValue: 'Good for small-to-medium sites; tighter inode/CPU limits on entry tiers',
        winner: 'A',
      },
      {
        criterion: 'Entry Budget & Free Trial',
        partnerAValue: '3-day free trial (no card), from $14/mo',
        partnerBValue: 'Promotional plans from $2.99–$8.99/mo',
        winner: 'B',
      },
      {
        criterion: 'Beginner Setup Simplicity',
        partnerAValue: 'Clean panel aimed at agencies & developers',
        partnerBValue: 'Ultra-simple hPanel + free domain/email options',
        winner: 'B',
      },
    ],
    faqs: [
      {
        question: 'Why does TTFB matter for ChatGPT Search and Perplexity?',
        answer:
          'Real-time AI browsing agents (such as ChatGPT-User and PerplexityBot) operate under strict latency budgets while assembling live answers. Pages with TTFB over 1,000ms are frequently skipped in favor of faster competing sources.',
      },
    ],
  },
  {
    slug: 'hubspot-vs-getresponse-for-ai-traffic-conversion',
    title: 'HubSpot vs GetResponse: Converting AI Search Visitors into Pipeline',
    subtitle: 'Full B2B CRM attribution vs high-ROI AI email automation funnels.',
    partnerASlug: 'hubspot',
    partnerBSlug: 'getresponse',
    answerFirstVerdict:
      'Choose HubSpot if you sell B2B SaaS or agency retainers and need full CRM deal pipelines, contact attribution, and a free-forever CRM starting point. Choose GetResponse if your focus is capturing newsletter subscribers and running automated email sales funnels at a much lower monthly cost ($19/mo vs HubSpot paid tiers).',
    criteriaRows: [
      {
        criterion: 'B2B CRM & Multi-Touch Attribution',
        partnerAValue: 'Best-in-class CRM pipeline & referral tracking',
        partnerBValue: 'Lightweight contact tagging & funnel tracking',
        winner: 'A',
      },
      {
        criterion: 'Email Automation Cost at 5,000+ Contacts',
        partnerAValue: 'Scales steeply on Marketing Hub Professional',
        partnerBValue: 'Significantly more affordable for newsletter & creator lists',
        winner: 'B',
      },
      {
        criterion: 'Free Starter Experience',
        partnerAValue: 'Generous free CRM + forms + live chat',
        partnerBValue: 'Free plan up to 500 contacts + landing page builder',
        winner: 'Tie',
      },
    ],
    faqs: [
      {
        question: 'How do you track visitors coming from ChatGPT or Perplexity in a CRM?',
        answer:
          'Capture document.referrer and UTM parameters (such as utm_source=chatgpt.com or perplexity.ai) inside hidden form fields when users download a lead magnet or book a demo, then report closed-won revenue by AI channel.',
      },
    ],
  },
];

export function getPartnerBySlug(slug: string): AffiliatePartner | undefined {
  return AFFILIATE_PARTNERS.find((p) => p.slug === slug);
}

export function getRecommendedPartnersForPillars(weakPillars: PillarId[]): AffiliatePartner[] {
  const scored = AFFILIATE_PARTNERS.map((partner) => {
    const overlap = partner.triggerPillars.filter((p) => weakPillars.includes(p)).length;
    return { partner, overlap };
  });
  scored.sort((a, b) => b.overlap - a.overlap || b.partner.estPayoutUsd - a.partner.estPayoutUsd);
  return scored.slice(0, 3).map((s) => s.partner);
}
