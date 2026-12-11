import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const execFileAsync = promisify(execFile);
const ROOT_DIR = process.cwd();
const PYTHON_DIR = path.resolve(ROOT_DIR, 'python');
const DIST_DIR = path.resolve(ROOT_DIR, 'dist');
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Explicit allowlist of inspectable Python stack files
const ALLOWED_PYTHON_FILES = [
  'pmkvy_scraper.py',
  'analytics_engine.py',
  'ai_pipeline.py',
  'requirements.txt',
] as const;

const EXECUTABLE_PYTHON_SCRIPTS = new Set<string>([
  'pmkvy_scraper.py',
  'analytics_engine.py',
]);

// Server-side Gemini client (API key remains strictly server-side)
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function resolveSafePythonFile(fileName: string): string | null {
  if (!ALLOWED_PYTHON_FILES.includes(fileName as (typeof ALLOWED_PYTHON_FILES)[number])) {
    return null;
  }
  const resolved = path.resolve(PYTHON_DIR, fileName);
  if (!resolved.startsWith(PYTHON_DIR + path.sep)) {
    return null;
  }
  return resolved;
}

function isSafeHttpUrl(raw: unknown): raw is string {
  if (typeof raw !== 'string') return false;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function parseGeminiError(err: unknown, fallback: string): { status: number; message: string } {
  const rawMessage = err instanceof Error ? err.message : fallback;
  let extracted = rawMessage;
  let code: number | null = null;

  try {
    const parsed = JSON.parse(rawMessage) as {
      error?: { code?: number; message?: string; status?: string };
    };
    if (parsed?.error) {
      code = typeof parsed.error.code === 'number' ? parsed.error.code : null;
      if (typeof parsed.error.message === 'string' && parsed.error.message.trim()) {
        extracted = parsed.error.message.trim();
      }
    }
  } catch {
    // Keep rawMessage when it is not JSON-encoded
  }

  if (code === 429 || rawMessage.includes('RESOURCE_EXHAUSTED') || rawMessage.includes('quota')) {
    return {
      status: 429,
      message: 'Gemini API rate limit or quota was reached. Please wait a moment and try again.',
    };
  }

  return {
    status: code && code >= 400 && code < 600 ? code : 502,
    message: extracted || fallback,
  };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isTransientOrQuotaError(err: unknown): boolean {
  const { status } = parseGeminiError(err, '');
  return status === 429 || status === 503 || status === 500;
}

interface ResilientGenerateResult {
  text: string;
  model: string;
  grounded: boolean;
  sources: { title: string; uri: string }[];
  note?: string;
}

async function generateWithResilience(
  ai: GoogleGenAI,
  opts: {
    prompt: string;
    systemInstruction: string;
    useSearch?: boolean;
  }
): Promise<ResilientGenerateResult> {
  const extractSources = (
    response: Awaited<ReturnType<GoogleGenAI['models']['generateContent']>>
  ): { title: string; uri: string }[] => {
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
    const sources: { title: string; uri: string }[] = [];
    const seenUris = new Set<string>();
    for (const chunk of chunks) {
      const uri = chunk?.web?.uri;
      if (isSafeHttpUrl(uri) && !seenUris.has(uri)) {
        seenUris.add(uri);
        sources.push({
          title: typeof chunk?.web?.title === 'string' && chunk.web.title ? chunk.web.title : uri,
          uri,
        });
      }
    }
    return sources;
  };

  let searchFallbackNote: string | undefined;

  // Attempt 1: Primary model with Google Search grounding if requested
  if (opts.useSearch) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: opts.prompt,
        config: {
          systemInstruction: opts.systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          tools: [{ googleSearch: {} }],
        },
      });
      return {
        text: (response.text ?? '').trim(),
        model: 'gemini-4-hydrogen',
        grounded: true,
        sources: extractSources(response),
      };
    } catch (err) {
      if (!isTransientOrQuotaError(err)) throw err;
      searchFallbackNote =
        'Live Google Search grounding quota is currently limited; answered using the live-fetched PMKVY 4.0 and beta survey dataset.';
    }
  }

  // Attempt 2: Primary model without Search tool (retry once on brief 503 demand spike)
  const fallbackModels = ['gemini-4-hydrogen', 'gemini-3.5-flash-lite'] as const;
  let lastError: unknown = null;

  for (let i = 0; i < fallbackModels.length; i++) {
    const model = fallbackModels[i];
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: opts.prompt,
          config: {
            systemInstruction: opts.systemInstruction,
            ...(model === 'gemini-4-hydrogen'
              ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
              : {}),
          },
        });
        const text = (response.text ?? '').trim();
        if (text) {
          return {
            text,
            model,
            grounded: false,
            sources: [],
            note: searchFallbackNote,
          };
        }
      } catch (err) {
        lastError = err;
        if (!isTransientOrQuotaError(err)) throw err;
        if (attempt === 0) {
          await sleep(650);
        }
      }
    }
  }

  throw lastError ?? new Error('Gemini analysis request failed');
}

