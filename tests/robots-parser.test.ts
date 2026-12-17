import { describe, expect, it } from 'vitest';
import { analyzeRobotsTxt } from '@/lib/geo/robots-parser';

describe('RFC 9309 AI robots.txt parser', () => {
  it('separates AI search bots from training scrapers with agent-specific precedence', () => {
    const sampleRobots = `
# Global default
User-agent: *
Allow: /

# Block training scrapers
User-agent: GPTBot
User-agent: ClaudeBot
Disallow: /

# Explicitly permit live citation bots
User-agent: OAI-SearchBot
Allow: /

User-agent: PerplexityBot
Disallow: /private/
Allow: /

Sitemap: https://example.com/sitemap.xml
`;

    const result = analyzeRobotsTxt({
      found: true,
      statusCode: 200,
      rawUrl: 'https://example.com/robots.txt',
      rawText: sampleRobots,
      targetPath: '/',
    });

    const gptBot = result.bots.find((b) => b.botName === 'GPTBot');
    const claudeBot = result.bots.find((b) => b.botName === 'ClaudeBot');
    const oaiSearch = result.bots.find((b) => b.botName === 'OAI-SearchBot');
    const perplexity = result.bots.find((b) => b.botName === 'PerplexityBot');

    expect(gptBot?.allowed).toBe(false);
    expect(claudeBot?.allowed).toBe(false);
    expect(oaiSearch?.allowed).toBe(true);
    expect(perplexity?.allowed).toBe(true);
    expect(result.searchBotsAllowed).toBe(6);
    expect(result.trainingBotsAllowed).toBe(4);
    expect(result.sitemapUrls).toEqual(['https://example.com/sitemap.xml']);
  });

  it('defaults to allowed when robots.txt is absent', () => {
    const result = analyzeRobotsTxt({
      found: false,
      statusCode: 404,
      rawUrl: 'https://example.com/robots.txt',
      rawText: '',
    });

    expect(result.searchBotsAllowed).toBe(result.searchBotsTotal);
    expect(result.found).toBe(false);
  });
});
