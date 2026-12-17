import { describe, expect, it } from 'vitest';
import { analyzeHtmlDocument } from '@/lib/geo/html-analyzer';
import { analyzeLlmsTxt } from '@/lib/geo/llms-parser';

describe('HTML DOM, JSON-LD, CSR trap & llms.txt analysis', () => {
  it('extracts JSON-LD graph, question headings, concise answer blocks, and quantitative signals', () => {
    const html = `<!doctype html>
<html lang="en">
  <head>
    <title>Acme Analytics | Real-Time B2B Telemetry</title>
    <meta name="description" content="Acme Analytics delivers sub-200ms B2B product telemetry for SaaS teams." />
    <link rel="canonical" href="https://acme.example/" />
    <meta property="og:title" content="Acme Analytics" />
    <meta property="og:description" content="Real-time telemetry" />
    <meta property="og:image" content="https://acme.example/og.png" />
    <script type="application/ld+json">
      {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Organization",
            "name": "Acme Analytics",
            "sameAs": ["https://github.com/acme"]
          },
          {
            "@type": "FAQPage",
            "dateModified": "2026-12-01"
          }
        ]
      }
    </script>
  </head>
  <body>
    <header><nav><a href="/pricing">Pricing</a><a href="/docs">Docs</a><a href="/about">About</a></nav></header>
    <main>
      <article>
        <h1>Real-Time Product Telemetry for B2B SaaS</h1>
        <h2>How does Acme reduce query latency by 80%?</h2>
        <p>Acme Analytics ingests 10,000 events per second using columnar edge partitions, reducing dashboard p99 latency by 80% compared to legacy row-store warehouses while cutting monthly cloud compute costs by $1,200.</p>
        <h2>What plans are available?</h2>
        <p>Teams start free up to 50,000 tracked sessions per month and upgrade to Pro at $49 per month with automated Slack alerts, historical SQL exports, and 99.95% uptime SLA guarantees.</p>
        <ul><li>Sub-200ms ingestion</li><li>Zero-cookie privacy</li></ul>
        <a href="https://schema.org">Schema standard</a>
        <a href="https://llmstxt.org">llms.txt spec</a>
      </article>
    </main>
    <footer><time datetime="2026-12-01">Updated Dec 2026</time></footer>
  </body>
</html>`;

    const res = analyzeHtmlDocument({
      html,
      finalUrl: 'https://acme.example/',
      xRobotsTag: '',
    });

    expect(res.schemaTypes).toContain('Organization');
    expect(res.schemaTypes).toContain('FAQPage');
    expect(res.jsonLdParseErrors).toBe(0);
    expect(res.h1Count).toBe(1);
    expect(res.questionHeadingsCount).toBe(2);
    expect(res.conciseAnswerBlocks).toBe(2);
    expect(res.statMentionsCount).toBeGreaterThanOrEqual(3);
    expect(res.looksLikeCsrShell).toBe(false);
    expect(res.hasPricingOrDocsLink).toBe(true);
    expect(res.hasAboutOrContactLink).toBe(true);
  });

  it('detects SPA client-side rendering empty shells', () => {
    const csrHtml = `<!doctype html><html><head><title>App</title><script src="/a.js"></script><script src="/b.js"></script><script src="/c.js"></script></head><body><div id="root"></div></body></html>`;
    const res = analyzeHtmlDocument({
      html: csrHtml,
      finalUrl: 'https://spa.example/',
      xRobotsTag: '',
    });
    expect(res.looksLikeCsrShell).toBe(true);
    expect(res.wordCount).toBe(0);
  });

  it('rejects SPA HTML soft-404 responses for /llms.txt and validates real markdown', () => {
    const soft404 = analyzeLlmsTxt({
      url: 'https://spa.example/llms.txt',
      statusCode: 200,
      contentType: 'text/html; charset=utf-8',
      body: '<!DOCTYPE html><html><head><title>404</title></head><body>Not found</body></html>',
      fullTxtStatusCode: 404,
      fullTxtContentType: 'text/plain',
      fullTxtBody: '',
    });
    expect(soft404.found).toBe(false);
    expect(soft404.isSoft404Html).toBe(true);

    const valid = analyzeLlmsTxt({
      url: 'https://acme.example/llms.txt',
      statusCode: 200,
      contentType: 'text/markdown; charset=utf-8',
      body: '# Acme\n\n> Real-time B2B telemetry.\n\n## Docs\n- [Guide](https://acme.example/docs)\n- [Pricing](https://acme.example/pricing)\n- [API](https://acme.example/api)\n',
      fullTxtStatusCode: 200,
      fullTxtContentType: 'text/plain',
      fullTxtBody: '# Acme Full Docs',
    });
    expect(valid.found).toBe(true);
    expect(valid.validFormat).toBe(true);
    expect(valid.linkCount).toBe(3);
    expect(valid.fullTxtFound).toBe(true);
  });
});
