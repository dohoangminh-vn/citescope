import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuditReportById } from '@/lib/db';

const AiEnhanceRequestSchema = z.object({
  auditId: z.string().trim().min(4).max(64),
  apiKey: z.string().trim().max(256).optional(),
});

export interface AiCitationSimulation {
  mode: 'gemini-live';
  model: string;
  executiveSummary: string;
  answerFirstRewrite: string;
  targetBuyerPrompts: Array<{
    prompt: string;
    intent: 'discovery' | 'comparison' | 'technical' | 'pricing';
    citabilityVerdict: 'Strong' | 'Partial' | 'Weak';
    reason: string;
  }>;
  recommendedFaqs: Array<{
    question: string;
    answer: string;
  }>;
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = AiEnhanceRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Valid auditId is required.' }, { status: 400 });
    }

    const report = await getAuditReportById(parsed.data.auditId);
    if (!report) {
      return NextResponse.json({ error: 'Audit report not found.' }, { status: 404 });
    }

    const apiKey = parsed.data.apiKey || process.env.GEMINI_API_KEY || '';
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            'No Gemini API key configured. Provide a session key in the Gemini Lab drawer or set GEMINI_API_KEY in .env.local.',
          code: 'NO_API_KEY',
        },
        { status: 400 }
      );
    }

    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent`;

    const promptPayload = {
      hostname: report.hostname,
      url: report.finalUrl,
      overallScore: report.overallScore,
      title: report.html.title,
      metaDescription: report.html.metaDescription,
      headings: report.html.headings.slice(0, 12).map((h) => `H${h.level}: ${h.text}`),
      excerpts: report.html.extractableExcerpts.slice(0, 4),
      schemaTypes: report.html.schemaTypes,
      failingChecks: report.checks
        .filter((c) => c.status !== 'pass')
        .slice(0, 6)
        .map((c) => `${c.title} (${c.score}/${c.maxScore}): ${c.evidence}`),
    };

    const systemInstruction = `You are a Principal Generative Engine Optimization (GEO) & AI Search Visibility strategist.
Analyze ONLY the provided real crawled page metadata, headings, excerpts, and failing technical signals. Do NOT fabricate statistics, pricing, or product claims that are not grounded in the provided data.
Return STRICT JSON matching this exact schema:
{
  "executiveSummary": "2-sentence sharp diagnosis of how AI search engines currently perceive this page and the #1 bottleneck.",
  "answerFirstRewrite": "A crisp 45-65 word Answer-First positioning paragraph grounded strictly in the crawled page facts, ready to paste directly under H1 for maximum RAG citability.",
  "targetBuyerPrompts": [
    {
      "prompt": "Realistic high-intent query a buyer would ask ChatGPT, Perplexity, or Gemini",
      "intent": "discovery" | "comparison" | "technical" | "pricing",
      "citabilityVerdict": "Strong" | "Partial" | "Weak",
      "reason": "1 concise sentence explaining why the current crawled page would or would not be cited."
    }
  ],
  "recommendedFaqs": [
    {
      "question": "High-value buyer question grounded in this product",
      "answer": "Concise 35-55 word factual answer grounded in the crawled content (or clearly noting what fact to fill in)."
    }
  ]
}
Provide exactly 4 items in targetBuyerPrompts and 3 items in recommendedFaqs.`;

    const geminiRes = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: [
          {
            role: 'user',
            parts: [{ text: `CRAWLED_PAGE_DATA:\n${JSON.stringify(promptPayload, null, 2)}` }],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!geminiRes.ok) {
      const errText = await geminiRes.text().catch(() => '');
      return NextResponse.json(
        {
          error: `Gemini API returned HTTP ${geminiRes.status}. Verify your API key and model quota.`,
          details: errText.slice(0, 240),
        },
        { status: 502 }
      );
    }

    const data = (await geminiRes.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    if (!rawText) {
      return NextResponse.json({ error: 'Gemini returned an empty response.' }, { status: 502 });
    }

    const parsedJson = JSON.parse(rawText) as Omit<AiCitationSimulation, 'mode' | 'model'>;
    const result: AiCitationSimulation = {
      mode: 'gemini-live',
      model,
      executiveSummary: parsedJson.executiveSummary,
      answerFirstRewrite: parsedJson.answerFirstRewrite,
      targetBuyerPrompts: Array.isArray(parsedJson.targetBuyerPrompts)
        ? parsedJson.targetBuyerPrompts.slice(0, 5)
        : [],
      recommendedFaqs: Array.isArray(parsedJson.recommendedFaqs)
        ? parsedJson.recommendedFaqs.slice(0, 4)
        : [],
    };

    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to run Gemini simulation.' },
      { status: 500 }
    );
  }
}
