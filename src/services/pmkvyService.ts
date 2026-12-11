import { TrafficAnalyticsService } from './firebase';

export interface PmkvyLiveFetchMeta {
  source_url: string;
  fetched_at: string;
  live_connected: boolean;
  http_status: number | null;
  latency_ms: number | null;
  main_bundle: string | null;
  pmkvy_chunk: string | null;
  api_gateway_detected: string | null;
  pmkvy4_embed_url: string;
  legacy_embed_url: string;
  powerbi_reachable: boolean;
  powerbi_status: number | null;
  error: string | null;
}

export interface PmkvyDashboardLink {
  title: string;
  subtitle: string;
  embed_url: string;
  source_portal: string;
}

export interface PmkvyNationalSummary {
  total_enrolled_cumulative: number;
  total_trained_cumulative: number;
  total_certified_cumulative: number;
  total_placed_stt: number;
  pmkvy4_trained: number;
  pmkvy4_certified: number;
  pmkvy4_ojt_enabled_pct: number;
  active_districts: number;
  active_sectors: number;
  active_skill_hubs: number;
  funds_utilized_cr_pmkvy4: number;
}

export interface PmkvyPhase {
  id: string;
  name: string;
  enrolled: number;
  trained: number;
  certified: number;
  placed_or_ojt: number;
  focus: string;
}

export interface PmkvyComponent {
  id: string;
  code: string;
  name: string;
  enrolled: number;
  trained: number;
  certified: number;
  placed: number;
  avg_hours: number;
  description: string;
}

export interface PmkvyStateEnriched {
  state: string;
  code: string;
  region: string;
  enrolled: number;
  trained: number;
  certified: number;
  placed: number;
  pmkvy4_trained: number;
  skill_hubs: number;
  top_sector: string;
  certification_rate_pct: number;
  placement_efficiency_pct: number;
  performance_tier: string;
}

export interface PmkvySector {
  sector: string;
  ssc: string;
  trained: number;
  certified: number;
  placement_rate_pct: number;
  pmkvy4_growth_pct: number;
  nsqf_levels: string;
  key_job_roles: string[];
  skillsetu_stream: string;
}

export interface SurveyBreakdownItem {
  label: string;
  count: number;
  pct: number;
}

export interface SurveyInsightsPayload {
  total_responses: number;
  consent_rate_pct: number;
  demographics: {
    gender: SurveyBreakdownItem[];
    age_groups: SurveyBreakdownItem[];
    course_level: SurveyBreakdownItem[];
    current_status: SurveyBreakdownItem[];
    trade_field: SurveyBreakdownItem[];
    city: SurveyBreakdownItem[];
    preferred_language: SurveyBreakdownItem[];
  };
  critical_findings: {
    zero_missing_skill_feedback_pct: number;
    no_structured_learning_plan_pct: number;
    dont_know_what_to_learn_pct: number;
    app_adoption_yes_pct: number;
    app_adoption_maybe_pct: number;
    app_adoption_total_interest_pct: number;
    certificate_always_checked_pct: number;
    certificate_sometimes_checked_pct: number;
    study_2_to_5_hrs_pct: number;
    study_5_to_10_hrs_pct: number;
    study_under_2_hrs_pct: number;
    study_over_10_hrs_pct: number;
  };
  job_application_friction: SurveyBreakdownItem[];
  career_advice_sources: SurveyBreakdownItem[];
  platforms_used: SurveyBreakdownItem[];
  adoption_by_obstacle: {
    obstacle: string;
    yes: number;
    maybe: number;
    no: number;
  }[];
}

export interface PmkvyCorrelation {
  metric: string;
  survey_signal: string;
  pmkvy_benchmark: string;
  action: string;
}

export interface PmkvyLivePayload {
  live_fetch: PmkvyLiveFetchMeta;
  dashboards: {
    pmkvy4: PmkvyDashboardLink;
    legacy: PmkvyDashboardLink;
  };
  dataset: {
    national_summary: PmkvyNationalSummary;
    phases: PmkvyPhase[];
    components: PmkvyComponent[];
    states: PmkvyStateEnriched[];
    sectors: PmkvySector[];
  };
  analytics: {
    computed_benchmarks: {
      mean_state_certification_rate_pct: number;
      mean_state_placement_efficiency_pct: number;
      national_certification_ratio_pct: number;
      top_growth_sector: string;
      highest_placement_sector: string;
    };
    states_enriched: PmkvyStateEnriched[];
    survey_insights: SurveyInsightsPayload;
    correlations: PmkvyCorrelation[];
  };
  cached: boolean;
  server_timestamp: string;
}

