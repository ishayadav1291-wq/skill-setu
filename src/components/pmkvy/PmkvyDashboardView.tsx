import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ExternalLink,
  Maximize2,
  Minimize2,
  RefreshCw,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  fetchLivePmkvyDashboard,
  type PmkvyLivePayload,
} from '../../services/pmkvyService';
import { PmkvyAnalyticsPanel } from './PmkvyAnalyticsPanel';
import { BetaSurveyPanel } from './BetaSurveyPanel';
import { StackAndAiPanel } from './StackAndAiPanel';

type WorkspaceTab = 'portal' | 'analytics' | 'survey' | 'ai';

export const PmkvyDashboardView: React.FC = () => {
  const { setActiveView, setRole } = useApp();

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('portal');
  const [portalMode, setPortalMode] = useState<'pmkvy4' | 'legacy'>('pmkvy4');
  const [expandedPortal, setExpandedPortal] = useState(false);

  const [payload, setPayload] = useState<PmkvyLivePayload | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async (forceRefresh = false) => {
    if (forceRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      const res = await fetchLivePmkvyDashboard(forceRefresh);
      setPayload(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach Skill India Digital PMKVY service');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData(false);
  }, [loadData]);

  const handleExploreStream = () => {
    setRole('student');
    setActiveView('matches');
  };

  const activeDashboard = payload
    ? portalMode === 'pmkvy4'
      ? payload.dashboards.pmkvy4
      : payload.dashboards.legacy
    : null;

  return (
    <div className="space-y-6 pb-12">
      {/* Workspace Header */}
      <div className="bg-white dark:bg-[#0D1836] rounded-2xl p-6 border border-slate-200 dark:border-[#1E2D52] space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              <span>Skill India Digital Hub</span>
              <span aria-hidden="true"> · </span>
              <span>MSDE & NSDC PMKVY</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight text-balance">
              PMKVY National Skilling & Beta Research Dashboard
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-3xl">
              Live-synced official PMKVY 4.0 and Legacy dashboards fetched from skillindiadigital.gov.in, paired with national & state analytics, 40-respondent student survey data, and AI policy insights.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={() => loadData(true)}
              disabled={refreshing || loading}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-[#1E2D52] bg-white dark:bg-[#101C3A] hover:bg-slate-50 dark:hover:bg-[#162750] text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span>{refreshing ? 'Syncing SIDH...' : 'Sync Live Portal'}</span>
            </button>
            <a
              href="https://www.skillindiadigital.gov.in/pmkvy-dashboard"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-xl bg-[#1F4E79] hover:bg-[#143552] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Open Official SIDH</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Workspace Tab Switcher */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#101C3A] rounded-xl overflow-x-auto">
          {[
            { id: 'portal' as const, label: 'Live Official Portal' },
            { id: 'analytics' as const, label: 'National & State Data' },
            { id: 'survey' as const, label: 'Beta Survey (n=40)' },
            { id: 'ai' as const, label: 'AI Analyst' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-white dark:bg-[#1E2E54] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Loading State */}
      {loading && !payload && (
        <div className="bg-white dark:bg-[#0D1836] rounded-2xl p-6 border border-slate-200 dark:border-[#1E2D52] space-y-4 animate-pulse">
          <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded w-1/3" />
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 bg-slate-100 dark:bg-slate-800/70 rounded-xl" />
            ))}
          </div>
          <div className="h-96 bg-slate-100 dark:bg-slate-800/60 rounded-xl" />
        </div>
      )}

      {/* Error State */}
      {error && !payload && !loading && (
        <div className="bg-white dark:bg-[#0D1836] rounded-2xl p-8 border border-rose-200 dark:border-rose-900 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-rose-600 dark:text-rose-400 mx-auto" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Could not load PMKVY Dashboard Pipeline
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">{error}</p>
          <button
            onClick={() => loadData(true)}
            className="px-4 py-2 rounded-xl bg-[#1F4E79] text-white text-xs font-semibold cursor-pointer"
          >
            Retry Fetch
          </button>
        </div>
      )}

      {/* Tab 1: Live Official SIDH Power BI Portal */}
      {payload && activeTab === 'portal' && activeDashboard && (
        <div className="bg-white dark:bg-[#0D1836] rounded-2xl border border-slate-200 dark:border-[#1E2D52] overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200/80 dark:border-[#1E2D52] flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#101C3A] rounded-lg self-start">
              <button
                onClick={() => setPortalMode('pmkvy4')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                  portalMode === 'pmkvy4'
                    ? 'bg-white dark:bg-[#1E2E54] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                PMKVY 4.0 Dashboard
              </button>
              <button
                onClick={() => setPortalMode('legacy')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                  portalMode === 'legacy'
                    ? 'bg-white dark:bg-[#1E2E54] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Legacy PMKVY Dashboards (1.0–3.0)
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono tabular-nums">
                {payload.live_fetch.live_connected
                  ? `SIDH Live HTTP ${payload.live_fetch.http_status} · ${payload.live_fetch.latency_ms}ms`
                  : 'Cached Official Embed'}
              </span>
              {payload.live_fetch.pmkvy_chunk && (
                <span className="hidden sm:inline font-mono">
                  · {payload.live_fetch.pmkvy_chunk}
                </span>
              )}
              <button
                onClick={() => setExpandedPortal((prev) => !prev)}
                className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-200 font-semibold hover:text-[#1F4E79] dark:hover:text-sky-400 cursor-pointer whitespace-nowrap"
              >
                {expandedPortal ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                <span>{expandedPortal ? 'Compact' : 'Expand'}</span>
              </button>
            </div>
          </div>

          <div className="px-6 py-3 bg-slate-50/70 dark:bg-[#0B1530] border-b border-slate-100 dark:border-[#1E2D52] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div>
              <span className="font-semibold text-slate-900 dark:text-white">{activeDashboard.title}</span>
              <span className="text-slate-500 dark:text-slate-400"> · {activeDashboard.subtitle}</span>
            </div>
            <a
              href={activeDashboard.embed_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#1F4E79] dark:text-sky-400 font-semibold hover:underline whitespace-nowrap shrink-0"
            >
              <span>Open Full Power BI View</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {/* Official Embedded Live MSDE/NSDC Power BI Frame */}
          <div className="w-full bg-slate-50 dark:bg-[#070D1E]">
            <iframe
              key={activeDashboard.embed_url}
              title={activeDashboard.title}
              src={activeDashboard.embed_url}
              className={`w-full border-0 transition-all ${expandedPortal ? 'h-[85vh]' : 'h-[660px]'}`}
              allowFullScreen
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      )}

      {/* Tab 2: National & State Analytics */}
      {payload && activeTab === 'analytics' && (
        <PmkvyAnalyticsPanel data={payload} onExploreStream={handleExploreStream} />
      )}

      {/* Tab 3: Beta User Research (40-Response Survey) */}
      {payload && activeTab === 'survey' && (
        <BetaSurveyPanel
          survey={payload.analytics.survey_insights}
          correlations={payload.analytics.correlations}
        />
      )}

      {/* Tab 4: AI Analyst */}
      {activeTab === 'ai' && <StackAndAiPanel mode="ai" />}
    </div>
  );
};
