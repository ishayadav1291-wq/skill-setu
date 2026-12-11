import React, { useState } from 'react';
import type { PmkvyCorrelation, SurveyInsightsPayload } from '../../services/pmkvyService';

interface Props {
  survey: SurveyInsightsPayload;
  correlations: PmkvyCorrelation[];
}

export const BetaSurveyPanel: React.FC<Props> = ({ survey, correlations }) => {
  const [demoView, setDemoView] = useState<'trade_field' | 'course_level' | 'city' | 'preferred_language'>('trade_field');

  const f = survey.critical_findings;
  const activeDemoItems = survey.demographics[demoView];

  return (
    <div className="space-y-6">
      {/* Executive Summary Banner */}
      <div className="bg-white dark:bg-[#0D1836] rounded-2xl p-6 border border-slate-200 dark:border-[#1E2D52] space-y-4">
        <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-2 pb-4 border-b border-slate-100 dark:border-[#1E2D52]">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              SkillSetu Beta User Research Synthesis (n = {survey.total_responses} Respondents)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Primary student cohort: Pune (47.5%) · Pimpri-Chinchwad (25.0%) · 70% Female / 30% Male · 87.5% Currently Studying · 100% Consent Verified
            </p>
          </div>
          <div className="text-xs font-mono tabular-nums text-emerald-700 dark:text-emerald-400 font-semibold whitespace-nowrap">
            95.0% App Adoption Interest (65% Yes · 30% Maybe)
          </div>
        </div>

        {/* 4 Key Research Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-1">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Zero Missing-Skill Feedback</div>
            <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-rose-700 dark:text-rose-400">
              {f.zero_missing_skill_feedback_pct.toFixed(1)}%
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              24 of 40 students were never told their skill gaps
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">No Structured Study Plan</div>
            <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-amber-700 dark:text-amber-400">
              {f.no_structured_learning_plan_pct.toFixed(1)}%
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              42.5% cite "Don't know what to learn" as #1 hurdle
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Certificate Verification Demand</div>
            <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-[#1F4E79] dark:text-sky-400">
              {f.certificate_always_checked_pct.toFixed(1)}%
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Always checked (+32.5% sometimes = 77.5% total)
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Target Study Budget (2–5 hrs/wk)</div>
            <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
              {f.study_2_to_5_hrs_pct.toFixed(1)}%
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              77.5% commit 2+ hrs/wk to structured roadmaps
            </div>
          </div>
        </div>
      </div>

      {/* 2-Column Analytical Breakdown: Friction vs Adoption by Obstacle */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Job Application Friction */}
        <div className="bg-white dark:bg-[#0D1836] rounded-2xl p-6 border border-slate-200 dark:border-[#1E2D52] space-y-4">
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Problems Faced While Applying for Jobs (n = 40)
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Multi-select student friction points across existing hiring portals
            </p>
          </div>

          <div className="space-y-3">
            {survey.job_application_friction.map((item) => (
              <div key={item.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-700 dark:text-slate-200 font-medium">{item.label}</span>
                  <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {item.count} ({item.pct}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#1F4E79] dark:bg-sky-500 rounded-full"
                    style={{ width: `${Math.min(100, item.pct * 1.8)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* App Adoption by Primary Obstacle + Career Advice */}
        <div className="bg-white dark:bg-[#0D1836] rounded-2xl p-6 border border-slate-200 dark:border-[#1E2D52] space-y-6">
          <div className="space-y-3">
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                App Adoption by Primary Obstacle
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                14 of 17 students lacking direction ("Don't know what to learn") immediately choose Yes
              </p>
            </div>

            <div className="space-y-3 pt-1">
              {survey.adoption_by_obstacle.map((row) => {
                const total = row.yes + row.maybe + row.no;
                const yesW = (row.yes / 17) * 100;
                const maybeW = (row.maybe / 17) * 100;
                const noW = (row.no / 17) * 100;
                return (
                  <div key={row.obstacle} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700 dark:text-slate-200">{row.obstacle}</span>
                      <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        Yes {row.yes} · Maybe {row.maybe} · No {row.no} (Total {total})
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex">
                      <div className="bg-emerald-600 dark:bg-emerald-500 h-full" style={{ width: `${yesW}%` }} />
                      <div className="bg-amber-500 h-full" style={{ width: `${maybeW}%` }} />
                      <div className="bg-rose-500 h-full" style={{ width: `${noW}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="flex items-center gap-4 text-[11px] text-slate-500 dark:text-slate-400 pt-1">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600 inline-block" /> Yes
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-amber-500 inline-block" /> Maybe
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-rose-500 inline-block" /> No
              </span>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-[#1E2D52] space-y-3">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Platforms Used vs Government Portal Gap
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
              {survey.platforms_used.slice(0, 10).map((p) => (
                <div key={p.label} className="pb-2 border-b border-slate-100 dark:border-[#1E2D52]">
                  <div className="text-slate-500 dark:text-slate-400 truncate">{p.label}</div>
                  <div className="font-mono font-bold tabular-nums text-slate-900 dark:text-white mt-0.5">
                    {p.pct}% <span className="text-[10px] font-normal text-slate-400">({p.count})</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Demographics Explorer + PMKVY Strategic Correlations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Demographics Switcher */}
        <div className="lg:col-span-5 bg-white dark:bg-[#0D1836] rounded-2xl p-6 border border-slate-200 dark:border-[#1E2D52] space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">Respondent Profile</h4>
          </div>
          <div className="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-[#101C3A] rounded-lg">
            {[
              { id: 'trade_field' as const, label: 'Trade / Field' },
              { id: 'course_level' as const, label: 'Course' },
              { id: 'city' as const, label: 'City' },
              { id: 'preferred_language' as const, label: 'Language' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setDemoView(tab.id)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                  demoView === tab.id
                    ? 'bg-white dark:bg-[#1E2E54] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="space-y-3 pt-1">
            {activeDemoItems.map((item) => (
              <div key={item.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-700 dark:text-slate-200 font-medium">{item.label}</span>
                  <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {item.count} · {item.pct}%
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#F28C28] rounded-full"
                    style={{ width: `${Math.max(4, item.pct)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* PMKVY <-> Survey Strategic Implementation Matrix */}
        <div className="lg:col-span-7 bg-white dark:bg-[#0D1836] rounded-2xl p-6 border border-slate-200 dark:border-[#1E2D52] space-y-4">
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Python-Computed Survey to PMKVY 4.0 Correlation Matrix
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Bridging student friction points discovered in beta research with national PMKVY infrastructure
            </p>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-[#1E2D52]">
            {correlations.map((row) => (
              <div key={row.metric} className="py-3.5 first:pt-1 last:pb-0 space-y-1.5 text-xs">
                <div className="font-bold text-slate-900 dark:text-white">{row.metric}</div>
                <div className="text-slate-600 dark:text-slate-300">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">Survey Signal:</span> {row.survey_signal}
                </div>
                <div className="text-slate-600 dark:text-slate-300">
                  <span className="font-semibold text-[#1F4E79] dark:text-sky-400">PMKVY Benchmark:</span> {row.pmkvy_benchmark}
                </div>
                <div className="text-emerald-700 dark:text-emerald-400 font-medium">
                  Action: {row.action}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
