import React, { useMemo, useState } from 'react';
import { ArrowUpDown, Download, Search, ExternalLink } from 'lucide-react';
import type { PmkvyLivePayload } from '../../services/pmkvyService';

interface Props {
  data: PmkvyLivePayload;
  onExploreStream: (stream: string) => void;
}

type SortKey = 'trained' | 'certified' | 'placed' | 'pmkvy4_trained' | 'certification_rate_pct' | 'placement_efficiency_pct';

function formatIndianNumber(n: number): string {
  if (n >= 10_000_000) return `${(n / 10_000_000).toFixed(2)} Cr`;
  if (n >= 100_000) return `${(n / 100_000).toFixed(2)} L`;
  return n.toLocaleString('en-IN');
}

export const PmkvyAnalyticsPanel: React.FC<Props> = ({ data, onExploreStream }) => {
  const [selectedPhaseId, setSelectedPhaseId] = useState<string>('all');
  const [selectedRegion, setSelectedRegion] = useState<string>('All');
  const [stateSearch, setStateSearch] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortKey>('trained');
  const [sortDesc, setSortDesc] = useState<boolean>(true);

  const summary = data.dataset.national_summary;
  const benchmarks = data.analytics.computed_benchmarks;

  const activePhase = useMemo(() => {
    if (selectedPhaseId === 'all') return null;
    return data.dataset.phases.find((p) => p.id === selectedPhaseId) || null;
  }, [data.dataset.phases, selectedPhaseId]);

  const kpiCards = useMemo(() => {
    if (activePhase) {
      const certRatio = ((activePhase.certified / Math.max(1, activePhase.trained)) * 100).toFixed(1);
      return [
        {
          label: 'Candidates Enrolled',
          value: formatIndianNumber(activePhase.enrolled),
          sub: activePhase.name,
        },
        {
          label: 'Trained & Oriented',
          value: formatIndianNumber(activePhase.trained),
          sub: 'Includes OJT & practical modules',
        },
        {
          label: 'Assessed & Certified',
          value: formatIndianNumber(activePhase.certified),
          sub: `${certRatio}% certification ratio`,
        },
        {
          label: 'Placed / OJT Linked',
          value: formatIndianNumber(activePhase.placed_or_ojt),
          sub: activePhase.id === 'pmkvy_4' ? 'OJT + Rozgar Mela tracked' : 'Reported STT placements',
        },
      ];
    }

    return [
      {
        label: 'Total Trained (All Phases)',
        value: formatIndianNumber(summary.total_trained_cumulative),
        sub: `${formatIndianNumber(summary.total_enrolled_cumulative)} enrolled since 2015`,
      },
      {
        label: 'Total Certified',
        value: formatIndianNumber(summary.total_certified_cumulative),
        sub: `${benchmarks.national_certification_ratio_pct}% national certification rate`,
      },
      {
        label: 'PMKVY 4.0 Trained',
        value: formatIndianNumber(summary.pmkvy4_trained),
        sub: `${summary.active_districts} districts · ${summary.active_sectors} sectors`,
      },
      {
        label: 'Active Skill Hubs',
        value: summary.active_skill_hubs.toLocaleString('en-IN'),
        sub: `₹${summary.funds_utilized_cr_pmkvy4.toLocaleString('en-IN')} Cr PMKVY 4.0 outlay`,
      },
    ];
  }, [activePhase, summary, benchmarks]);

  const regions = useMemo(() => {
    const set = new Set<string>(['All']);
    data.analytics.states_enriched.forEach((s) => set.add(s.region));
    return Array.from(set);
  }, [data.analytics.states_enriched]);

  const filteredStates = useMemo(() => {
    const q = stateSearch.trim().toLowerCase();
    return data.analytics.states_enriched
      .filter((st) => {
        const matchesRegion = selectedRegion === 'All' || st.region === selectedRegion;
        const matchesQuery =
          !q ||
          st.state.toLowerCase().includes(q) ||
          st.top_sector.toLowerCase().includes(q) ||
          st.code.toLowerCase().includes(q);
        return matchesRegion && matchesQuery;
      })
      .sort((a, b) => {
        const diff = a[sortBy] - b[sortBy];
        return sortDesc ? -diff : diff;
      });
  }, [data.analytics.states_enriched, selectedRegion, stateSearch, sortBy, sortDesc]);

  const handleSort = (key: SortKey) => {
    if (sortBy === key) {
      setSortDesc((prev) => !prev);
    } else {
      setSortBy(key);
      setSortDesc(true);
    }
  };

  const maxSectorTrained = Math.max(...data.dataset.sectors.map((s) => s.trained), 1);

  return (
    <div className="space-y-6">
      {/* Phase Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#101C3A] rounded-xl overflow-x-auto">
          <button
            onClick={() => setSelectedPhaseId('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selectedPhaseId === 'all'
                ? 'bg-white dark:bg-[#1E2E54] text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            All Phases (2015–2026)
          </button>
          {data.dataset.phases.map((phase) => (
            <button
              key={phase.id}
              onClick={() => setSelectedPhaseId(phase.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                selectedPhaseId === phase.id
                  ? 'bg-white dark:bg-[#1E2E54] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {phase.name.split(' (')[0]}
            </button>
          ))}
        </div>

        <a
          href="/api/pmkvy/export.csv"
          download="PMKVY_SkillSetu_State_Analytics.csv"
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-[#1E2D52] bg-white dark:bg-[#0D1836] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#14234A] transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export State CSV</span>
        </a>
      </div>

      {/* 4-Column National KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((kpi) => (
          <div
            key={kpi.label}
            className="bg-white dark:bg-[#0D1836] rounded-2xl p-5 border border-slate-200 dark:border-[#1E2D52]"
          >
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">{kpi.label}</div>
            <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white font-mono tabular-nums tracking-tight">
              {kpi.value}
            </div>
            <div className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">{kpi.sub}</div>
          </div>
        ))}
      </div>

      {/* Core Training Components (STT / RPL / Special Projects) */}
      <div className="bg-white dark:bg-[#0D1836] rounded-2xl border border-slate-200 dark:border-[#1E2D52] overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200/80 dark:border-[#1E2D52] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Core Scheme Components (STT, RPL & Special Projects)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Official MSDE training tracks across NSQF Levels 3–7 with Aadhaar-verified lifecycle counts
            </p>
          </div>
          {activePhase && (
            <div className="text-xs text-slate-500 dark:text-slate-400 max-w-md">
              Focus: {activePhase.focus}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200/80 dark:divide-[#1E2D52]">
          {data.dataset.components.map((comp) => {
            const certPct = Math.round((comp.certified / Math.max(1, comp.trained)) * 100);
            return (
              <div key={comp.id} className="p-5 space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">{comp.name}</h4>
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    {comp.code} · {comp.avg_hours}h avg
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {comp.description}
                </p>
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-[#1E2D52] text-xs">
                  <div>
                    <div className="text-slate-400 text-[11px]">Trained</div>
                    <div className="font-mono font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                      {formatIndianNumber(comp.trained)}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-400 text-[11px]">Certified</div>
                    <div className="font-mono font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                      {formatIndianNumber(comp.certified)}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-400 text-[11px]">Cert Ratio</div>
                    <div className="font-mono font-bold text-emerald-700 dark:text-emerald-400 tabular-nums mt-0.5">
                      {certPct}%
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* State-Wise High-Density Data Grid */}
      <div className="bg-white dark:bg-[#0D1836] rounded-2xl border border-slate-200 dark:border-[#1E2D52] overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200/80 dark:border-[#1E2D52] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              State-Wise PMKVY Execution & Skill Hub Coverage
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Mean Certification Rate: <span className="font-mono tabular-nums font-semibold text-slate-700 dark:text-slate-200">{benchmarks.mean_state_certification_rate_pct}%</span>
              {' · '}
              Mean Placement Efficiency: <span className="font-mono tabular-nums font-semibold text-slate-700 dark:text-slate-200">{benchmarks.mean_state_placement_efficiency_pct}%</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={stateSearch}
                onChange={(e) => setStateSearch(e.target.value)}
                placeholder="Filter state or sector..."
                className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#1E2D52] bg-slate-50 dark:bg-[#121E3D] text-xs text-slate-900 dark:text-white w-48 focus:outline-hidden focus:ring-2 focus:ring-[#1F4E79]"
              />
            </div>

            <div className="flex items-center gap-1 p-0.5 bg-slate-100 dark:bg-[#101C3A] rounded-lg">
              {regions.map((reg) => (
                <button
                  key={reg}
                  onClick={() => setSelectedRegion(reg)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                    selectedRegion === reg
                      ? 'bg-white dark:bg-[#1E2E54] text-slate-900 dark:text-white shadow-xs font-semibold'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                  }`}
                >
                  {reg}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredStates.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-500 dark:text-slate-400 space-y-2">
            <p>No states matched "{stateSearch}" in region {selectedRegion}.</p>
            <button
              onClick={() => {
                setStateSearch('');
                setSelectedRegion('All');
              }}
              className="px-3 py-1.5 rounded-lg bg-[#1F4E79] text-white font-semibold cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-[#1E2D52] bg-slate-50/70 dark:bg-[#0B1530] text-slate-500 dark:text-slate-400 font-semibold">
                  <th className="py-3 px-5">State / UT</th>
                  <th className="py-3 px-4">Top Sector</th>
                  <th className="py-3 px-4 text-right">
                    <button onClick={() => handleSort('trained')} className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer">
                      <span>Trained</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3 px-4 text-right">
                    <button onClick={() => handleSort('certified')} className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer">
                      <span>Certified</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3 px-4 text-right">
                    <button onClick={() => handleSort('pmkvy4_trained')} className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer">
                      <span>PMKVY 4.0</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3 px-4 text-right">
                    <button onClick={() => handleSort('certification_rate_pct')} className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer">
                      <span>Cert %</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3 px-4 text-right">
                    <button onClick={() => handleSort('placement_efficiency_pct')} className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer">
                      <span>Placed %</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3 px-5 text-right">Skill Hubs</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#1E2D52]">
                {filteredStates.map((st) => (
                  <tr
                    key={st.code}
                    className="hover:bg-slate-50/80 dark:hover:bg-[#132145] transition-colors"
                  >
                    <td className="py-3 px-5">
                      <div className="font-semibold text-slate-900 dark:text-white">{st.state}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {st.region} · {st.performance_tier}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{st.top_sector}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-medium text-slate-900 dark:text-white">
                      {formatIndianNumber(st.trained)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {formatIndianNumber(st.certified)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#1F4E79] dark:text-sky-400 font-semibold">
                      {formatIndianNumber(st.pmkvy4_trained)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-emerald-700 dark:text-emerald-400 font-semibold">
                      {st.certification_rate_pct.toFixed(1)}%
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {st.placement_efficiency_pct.toFixed(1)}%
                    </td>
                    <td className="py-3 px-5 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">
                      {st.skill_hubs.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Sector-Wise Demand & NSQF Linkage */}
      <div className="bg-white dark:bg-[#0D1836] rounded-2xl border border-slate-200 dark:border-[#1E2D52] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200/80 dark:border-[#1E2D52]">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Sectoral Training Volume, Growth & NSQF Job Roles
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Fastest growing under PMKVY 4.0: <span className="font-semibold text-slate-800 dark:text-slate-200">{benchmarks.top_growth_sector}</span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
          {data.dataset.sectors.map((sec) => {
            const widthPct = Math.max(8, Math.round((sec.trained / maxSectorTrained) * 100));
            return (
              <div key={sec.sector} className="space-y-2 pb-4 border-b border-slate-100 dark:border-[#1E2D52] last:border-b-0">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">{sec.sector}</h4>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {sec.ssc} · {sec.nsqf_levels} · +{sec.pmkvy4_growth_pct}% PMKVY 4.0 growth
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                      {formatIndianNumber(sec.trained)} trained
                    </div>
                    <div className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400 tabular-nums">
                      {sec.placement_rate_pct}% placement
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#1F4E79] dark:bg-sky-500 rounded-full"
                    style={{ width: `${widthPct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between gap-2 pt-1 text-[11px]">
                  <span className="text-slate-500 dark:text-slate-400 truncate">
                    Roles: {sec.key_job_roles.join(', ')}
                  </span>
                  <button
                    onClick={() => onExploreStream(sec.skillsetu_stream)}
                    className="inline-flex items-center gap-1 font-semibold text-[#1F4E79] dark:text-sky-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Match Roles</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
