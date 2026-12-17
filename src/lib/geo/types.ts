export type CheckStatus = 'pass' | 'warn' | 'fail';

export type PillarId =
  | 'crawler_access'
  | 'llm_discovery'
  | 'structured_data'
  | 'content_citability'
  | 'technical_retrieval'
  | 'trust_attribution';

export type ImpactLevel = 'critical' | 'high' | 'medium' | 'low';
export type EffortLevel = '5 min' | '15 min' | '30 min' | 'Dev sprint';

export interface DiagnosticCheck {
  id: string;
  pillar: PillarId;
  title: string;
  status: CheckStatus;
  score: number;
  maxScore: number;
  impact: ImpactLevel;
  effort: EffortLevel;
  summary: string;
  evidence: string;
  recommendation: string;
  codeSnippet?: string;
  potentialGain: number;
}

export interface PillarScore {
  id: PillarId;
  label: string;
  shortLabel: string;
  weight: number;
  score: number;
  maxScore: number;
  percentage: number;
  status: CheckStatus;
  passedCount: number;
  totalCount: number;
}

export type BotCategory = 'search' | 'training' | 'assistant';

export interface AiBotRuleResult {
  botName: string;
  vendor: string;
  category: BotCategory;
  purpose: string;
  allowed: boolean;
  matchedAgent: string;
  matchedDirective: string;
}

export interface RobotsAnalysis {
  found: boolean;
  statusCode: number | null;
  rawUrl: string;
  rawText: string;
  byteLength: number;
  sitemapUrls: string[];
  crawlDelay: number | null;
  bots: AiBotRuleResult[];
  searchBotsAllowed: number;
  searchBotsTotal: number;
  trainingBotsAllowed: number;
  trainingBotsTotal: number;
}

export interface LlmsTxtAnalysis {
  found: boolean;
  validFormat: boolean;
  isSoft404Html: boolean;
  statusCode: number | null;
  url: string;
  hasH1Title: boolean;
  hasSummaryBlockquote: boolean;
  sectionCount: number;
  linkCount: number;
  estimatedTokens: number;
  preview: string;
  fullTxtFound: boolean;
  fullTxtStatusCode: number | null;
}

export interface SitemapAnalysis {
  found: boolean;
  statusCode: number | null;
  url: string;
  isSitemapIndex: boolean;
  urlCount: number;
  hasLastMod: boolean;
  sampleUrls: string[];
}

export interface SchemaNodeSummary {
  type: string;
  properties: string[];
  hasSameAs: boolean;
  hasAuthor: boolean;
  hasDateModified: boolean;
}

export interface HeadingNode {
  level: number;
  text: string;
  isQuestion: boolean;
}

export interface HtmlAnalysis {
  title: string;
  metaDescription: string;
  canonicalUrl: string;
  lang: string;
  metaRobots: string;
  xRobotsTag: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  twitterCard: string;
  h1Count: number;
  h2Count: number;
  h3Count: number;
  headings: HeadingNode[];
  questionHeadingsCount: number;
  wordCount: number;
  htmlBytes: number;
  textToHtmlRatio: number;
  looksLikeCsrShell: boolean;
  conciseAnswerBlocks: number;
  tableCount: number;
  listCount: number;
  statMentionsCount: number;
  semanticLandmarks: {
    main: boolean;
    article: boolean;
    nav: boolean;
    header: boolean;
    footer: boolean;
  };
  jsonLdCount: number;
  jsonLdParseErrors: number;
  schemaTypes: string[];
  schemaNodes: SchemaNodeSummary[];
  hasAuthorSignal: boolean;
  hasDateSignal: boolean;
  hasAboutOrContactLink: boolean;
  hasPricingOrDocsLink: boolean;
  externalLinksCount: number;
  internalLinks: Array<{ text: string; href: string }>;
  extractableExcerpts: string[];
}

export interface FixKit {
  llmsTxt: string;
  robotsTxtSmartPolicy: string;
  robotsTxtAllowAllPolicy: string;
  robotsTxtStrictPolicy: string;
  jsonLdPatch: string;
  embedBadgeMarkdown: string;
  embedBadgeHtml: string;
}

export interface AuditReport {
  id: string;
  createdAt: string;
  inputUrl: string;
  finalUrl: string;
  hostname: string;
  protocol: string;
  httpStatus: number;
  ttfbMs: number;
  totalAuditMs: number;
  overallScore: number;
  grade: string;
  readinessTier: 'AI Leader' | 'Citation Ready' | 'Partially Visible' | 'AI Invisible';
  pillars: PillarScore[];
  checks: DiagnosticCheck[];
  robots: RobotsAnalysis;
  llms: LlmsTxtAnalysis;
  sitemap: SitemapAnalysis;
  html: HtmlAnalysis;
  fixKit: FixKit;
  crawlWarnings: string[];
}

export interface AuditSummaryRow {
  id: string;
  createdAt: string;
  hostname: string;
  finalUrl: string;
  overallScore: number;
  grade: string;
  readinessTier: string;
  ttfbMs: number;
  llmsFound: boolean;
  searchBotsAllowed: number;
  searchBotsTotal: number;
}

export interface ComparisonDelta {
  pillarId: PillarId;
  label: string;
  primaryScore: number;
  competitorScore: number;
  diff: number;
  winner: 'primary' | 'competitor' | 'tie';
}

export interface ComparisonReport {
  id: string;
  createdAt: string;
  primary: AuditReport;
  competitor: AuditReport;
  overallDiff: number;
  winner: 'primary' | 'competitor' | 'tie';
  pillarDeltas: ComparisonDelta[];
  winPlaybook: Array<{
    title: string;
    pillar: PillarId;
    gapDescription: string;
    action: string;
    estimatedGain: number;
  }>;
}
