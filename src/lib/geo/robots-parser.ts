import type { AiBotRuleResult, BotCategory, RobotsAnalysis } from './types';

export interface TrackedAiBot {
  botName: string;
  vendor: string;
  category: BotCategory;
  purpose: string;
}

export const TRACKED_AI_BOTS: TrackedAiBot[] = [
  {
    botName: 'OAI-SearchBot',
    vendor: 'OpenAI',
    category: 'search',
    purpose: 'ChatGPT Search indexing & live web citations',
  },
  {
    botName: 'ChatGPT-User',
    vendor: 'OpenAI',
    category: 'assistant',
    purpose: 'Real-time user-triggered browsing inside ChatGPT',
  },
  {
    botName: 'PerplexityBot',
    vendor: 'Perplexity',
    category: 'search',
    purpose: 'Perplexity AI answer engine indexing & citations',
  },
  {
    botName: 'Claude-SearchBot',
    vendor: 'Anthropic',
    category: 'search',
    purpose: 'Claude web search indexing & source retrieval',
  },
  {
    botName: 'Googlebot',
    vendor: 'Google',
    category: 'search',
    purpose: 'Google Search & AI Overviews / Gemini grounding',
  },
  {
    botName: 'Applebot',
    vendor: 'Apple',
    category: 'search',
    purpose: 'Apple Intelligence, Siri & Spotlight web answers',
  },
  {
    botName: 'GPTBot',
    vendor: 'OpenAI',
    category: 'training',
    purpose: 'OpenAI foundation model pre-training crawler',
  },
  {
    botName: 'ClaudeBot',
    vendor: 'Anthropic',
    category: 'training',
    purpose: 'Anthropic Claude training dataset crawler',
  },
  {
    botName: 'Google-Extended',
    vendor: 'Google',
    category: 'training',
    purpose: 'Gemini model training & Vertex AI grounding opt-in',
  },
  {
    botName: 'CCBot',
    vendor: 'Common Crawl',
    category: 'training',
    purpose: 'Open web corpus used by open-weight & commercial LLMs',
  },
  {
    botName: 'Meta-ExternalAgent',
    vendor: 'Meta',
    category: 'training',
    purpose: 'Meta AI web indexing and model training crawler',
  },
  {
    botName: 'Bytespider',
    vendor: 'ByteDance',
    category: 'training',
    purpose: 'ByteDance / Doubao AI crawler',
  },
];

interface RobotsRule {
  type: 'allow' | 'disallow';
  pattern: string;
}

interface RobotsGroup {
  agents: string[];
  rules: RobotsRule[];
  crawlDelay: number | null;
}

function escapeRegexChar(ch: string): string {
  return ch.replace(/[.+?^${}()|[\]\\]/g, '\\$&');
}

function matchRobotsPattern(path: string, pattern: string): boolean {
  if (pattern === '') return false;
  let regexStr = '^';
  let endAnchored = false;
  let raw = pattern;
  if (raw.endsWith('$')) {
    endAnchored = true;
    raw = raw.slice(0, -1);
  }

  for (const ch of raw) {
    if (ch === '*') {
      regexStr += '.*';
    } else {
      regexStr += escapeRegexChar(ch);
    }
  }
  if (endAnchored) {
    regexStr += '$';
  }
  try {
    return new RegExp(regexStr).test(path);
  } catch {
    return path.startsWith(pattern);
  }
}

function parseGroups(rawText: string): { groups: RobotsGroup[]; sitemaps: string[] } {
  const groups: RobotsGroup[] = [];
  const sitemaps: string[] = [];
  let current: RobotsGroup | null = null;
  let sawRuleInCurrent = false;

  const lines = rawText.split(/\r?\n/);
  for (const rawLine of lines) {
    const lineWithoutComment = rawLine.split('#')[0]?.trim() ?? '';
    if (!lineWithoutComment) continue;

    const colonIndex = lineWithoutComment.indexOf(':');
    if (colonIndex === -1) continue;

    const field = lineWithoutComment.slice(0, colonIndex).trim().toLowerCase();
    const value = lineWithoutComment.slice(colonIndex + 1).trim();

    if (field === 'sitemap') {
      if (value) sitemaps.push(value);
      continue;
    }

    if (field === 'user-agent') {
      if (!value) continue;
      if (!current || sawRuleInCurrent) {
        current = { agents: [value.toLowerCase()], rules: [], crawlDelay: null };
        groups.push(current);
        sawRuleInCurrent = false;
      } else {
        current.agents.push(value.toLowerCase());
      }
      continue;
    }

    if (!current) continue;

    if (field === 'allow') {
      sawRuleInCurrent = true;
      current.rules.push({ type: 'allow', pattern: value });
    } else if (field === 'disallow') {
      sawRuleInCurrent = true;
      current.rules.push({ type: 'disallow', pattern: value });
    } else if (field === 'crawl-delay') {
      sawRuleInCurrent = true;
      const parsed = Number.parseFloat(value);
      if (!Number.isNaN(parsed) && parsed >= 0) {
        current.crawlDelay = parsed;
      }
    }
  }

  return { groups, sitemaps };
}

