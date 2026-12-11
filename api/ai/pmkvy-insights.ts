import type { ApiRequest, ApiResponse } from '../_lib/http.js';
import { parseJsonBody } from '../_lib/http.js';
import {
  generateWithResilience,
  getGeminiClient,
  parseGeminiError,
} from '../_lib/geminiHelper.js';
import { computeEnrichedAnalytics, getMsdePmkvyDataset } from '../_lib/pmkvyData.js';

interface AiCacheEntry {
  createdAt: number;
  payload: Record<string, unknown>;
}

const aiInsightCache = new Map<string, AiCacheEntry>();
const AI_CACHE_TTL_MS = 5 * 60 * 1000;

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const body = parseJsonBody(req);
  const query = typeof body.query === 'string' ? body.query.trim() : '';
  const useSearch = body.useSearch === true;

  if (!query || query.length > 1200) {
    res.status(400).json({ error: 'Please provide an analytical question under 1200 characters.' });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error:
        'Gemini API key is not configured on this server. Add GEMINI_API_KEY in Vercel Project Settings > Environment Variables and redeploy.',
    });
    return;
  }

  const cacheKey = `${useSearch ? 'search' : 'dataset'}:${query.toLowerCase()}`;
  const cachedEntry = aiInsightCache.get(cacheKey);
  if (cachedEntry && Date.now() - cachedEntry.createdAt < AI_CACHE_TTL_MS) {
    res.status(200).json(cachedEntry.payload);
    return;
  }

  try {
    const dataset = getMsdePmkvyDataset();
    const analytics = computeEnrichedAnalytics();

    const systemInstruction =
      'You are the SkillSetu National Skilling & PMKVY 4.0 Intelligence Analyst. ' +
      'Synthesize official MSDE / Skill India Digital (PMKVY) statistics with the 40-respondent ' +
      'SkillSetu student research survey (Pune / Pimpri-Chinchwad / Maharashtra). ' +
      'Provide concise, structured, data-backed recommendations with concrete numbers, NSQF levels, ' +
      'and actionable next steps for students, colleges, and recruiters. Keep responses focused and under 350 words.';

    const prompt = [
      'Context Snapshot:',
      `PMKVY National Summary: ${JSON.stringify(dataset.national_summary)}`,
      `State-Wise PMKVY Data: ${JSON.stringify(dataset.states)}`,
      `Sector-Wise PMKVY Data: ${JSON.stringify(dataset.sectors)}`,
      `Computed State/Sector Benchmarks: ${JSON.stringify(analytics.computed_benchmarks)}`,
      `Beta Student Survey (n=40): ${JSON.stringify(analytics.survey_insights.critical_findings)}`,
      '',
      `Analyst Question: ${query}`,
    ].join('\n');

    const result = await generateWithResilience(ai, {
      prompt,
      systemInstruction,
      useSearch,
    });

    const payload = {
      model: result.model,
      grounded: result.grounded,
      answer: result.text,
      sources: result.sources,
      ...(result.note ? { note: result.note } : {}),
      generatedAt: new Date().toISOString(),
    };

    if (aiInsightCache.size > 40) {
      aiInsightCache.clear();
    }
    aiInsightCache.set(cacheKey, { createdAt: Date.now(), payload });
    res.status(200).json(payload);
  } catch (err) {
    const { status, message } = parseGeminiError(err, 'Gemini analysis request failed');
    res.status(status).json({ error: message });
  }
}
