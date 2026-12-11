import type { ApiRequest, ApiResponse } from '../_lib/http.js';
import { parseJsonBody } from '../_lib/http.js';
import {
  generateWithResilience,
  getGeminiClient,
  parseGeminiError,
} from '../_lib/geminiHelper.js';

const ALLOWED_LANGUAGES = new Set(['en', 'hi', 'mr']);

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const body = parseJsonBody(req);
  const query = typeof body.query === 'string' ? body.query.trim() : '';
  const rawLang = typeof body.language === 'string' ? body.language.trim().toLowerCase() : 'en';
  const language = ALLOWED_LANGUAGES.has(rawLang) ? rawLang : 'en';
  const profileContext =
    typeof body.profileContext === 'string' ? body.profileContext.slice(0, 2000) : '';

  if (!query || query.length > 1000) {
    res.status(400).json({ error: 'Please enter a valid question under 1000 characters.' });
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

  const langInstruction =
    language === 'hi'
      ? 'Respond clearly in natural Hindi (Devanagari script) with technical terms in English where helpful.'
      : language === 'mr'
      ? 'Respond clearly in natural Marathi (Devanagari script) with technical terms in English where helpful.'
      : 'Respond clearly in practical, concise English.';

  try {
    const result = await generateWithResilience(ai, {
      prompt: `Student Profile Context:\n${profileContext}\n\nStudent Question:\n${query}`,
      systemInstruction:
        'You are Setu, an Indian vocational & tech career advisor grounded in NSQF, PMKVY 4.0, SWAYAM, NPTEL, and NAPS apprenticeships. ' +
        langInstruction +
        ' Be practical, encouraging, and concise (under 180 words).',
      useSearch: false,
    });

    res.status(200).json({
      reply: result.text,
      model: result.model,
    });
  } catch (err) {
    const { status, message } = parseGeminiError(err, 'AI Mentor service failed');
    res.status(status).json({ error: message });
  }
}
