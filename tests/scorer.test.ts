import { describe, expect, it } from 'vitest';
import { computeGeoScore } from '@/lib/geo/scorer';
import { analyzeRobotsTxt } from '@/lib/geo/robots-parser';
import { analyzeLlmsTxt } from '@/lib/geo/llms-parser';
import { analyzeHtmlDocument } from '@/lib/geo/html-analyzer';

describe('6-Pillar GEO Scoring Engine', () => {
  it('awards A+ (90-100) to an AI-search-optimized site and sums pillar weights to 100', () => {
    const robots = analyzeRobotsTxt({
      found: true,
      statusCode: 200,
      rawUrl: 'https://leader.example/robots.txt',
      rawText: 'User-agent: *\nAllow: /\nSitemap: https://leader.example/sitemap.xml\n',
    });
    const llms = analyzeLlmsTxt({
      url: 'https://leader.example/llms.txt',
      statusCode: 200,
      contentType: 'text/markdown',
      body: '# Leader\n\n> Leader platform summary.\n\n## Core\n- [Docs](https://leader.example/docs)\n- [Pricing](https://leader.example/pricing)\n- [API](https://leader.example/api)\n',
      fullTxtStatusCode: 200,
      fullTxtContentType: 'text/plain',
      fullTxtBody: '# Full corpus',
    });
    const richBody = Array.from({ length: 8 })
      .map(
        (_, i) =>
          `<p>Paragraph ${i + 1} explains our verified architecture with 99.9% reliability, 120ms latency, and $49 monthly transparent pricing for enterprise SaaS engineering teams deploying distributed analytics pipelines worldwide today.</p>`
      )
      .join('\n');
    const html = analyzeHtmlDocument({
      html: `<!doctype html><html lang="en"><head>
        <title>Leader Platform — Fast AI-Ready Infrastructure</title>
        <meta name="description" content="Leader Platform provides verified sub-120ms infrastructure and full API docs for engineering teams." />
        <link rel="canonical" href="https://leader.example/" />
        <meta property="og:title" content="Leader" />
        <meta property="og:description" content="Leader platform" />
        <meta property="og:image" content="https://leader.example/og.png" />
        <meta name="author" content="Leader Team" />
        <script type="application/ld+json">{"@context":"https://schema.org","@graph":[{"@type":"Organization","name":"Leader","sameAs":["https://github.com/leader"]},{"@type":"FAQPage","dateModified":"2026-12-10"}]}</script>
      </head><body>
        <header><nav><a href="/about">About</a><a href="/pricing">Pricing</a><a href="/docs">Docs</a></nav></header>
        <main><article>
          <h1>Leader Infrastructure Platform</h1>
          <h2>What makes Leader faster?</h2>
          <h2>How much does Leader cost?</h2>
          ${richBody}
          <table><tr><th>Plan</th><th>Price</th></tr><tr><td>Pro</td><td>$49</td></tr></table>
          <ul><li>Item 1</li><li>Item 2</li></ul>
          <a href="https://llmstxt.org">llms.txt</a>
          <a href="https://schema.org">schema.org</a>
        </article></main>
        <footer><time datetime="2026-12-10">2026</time></footer>
      </body></html>`,
      finalUrl: 'https://leader.example/',
      xRobotsTag: '',
    });

    const scored = computeGeoScore({
      finalUrl: 'https://leader.example/',
      protocol: 'https:',
      httpStatus: 200,
      ttfbMs: 180,
      robots,
      llms,
      sitemap: {
        found: true,
        statusCode: 200,
        url: 'https://leader.example/sitemap.xml',
        isSitemapIndex: false,
        urlCount: 42,
        hasLastMod: true,
        sampleUrls: ['https://leader.example/docs'],
      },
      html,
    });

    const maxWeightSum = scored.pillars.reduce((s, p) => s + p.maxScore, 0);
    expect(maxWeightSum).toBe(100);
    expect(scored.overallScore).toBeGreaterThanOrEqual(92);
    expect(scored.readinessTier).toBe('AI Leader');
  });

  it('penalizes blocked AI search bots, missing llms.txt, no schema, and CSR shell traps', () => {
    const robots = analyzeRobotsTxt({
      found: true,
      statusCode: 200,
      rawUrl: 'https://hidden.example/robots.txt',
      rawText: 'User-agent: *\nDisallow: /\n',
    });
    const llms = analyzeLlmsTxt({
      url: 'https://hidden.example/llms.txt',
      statusCode: 404,
      contentType: 'text/plain',
      body: '',
      fullTxtStatusCode: 404,
      fullTxtContentType: 'text/plain',
      fullTxtBody: '',
    });
    const html = analyzeHtmlDocument({
      html: '<!doctype html><html><head><script src="/1.js"></script><script src="/2.js"></script><script src="/3.js"></script></head><body><div id="root"></div></body></html>',
      finalUrl: 'http://hidden.example/',
      xRobotsTag: 'noindex, noai',
    });

    const scored = computeGeoScore({
      finalUrl: 'http://hidden.example/',
      protocol: 'http:',
      httpStatus: 200,
      ttfbMs: 2400,
      robots,
      llms,
      sitemap: {
        found: false,
        statusCode: 404,
        url: 'http://hidden.example/sitemap.xml',
        isSitemapIndex: false,
        urlCount: 0,
        hasLastMod: false,
        sampleUrls: [],
      },
      html,
    });

    expect(scored.overallScore).toBeLessThan(20);
    expect(scored.readinessTier).toBe('AI Invisible');
  });
});