function evaluateBotForPath(
  botName: string,
  groups: RobotsGroup[],
  targetPath: string
): { allowed: boolean; matchedAgent: string; matchedDirective: string } {
  const botLower = botName.toLowerCase();

  // RFC 9309: exact product token match takes precedence over wildcard '*'
  const specificGroups = groups.filter((g) => g.agents.some((a) => a === botLower));
  const wildcardGroups = groups.filter((g) => g.agents.includes('*'));

  const applicableGroups = specificGroups.length > 0 ? specificGroups : wildcardGroups;
  const matchedAgent = specificGroups.length > 0 ? botName : wildcardGroups.length > 0 ? '*' : 'none (default allow)';

  if (applicableGroups.length === 0) {
    return {
      allowed: true,
      matchedAgent,
      matchedDirective: 'Implicit Allow (no matching rule)',
    };
  }

  const allRules = applicableGroups.flatMap((g) => g.rules);
  let bestRule: RobotsRule | null = null;
  let bestLen = -1;

  for (const rule of allRules) {
    if (rule.pattern === '') continue;
    if (matchRobotsPattern(targetPath, rule.pattern)) {
      const len = rule.pattern.length;
      if (len > bestLen || (len === bestLen && rule.type === 'allow')) {
        bestLen = len;
        bestRule = rule;
      }
    }
  }

  if (!bestRule) {
    return {
      allowed: true,
      matchedAgent,
      matchedDirective: 'Implicit Allow (path not restricted)',
    };
  }

  return {
    allowed: bestRule.type === 'allow',
    matchedAgent,
    matchedDirective: `${bestRule.type === 'allow' ? 'Allow' : 'Disallow'}: ${bestRule.pattern}`,
  };
}

export function analyzeRobotsTxt(params: {
  found: boolean;
  statusCode: number | null;
  rawUrl: string;
  rawText: string;
  targetPath?: string;
}): RobotsAnalysis {
  const targetPath = params.targetPath && params.targetPath.startsWith('/') ? params.targetPath : '/';
  const cleanedText = params.found ? params.rawText : '';
  const { groups, sitemaps } = params.found ? parseGroups(cleanedText) : { groups: [], sitemaps: [] };

  const bots: AiBotRuleResult[] = TRACKED_AI_BOTS.map((bot) => {
    if (!params.found) {
      return {
        ...bot,
        allowed: true,
        matchedAgent: 'none (no robots.txt)',
        matchedDirective: 'Implicit Allow (robots.txt absent)',
      };
    }
    const evalResult = evaluateBotForPath(bot.botName, groups, targetPath);
    return {
      ...bot,
      ...evalResult,
    };
  });

  const searchBots = bots.filter((b) => b.category === 'search' || b.category === 'assistant');
  const trainingBots = bots.filter((b) => b.category === 'training');

  const wildcardDelay = groups.find((g) => g.agents.includes('*') && g.crawlDelay !== null)?.crawlDelay ?? null;

  return {
    found: params.found,
    statusCode: params.statusCode,
    rawUrl: params.rawUrl,
    rawText: cleanedText.slice(0, 12000),
    byteLength: Buffer.byteLength(cleanedText, 'utf8'),
    sitemapUrls: Array.from(new Set(sitemaps)).slice(0, 10),
    crawlDelay: wildcardDelay,
    bots,
    searchBotsAllowed: searchBots.filter((b) => b.allowed).length,
    searchBotsTotal: searchBots.length,
    trainingBotsAllowed: trainingBots.filter((b) => b.allowed).length,
    trainingBotsTotal: trainingBots.length,
  };
}