interface AiCacheEntry {
  createdAt: number;
  payload: Record<string, unknown>;
}
const aiInsightCache = new Map<string, AiCacheEntry>();
const AI_CACHE_TTL_MS = 5 * 60 * 1000;

async function runPythonJson(scriptName: string, args: string[] = []): Promise<unknown> {
  if (!EXECUTABLE_PYTHON_SCRIPTS.has(scriptName)) {
    throw new Error('Disallowed Python script');
  }
  const scriptPath = resolveSafePythonFile(scriptName);
  if (!scriptPath) {
    throw new Error('Invalid Python script path');
  }
  const { stdout } = await execFileAsync('python3', [scriptPath, ...args], {
    cwd: ROOT_DIR,
    timeout: 18000,
    maxBuffer: 4 * 1024 * 1024,
  });
  return JSON.parse(stdout);
}

// 5-minute TTL cache for live SIDH PMKVY fetch to avoid hammering gov.in on rapid reloads
interface PmkvyCacheEntry {
  fetchedAt: number;
  payload: Record<string, unknown>;
}
let pmkvyCache: PmkvyCacheEntry | null = null;
const CACHE_TTL_MS = 5 * 60 * 1000;

async function getCombinedPmkvyData(forceRefresh: boolean): Promise<Record<string, unknown>> {
  const now = Date.now();
  if (!forceRefresh && pmkvyCache && now - pmkvyCache.fetchedAt < CACHE_TTL_MS) {
    return {
      ...pmkvyCache.payload,
      cached: true,
    };
  }

  const [scraperResult, analyticsResult] = await Promise.all([
    runPythonJson('pmkvy_scraper.py') as Promise<Record<string, unknown>>,
    runPythonJson('analytics_engine.py') as Promise<Record<string, unknown>>,
  ]);

  const combined: Record<string, unknown> = {
    ...scraperResult,
    analytics: analyticsResult,
    cached: false,
    server_timestamp: new Date().toISOString(),
  };

  pmkvyCache = { fetchedAt: now, payload: combined };
  return combined;
}

