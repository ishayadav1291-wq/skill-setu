import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Globe,
  Play,
  Send,
  Terminal,
  AlertCircle,
} from 'lucide-react';
import {
  fetchPythonStackFiles,
  queryPmkvyAiAnalyst,
  runPythonStackScript,
  type GeminiPmkvyInsightResponse,
  type PythonRunResult,
  type PythonStackFile,
} from '../../services/pmkvyService';

interface Props {
  mode: 'ai' | 'stack';
}

const PRESET_AI_QUERIES = [
  'Compare Maharashtra PMKVY 4.0 IT & Electrical skilling volume with our 40-student Pune survey findings.',
  'What are the latest PMKVY 4.0 On-the-Job Training (OJT) and Industry 4.0 (AI, EV, Drone) guidelines on Skill India Digital?',
  'Design a 2–5 hr/week micro-credential strategy to solve the 60% zero-feedback gap found in our student survey.',
  'Which top 3 PMKVY sectors offer the highest placement rates for ITI and Polytechnic Diploma graduates?',
];

export const StackAndAiPanel: React.FC<Props> = ({ mode }) => {
  // AI Stack state
  const [aiQuery, setAiQuery] = useState(PRESET_AI_QUERIES[0]);
  const [useSearch, setUseSearch] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<GeminiPmkvyInsightResponse | null>(null);

  // Python & Web Stack state
  const [pyFiles, setPyFiles] = useState<PythonStackFile[]>([]);
  const [pyRuntime, setPyRuntime] = useState('Python 3.11');
  const [selectedFile, setSelectedFile] = useState<string>('pmkvy_scraper.py');
  const [filesLoading, setFilesLoading] = useState(false);
  const [filesError, setFilesError] = useState<string | null>(null);
  const [copiedFile, setCopiedFile] = useState(false);

  const [runLoading, setRunLoading] = useState(false);
  const [runError, setRunError] = useState<string | null>(null);
  const [runResult, setRunResult] = useState<PythonRunResult | null>(null);

  const safePyFiles = Array.isArray(pyFiles) ? pyFiles : [];
  const aiSources = Array.isArray(aiResult?.sources) ? aiResult.sources : [];

  useEffect(() => {
    if (mode !== 'stack' || safePyFiles.length > 0) return;
    let active = true;
    setFilesLoading(true);
    setFilesError(null);
    fetchPythonStackFiles()
      .then((res) => {
        if (!active) return;
        const loadedFiles = Array.isArray(res?.files) ? res.files : [];
        setPyFiles(loadedFiles);
        setPyRuntime(res?.pythonRuntime || 'Python 3.11');
        if (loadedFiles.length > 0) {
          setSelectedFile(loadedFiles[0].name);
        }
      })
      .catch((err) => {
        if (!active) return;
        setFilesError(err instanceof Error ? err.message : 'Unable to load Python files');
      })
      .finally(() => {
        if (active) setFilesLoading(false);
      });
    return () => {
      active = false;
    };
  }, [mode, safePyFiles.length]);

  const handleRunAi = async (customQuery?: string) => {
    const prompt = (customQuery ?? aiQuery).trim();
    if (!prompt || aiLoading) return;
    setAiQuery(prompt);
    setAiLoading(true);
    setAiError(null);
    try {
      const data = await queryPmkvyAiAnalyst(prompt, useSearch);
      setAiResult(data);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'AI analysis failed');
    } finally {
      setAiLoading(false);
    }
  };

  const currentFile = safePyFiles.find((f) => f.name === selectedFile) || safePyFiles[0];

  const handleCopyCode = () => {
    if (!currentFile) return;
    navigator.clipboard?.writeText(currentFile.content);
    setCopiedFile(true);
    setTimeout(() => setCopiedFile(false), 2000);
  };

  const handleDownloadFile = () => {
    if (!currentFile) return;
    const blob = new Blob([currentFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = currentFile.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExecutePython = async (scriptName: string) => {
    if (runLoading) return;
    setRunLoading(true);
    setRunError(null);
    try {
      const res = await runPythonStackScript(scriptName);
      setRunResult(res);
    } catch (err) {
      setRunError(err instanceof Error ? err.message : 'Python script failed');
    } finally {
      setRunLoading(false);
    }
  };

  if (mode === 'ai') {
    return (
      <div className="space-y-6">
        <div className="bg-white dark:bg-[#0D1836] rounded-2xl p-6 border border-slate-200 dark:border-[#1E2D52] space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-[#1E2D52]">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                AI Policy & Skilling Intelligence Workbench
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Grounded in live PMKVY 4.0 national & state metrics, our 40-response survey, and optional live web search
              </p>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={useSearch}
                onChange={(e) => setUseSearch(e.target.checked)}
                className="rounded border-slate-300 text-[#1F4E79] focus:ring-[#1F4E79]"
              />
              <Globe className="w-3.5 h-3.5 text-[#1F4E79] dark:text-sky-400" />
              <span>Live Google Search Grounding</span>
            </label>
          </div>

          {/* Preset Analytical Prompts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {PRESET_AI_QUERIES.map((prompt) => (
              <button
                key={prompt}
                onClick={() => handleRunAi(prompt)}
                disabled={aiLoading}
                className="text-left p-3 rounded-xl border border-slate-200 dark:border-[#1E2D52] hover:border-[#1F4E79] dark:hover:border-sky-400 bg-slate-50/70 dark:bg-[#101C3A] text-xs text-slate-700 dark:text-slate-200 transition-colors cursor-pointer disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Custom Query Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleRunAi();
            }}
            className="flex flex-col sm:flex-row gap-2.5"
          >
            <input
              type="text"
              value={aiQuery}
              onChange={(e) => setAiQuery(e.target.value)}
              placeholder="Ask about PMKVY 4.0 state schemes, sector demand, NAPS stipends, or survey insights..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-[#1E2D52] bg-white dark:bg-[#101935] text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#1F4E79]"
            />
            <button
              type="submit"
              disabled={!aiQuery.trim() || aiLoading}
              className="px-5 py-2.5 rounded-xl bg-[#1F4E79] hover:bg-[#143552] text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{aiLoading ? 'Analyzing...' : 'Run AI Analysis'}</span>
            </button>
          </form>

          {/* Loading Skeleton */}
          {aiLoading && (
            <div className="pt-4 border-t border-slate-100 dark:border-[#1E2D52] space-y-2.5 animate-pulse">
              <div className="h-3.5 bg-slate-200 dark:bg-slate-800 rounded w-1/3" />
              <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-full" />
              <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-5/6" />
              <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-2/3" />
            </div>
          )}

          {/* Error Display */}
          {aiError && !aiLoading && (
            <div className="p-4 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/30 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold">AI Analysis Unavailable</div>
                <p className="mt-0.5">{aiError}</p>
              </div>
            </div>
          )}

          {/* Result Display */}
          {aiResult && !aiLoading && (
            <div className="pt-5 border-t border-slate-200 dark:border-[#1E2D52] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>
                  Model: <strong className="font-mono text-slate-700 dark:text-slate-200">{aiResult.model}</strong>
                  {' · '}
                  {aiResult.grounded ? 'Google Search Grounded' : 'Dataset Context Only'}
                </span>
                <span className="font-mono tabular-nums">
                  {aiResult.generatedAt ? new Date(aiResult.generatedAt).toLocaleTimeString() : ''}
                </span>
              </div>

              {aiResult.note && (
                <div className="px-3.5 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 text-xs text-amber-800 dark:text-amber-300">
                  {aiResult.note}
                </div>
              )}

              <div className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed whitespace-pre-line">
                {aiResult.answer}
              </div>

              {aiSources.length > 0 && (
                <div className="pt-4 border-t border-slate-100 dark:border-[#1E2D52] space-y-2">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Verified Web Sources ({aiSources.length})
                  </div>
                  <div className="flex flex-wrap gap-x-5 gap-y-2">
                    {aiSources.map((src) => (
                      <a
                        key={src.uri}
                        href={src.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-[#1F4E79] dark:text-sky-400 hover:underline"
                      >
                        <ExternalLink className="w-3 h-3 shrink-0" />
                        <span className="truncate max-w-[260px]">{src.title}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Python & Web Stack Inspector Mode
  return (
    <div className="space-y-6">
      {/* Architecture Overview Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-[#0D1836] rounded-2xl p-5 border border-slate-200 dark:border-[#1E2D52] space-y-1.5">
          <div className="text-xs font-semibold text-[#1F4E79] dark:text-sky-400">01. Web Stack</div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">React 19 + Vite + Express API</h4>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            TypeScript frontend paired with server-side Express routes (`/api/pmkvy/live`, `/api/pmkvy/export.csv`, `/api/pmkvy/run-python`) and Firebase Firestore persistence.
          </p>
        </div>

        <div className="bg-white dark:bg-[#0D1836] rounded-2xl p-5 border border-slate-200 dark:border-[#1E2D52] space-y-1.5">
          <div className="text-xs font-semibold text-[#F28C28]">02. Python Data Stack</div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">{pyRuntime}</h4>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            `pmkvy_scraper.py` live-parses `skillindiadigital.gov.in/pmkvy-dashboard`; `analytics_engine.py` computes state KPIs, CSV exports, and 40-response survey correlations.
          </p>
        </div>

        <div className="bg-white dark:bg-[#0D1836] rounded-2xl p-5 border border-slate-200 dark:border-[#1E2D52] space-y-1.5">
          <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">03. AI Stack</div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">Gemini 4 + Search Grounding</h4>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Server-side `@google/genai` SDK (`gemini-4-hydrogen`) + `python/ai_pipeline.py` with Google Search grounding for live policy & skilling insights.
          </p>
        </div>
      </div>

      {/* Interactive Python File Viewer & Live Runner */}
      <div className="bg-white dark:bg-[#0D1836] rounded-2xl border border-slate-200 dark:border-[#1E2D52] overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200/80 dark:border-[#1E2D52] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#101C3A] rounded-lg overflow-x-auto">
            {safePyFiles.map((file) => (
              <button
                key={file.name}
                onClick={() => setSelectedFile(file.name)}
                className={`px-3 py-1.5 rounded-md text-xs font-mono whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  selectedFile === file.name
                    ? 'bg-white dark:bg-[#1E2E54] text-slate-900 dark:text-white shadow-xs font-bold'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {file.name}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {currentFile?.executable && (
              <button
                onClick={() => handleExecutePython(currentFile.name)}
                disabled={runLoading}
                className="px-3.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{runLoading ? 'Executing...' : `Run ${currentFile.name}`}</span>
              </button>
            )}
            <button
              onClick={handleCopyCode}
              disabled={!currentFile}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#1E2D52] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#14234A] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              {copiedFile ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedFile ? 'Copied' : 'Copy'}</span>
            </button>
            <button
              onClick={handleDownloadFile}
              disabled={!currentFile}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#1E2D52] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#14234A] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </button>
          </div>
        </div>

        {filesLoading ? (
          <div className="p-6 text-xs text-slate-500">Loading Python source files...</div>
        ) : filesError ? (
          <div className="p-6 text-xs text-rose-600">{filesError}</div>
        ) : currentFile ? (
          <div>
            <div className="px-6 py-2 bg-slate-50 dark:bg-[#0B1530] border-b border-slate-100 dark:border-[#1E2D52] flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
              <span>{currentFile.path}</span>
              <span className="tabular-nums">{(currentFile.sizeBytes / 1024).toFixed(1)} KB</span>
            </div>
            <pre className="p-5 overflow-x-auto max-h-[420px] text-xs font-mono leading-relaxed text-slate-800 dark:text-slate-200 bg-slate-50/40 dark:bg-[#070D1E]">
              <code>{currentFile.content}</code>
            </pre>
          </div>
        ) : null}
      </div>

      {/* Live Python Execution Output */}
      {(runResult || runError) && (
        <div className="bg-white dark:bg-[#0D1836] rounded-2xl border border-slate-200 dark:border-[#1E2D52] overflow-hidden">
          <div className="px-6 py-3.5 border-b border-slate-200/80 dark:border-[#1E2D52] flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
              <Terminal className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Live Python Output {runResult ? `· ${runResult.script}` : ''}</span>
            </div>
            {runResult && (
              <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                Completed in {runResult.durationMs} ms · {new Date(runResult.executedAt).toLocaleTimeString()}
              </span>
            )}
          </div>
          {runError ? (
            <div className="p-5 text-xs text-rose-600 dark:text-rose-400">{runError}</div>
          ) : (
            <pre className="p-5 overflow-x-auto max-h-[360px] text-xs font-mono leading-relaxed text-emerald-900 dark:text-emerald-300 bg-slate-50 dark:bg-[#070D1E]">
              <code>{JSON.stringify(runResult?.output, null, 2)}</code>
            </pre>
          )}
        </div>
      )}
    </div>
  );
};
