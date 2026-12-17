import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-mono',
  display: 'swap',
});

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://citescope.app').replace(/\/$/, '');

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'CiteScope — AI Search Visibility & GEO Intelligence Platform',
  description:
    'Audit, benchmark, and auto-fix any website for ChatGPT, Perplexity, Claude, and Gemini AI citations. Live 12-bot crawler matrix, llms.txt synthesis, Competitor Battle Mode, and white-label agency PDFs.',
  authors: [{ name: 'CiteScope Team', url: siteUrl }],
  alternates: {
    canonical: `${siteUrl}/`,
  },
  openGraph: {
    type: 'website',
    url: `${siteUrl}/`,
    siteName: 'CiteScope',
    title: 'CiteScope — AI Search Visibility & GEO Intelligence Platform',
    description:
      'Live GEO crawler for 12 AI bots, /llms.txt & JSON-LD Fix Studio, Competitor Battles, and White-Label Agency PDF reports.',
    images: [
      {
        url: `${siteUrl}/og-image`,
        width: 1200,
        height: 630,
        alt: 'CiteScope AI Search Visibility & GEO Platform',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CiteScope — Make AI Search Cite You',
    description:
      'Audit any live URL across 6 GEO pillars, benchmark competitors, and generate deploy-ready llms.txt, robots.txt, and JSON-LD fixes.',
    images: [`${siteUrl}/og-image`],
  },
};

const softwareJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${siteUrl}/#organization`,
      name: 'CiteScope',
      url: siteUrl,
      sameAs: ['https://github.com/dohoangminh-vn/citescope'],
    },
    {
      '@type': 'SoftwareApplication',
      '@id': `${siteUrl}/#app`,
      name: 'CiteScope GEO Intelligence Platform',
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      url: siteUrl,
      description:
        'Live Generative Engine Optimization (GEO) auditor, 12-bot AI crawler matrix, competitor comparison tool, and deploy-ready llms.txt & JSON-LD fix generator.',
      offers: [
        { '@type': 'Offer', name: 'Starter', price: '0', priceCurrency: 'USD' },
        { '@type': 'Offer', name: 'Growth SaaS', price: '49', priceCurrency: 'USD' },
        { '@type': 'Offer', name: 'Agency White-Label', price: '199', priceCurrency: 'USD' },
      ],
      publisher: { '@id': `${siteUrl}/#organization` },
      dateModified: '2026-12-17',
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen antialiased selection:bg-blue-600/15 selection:text-blue-700 dark:selection:bg-blue-500/30 dark:selection:text-blue-200">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareJsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