export interface PythonStackFile {
  name: string;
  path: string;
  sizeBytes: number;
  executable: boolean;
  content: string;
}

export interface PythonRunResult {
  script: string;
  durationMs: number;
  executedAt: string;
  output: unknown;
}

export interface GeminiPmkvyInsightResponse {
  model: string;
  grounded: boolean;
  answer: string;
  sources: { title: string; uri: string }[];
  note?: string;
  generatedAt: string;
}

async function fetchJsonWithRetry<T>(
  input: string,
  init: RequestInit | undefined,
  fallbackError: string
): Promise<T> {
  const maxAttempts = 2;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const headers = new Headers(init?.headers);
    if (!headers.has('Accept')) {
      headers.set('Accept', 'application/json');
    }

    const res = await fetch(input, {
      ...init,
      credentials: 'same-origin',
      headers,
    });

    const contentType = res.headers.get('content-type') || '';
    const text = await res.text();
    const looksLikeHtml =
      contentType.includes('text/html') || text.trimStart().startsWith('<');

    if (looksLikeHtml && attempt < maxAttempts) {
      await new Promise((resolve) => setTimeout(resolve, 1200));
      continue;
    }

    let parsed: unknown = null;
    if (text.trim().length > 0) {
      try {
        parsed = JSON.parse(text);
      } catch {
        if (!res.ok) {
          throw new Error(`${fallbackError} (${res.status})`);
        }
        throw new Error(
          looksLikeHtml
            ? 'The server was restarting and briefly returned an HTML page. Please click Run AI Analysis again.'
            : `${fallbackError}: invalid JSON response from server`
        );
      }
    }

    const record = (parsed && typeof parsed === 'object' ? parsed : {}) as Record<string, unknown>;
    if (!res.ok) {
      const serverErr =
        typeof record.error === 'string' && record.error.trim() ? record.error.trim() : null;
      throw new Error(serverErr || `${fallbackError} (${res.status})`);
    }

    if (!parsed || typeof parsed !== 'object') {
      throw new Error(`${fallbackError}: empty response from server`);
    }

    return parsed as T;
  }

  throw new Error(fallbackError);
}

export async function fetchLivePmkvyDashboard(refresh = false): Promise<PmkvyLivePayload> {
  const url = refresh ? '/api/pmkvy/live?refresh=true' : '/api/pmkvy/live';
  const data = await fetchJsonWithRetry<PmkvyLivePayload>(
    url,
    undefined,
    'Failed to load PMKVY dashboard'
  );
  if (!data.dashboards || !data.dataset || !data.analytics) {
    throw new Error('Incomplete PMKVY dashboard payload received from server.');
  }
  return data;
}

export async function fetchPythonStackFiles(): Promise<{ pythonRuntime: string; files: PythonStackFile[] }> {
  const data = await fetchJsonWithRetry<{ pythonRuntime?: string; files?: PythonStackFile[] }>(
    '/api/pmkvy/python-files',
    undefined,
    'Failed to load Python files'
  );
  return {
    pythonRuntime: typeof data.pythonRuntime === 'string' ? data.pythonRuntime : 'Python 3.11',
    files: Array.isArray(data.files) ? data.files : [],
  };
}

export async function runPythonStackScript(script: string): Promise<PythonRunResult> {
  return fetchJsonWithRetry<PythonRunResult>(
    '/api/pmkvy/run-python',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ script }),
    },
    'Python execution failed'
  );
}

export async function queryPmkvyAiAnalyst(
  query: string,
  useSearch = true
): Promise<GeminiPmkvyInsightResponse> {
  const data = await fetchJsonWithRetry<Partial<GeminiPmkvyInsightResponse>>(
    '/api/ai/pmkvy-insights',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, useSearch }),
    },
    'AI analysis failed'
  );
  if (typeof data.answer !== 'string' || !data.answer.trim()) {
    throw new Error('AI Analyst returned an empty response. Please try again.');
  }
  void TrafficAnalyticsService.trackEvent('aiQueries');
  return {
    model: typeof data.model === 'string' && data.model ? data.model : 'gemini-4-hydrogen',
    grounded: Boolean(data.grounded),
    answer: data.answer,
    sources: Array.isArray(data.sources)
      ? data.sources.filter(
          (src): src is { title: string; uri: string } =>
            Boolean(src && typeof src.uri === 'string' && typeof src.title === 'string')
        )
      : [],
    note: typeof data.note === 'string' && data.note.trim() ? data.note.trim() : undefined,
    generatedAt:
      typeof data.generatedAt === 'string' && data.generatedAt
        ? data.generatedAt
        : new Date().toISOString(),
  };
}