async function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '512kb' }));

  // 1. Live PMKVY Dashboard Fetch + Python Analytics API
  app.get('/api/pmkvy/live', async (req: Request, res: Response) => {
    try {
      const forceRefresh = req.query.refresh === 'true';
      const data = await getCombinedPmkvyData(forceRefresh);
      res.json(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch PMKVY dashboard data';
      res.status(500).json({ error: message });
    }
  });

  // 2. Export Enriched PMKVY State Analytics CSV via Python Engine
  app.get('/api/pmkvy/export.csv', async (_req: Request, res: Response) => {
    try {
      const scriptPath = resolveSafePythonFile('analytics_engine.py');
      if (!scriptPath) {
        res.status(500).json({ error: 'Analytics script unavailable' });
        return;
      }
      const { stdout } = await execFileAsync('python3', [scriptPath, '--csv'], {
        cwd: ROOT_DIR,
        timeout: 12000,
        maxBuffer: 2 * 1024 * 1024,
      });
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="PMKVY_SkillSetu_State_Analytics.csv"');
      res.send(stdout);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate CSV export';
      res.status(500).json({ error: message });
    }
  });

  // 3. Read-only Python Stack Source Inspector (Strictly Allowlisted)
  app.get('/api/pmkvy/python-files', async (_req: Request, res: Response) => {
    try {
      const files = await Promise.all(
        ALLOWED_PYTHON_FILES.map(async (name) => {
          const fullPath = resolveSafePythonFile(name);
          if (!fullPath) return null;
          const [content, stat] = await Promise.all([
            fs.readFile(fullPath, 'utf-8'),
            fs.stat(fullPath),
          ]);
          return {
            name,
            path: `python/${name}`,
            sizeBytes: stat.size,
            executable: EXECUTABLE_PYTHON_SCRIPTS.has(name),
            content,
          };
        })
      );
      res.json({
        pythonRuntime: 'Python 3.11 (stdlib-ready)',
        files: files.filter(Boolean),
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load Python stack files';
      res.status(500).json({ error: message });
    }
  });

  // 4. Execute Allowlisted Python Pipeline Script Live
  app.post('/api/pmkvy/run-python', async (req: Request, res: Response) => {
    const scriptName = typeof req.body?.script === 'string' ? req.body.script.trim() : '';
    if (!EXECUTABLE_PYTHON_SCRIPTS.has(scriptName)) {
      res.status(400).json({
        error: 'Invalid script requested. Allowed scripts: pmkvy_scraper.py, analytics_engine.py',
      });
      return;
    }

    const startedAt = Date.now();
    try {
      const output = await runPythonJson(scriptName);
      res.json({
        script: `python/${scriptName}`,
        durationMs: Date.now() - startedAt,
        executedAt: new Date().toISOString(),
        output,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Python execution failed';
      res.status(500).json({ error: message });
    }
  });

  // 5. Server-side Gemini AI Stack: PMKVY + Survey Grounded Analyst
  app.post('/api/ai/pmkvy-insights', async (req: Request, res: Response) => {
    const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    const useSearch = req.body?.useSearch !== false;

    if (!query || query.length > 1200) {
      res.status(400).json({ error: 'Please provide an analytical question under 1200 characters.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Please check Settings > Secrets to attach your API key.',
      });
      return;
    }

    const cacheKey = `${useSearch ? 'search' : 'dataset'}:${query.toLowerCase()}`;
    const cachedEntry = aiInsightCache.get(cacheKey);
    if (cachedEntry && Date.now() - cachedEntry.createdAt < AI_CACHE_TTL_MS) {
      res.json(cachedEntry.payload);
      return;
    }

    try {
      const combined = await getCombinedPmkvyData(false);
      const dataset = combined.dataset as Record<string, unknown> | undefined;
      const analytics = combined.analytics as Record<string, unknown> | undefined;
      const summary = dataset?.national_summary ?? {};
      const states = Array.isArray(dataset?.states) ? dataset.states : [];
      const sectors = Array.isArray(dataset?.sectors) ? dataset.sectors : [];
      const surveyFindings = (analytics?.survey_insights as Record<string, unknown> | undefined)?.critical_findings ?? {};
      const benchmarks = analytics?.computed_benchmarks ?? {};

      const systemInstruction =
        'You are the SkillSetu National Skilling & PMKVY 4.0 Intelligence Analyst. ' +
        'Synthesize official MSDE / Skill India Digital (PMKVY) statistics with the 40-respondent ' +
        'SkillSetu student research survey (Pune / Pimpri-Chinchwad / Maharashtra). ' +
        'Provide concise, structured, data-backed recommendations with concrete numbers, NSQF levels, ' +
        'and actionable next steps for students, colleges, and recruiters. Keep responses focused and under 350 words.';

      const prompt = [
        'Context Snapshot:',
        `PMKVY National Summary: ${JSON.stringify(summary)}`,
        `State-Wise PMKVY Data: ${JSON.stringify(states)}`,
        `Sector-Wise PMKVY Data: ${JSON.stringify(sectors)}`,
        `Computed State/Sector Benchmarks: ${JSON.stringify(benchmarks)}`,
        `Beta Student Survey (n=40): ${JSON.stringify(surveyFindings)}`,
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
      res.json(payload);
    } catch (err) {
      const { status, message } = parseGeminiError(err, 'Gemini analysis request failed');
      res.status(status).json({ error: message });
    }
  });

  // 6. Server-side Gemini AI Career Mentor Route
  app.post('/api/ai/mentor', async (req: Request, res: Response) => {
    const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    const language = typeof req.body?.language === 'string' ? req.body.language : 'en';
    const profileContext = typeof req.body?.profileContext === 'string' ? req.body.profileContext.slice(0, 2000) : '';

    if (!query || query.length > 1000) {
      res.status(400).json({ error: 'Please enter a valid question under 1000 characters.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Check Settings > Secrets to enable AI Mentor.',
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

      res.json({
        reply: result.text,
        model: result.model,
      });
    } catch (err) {
      const { status, message } = parseGeminiError(err, 'AI Mentor service failed');
      res.status(status).json({ error: message });
    }
  });

  // Ensure unmatched /api/* routes always return JSON 404 rather than SPA index.html
  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found' });
  });

  // Static / Vite middleware mounting
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(DIST_DIR));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SkillSetu Full-Stack Server listening on http://0.0.0.0:${PORT}`);
    // Pre-warm live SIDH + Python analytics cache in the background for faster first query
    void getCombinedPmkvyData(false).catch(() => {});
  });
}

createApp().catch((err) => {
  console.error('Failed to start SkillSetu server:', err);
  process.exit(1);
});
