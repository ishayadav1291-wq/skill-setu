import { GoogleGenAI, ThinkingLevel } from '@google/genai';

export function getGeminiClient(): GoogleGenAI | null {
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

export function isSafeHttpUrl(raw: unknown): raw is string {
  if (typeof raw !== 'string') return false;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function parseGeminiError(err: unknown, fallback: string): { status: number; message: string } {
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
    // Keep rawMessage when not JSON-encoded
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

export interface ResilientGenerateResult {
  text: string;
  model: string;
  grounded: boolean;
  sources: { title: string; uri: string }[];
  note?: string;
}

export async function generateWithResilience(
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

  const fallbackModels = ['gemini-4-hydrogen', 'gemini-3.5-flash-lite'] as const;
  let lastError: unknown = null;

  for (const model of fallbackModels) {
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
