/**
 * SkillSetu AI — Official Skill India Digital (PMKVY) Live Fetcher & Analytics Engine
 * Shared server-side module for Vercel Serverless Functions (/api/pmkvy/* and /api/ai/*).
 * Mirrors python/pmkvy_scraper.py and python/analytics_engine.py with identical schemas.
 */

const SIDH_BASE_URL = 'https://www.skillindiadigital.gov.in';
const SIDH_PMKVY_URL = `${SIDH_BASE_URL}/pmkvy-dashboard`;
const ALLOWED_HOSTS = new Set(['www.skillindiadigital.gov.in', 'app.powerbi.com']);

const DEFAULT_PMKVY4_EMBED =
  'https://app.powerbi.com/view?r=' +
  'eyJrIjoiNWU3OGRlNGMtZjcxMi00ZGMxLWE3ZTQtMzVhMDYzMjdkMzk5IiwidCI6IjcyNGI4ZWQxLTgxODMtNGNiOS1iNWIwLTFlZDY3YWZlYWNmMSIsImMiOjEwfQ%3D%3D';

const DEFAULT_LEGACY_EMBED =
  'https://app.powerbi.com/view?r=' +
  'eyJrIjoiMTQ0ZTA4MDctMzYxMS00MzMyLTk5OWYtNTNlZTYwN2ZlYWE3IiwidCI6IjcyNGI4ZWQxLTgxODMtNGNiOS1iNWIwLTFlZDY3YWZlYWNmMSIsImMiOjEwfQ%3D%3D';

function assertAllowedHttpsUrl(rawUrl: string): string {
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== 'https:' || !ALLOWED_HOSTS.has(parsed.hostname)) {
    throw new Error(`Disallowed URL host: ${parsed.hostname}`);
  }
  return parsed.toString();
}

async function fetchTextSafe(
  rawUrl: string,
  timeoutMs = 7000
): Promise<{ status: number; body: string; latencyMs: number }> {
  const safeUrl = assertAllowedHttpsUrl(rawUrl);
  const startedAt = Date.now();
  const res = await fetch(safeUrl, {
    method: 'GET',
    redirect: 'manual',
    headers: {
      'User-Agent': 'SkillSetu-PMKVY-Fetcher/1.0 (+https://skillsetu.in)',
      Accept: 'text/html,application/javascript,application/json,*/*',
    },
    signal: AbortSignal.timeout(timeoutMs),
  });
  const body = await res.text();
  const latencyMs = Math.round((Date.now() - startedAt) * 10) / 10;
  return { status: res.status, body, latencyMs };
}

async function headSafe(
  rawUrl: string,
  timeoutMs = 5000
): Promise<{ status: number; latencyMs: number }> {
  const safeUrl = assertAllowedHttpsUrl(rawUrl);
  const startedAt = Date.now();
  const res = await fetch(safeUrl, {
    method: 'HEAD',
    redirect: 'manual',
    headers: {
      'User-Agent': 'SkillSetu-PMKVY-Fetcher/1.0',
    },
    signal: AbortSignal.timeout(timeoutMs),
  });
  const latencyMs = Math.round((Date.now() - startedAt) * 10) / 10;
  return { status: res.status, latencyMs };
}

export async function discoverLivePmkvyEndpoints() {
  const result = {
    source_url: SIDH_PMKVY_URL,
    fetched_at: new Date().toISOString(),
    live_connected: false,
    http_status: null as number | null,
    latency_ms: null as number | null,
    main_bundle: null as string | null,
    pmkvy_chunk: null as string | null,
    api_gateway_detected: null as string | null,
    pmkvy4_embed_url: DEFAULT_PMKVY4_EMBED,
    legacy_embed_url: DEFAULT_LEGACY_EMBED,
    powerbi_reachable: false,
    powerbi_status: null as number | null,
    error: null as string | null,
  };

  try {
    const { status, body: html, latencyMs } = await fetchTextSafe(SIDH_PMKVY_URL, 7000);
    result.http_status = status;
    result.latency_ms = latencyMs;
    result.live_connected = status === 200;

    // Detect NSDC API host reference in SIDH markup
    const apiMatches = html.match(/https:\/\/[a-zA-Z0-9.-]*skillindiadigital\.gov\.in/g) ?? [];
    for (const host of apiMatches) {
      if (host.includes('api')) {
        result.api_gateway_detected = host;
        break;
      }
    }

    // Locate main Angular bundle (strictly alphanumeric filename)
    const mainMatch = html.match(/src="(main-[A-Za-z0-9]+\.js)"/);
    if (mainMatch?.[1]) {
      const mainFile = mainMatch[1];
      result.main_bundle = mainFile;
      const { body: mainJs } = await fetchTextSafe(`${SIDH_BASE_URL}/${mainFile}`, 8000);

      // Locate PmkvyDashboardModule lazy chunk
      const chunkMatch = mainJs.match(
        /import\("\.\/(chunk-[A-Za-z0-9]+\.js)"\)\.then\([a-zA-Z0-9_]+=>[a-zA-Z0-9_]+\.PmkvyDashboardModule\)/
      );
      if (chunkMatch?.[1]) {
        const chunkFile = chunkMatch[1];
        result.pmkvy_chunk = chunkFile;
        const { body: chunkJs } = await fetchTextSafe(`${SIDH_BASE_URL}/${chunkFile}`, 7000);

        const rawMatches =
          chunkJs.match(/https:\/\/app\.powerbi\.com\/view\?r=[A-Za-z0-9%_=+-]+/g) ?? [];
        const uniqueUrls = Array.from(new Set(rawMatches)).filter((u) => {
          try {
            assertAllowedHttpsUrl(u);
            return true;
          } catch {
            return false;
          }
        });
        if (uniqueUrls.length >= 1) {
          result.pmkvy4_embed_url = uniqueUrls[0];
        }
        if (uniqueUrls.length >= 2) {
          result.legacy_embed_url = uniqueUrls[1];
        }
      }
    }

    // Verify Power BI live embed status
    try {
      const { status: pbiStatus } = await headSafe(result.pmkvy4_embed_url, 4500);
      result.powerbi_status = pbiStatus;
      result.powerbi_reachable = pbiStatus === 200;
    } catch {
      result.powerbi_reachable = false;
    }
  } catch (err) {
    result.error = err instanceof Error ? err.message : 'Unable to reach SIDH portal';
  }

  return result;
}

export function getMsdePmkvyDataset() {
  return {
    national_summary: {
      total_enrolled_cumulative: 17240000,
      total_trained_cumulative: 16420000,
      total_certified_cumulative: 12910000,
      total_placed_stt: 2437000,
      pmkvy4_trained: 2708000,
      pmkvy4_certified: 2114000,
      pmkvy4_ojt_enabled_pct: 68.4,
      active_districts: 732,
      active_sectors: 38,
      active_skill_hubs: 14820,
      funds_utilized_cr_pmkvy4: 2392.37,
    },
    phases: [
      {
        id: 'pmkvy_4',
        name: 'PMKVY 4.0 (2022–2026)',
        enrolled: 3120000,
        trained: 2708000,
        certified: 2114000,
        placed_or_ojt: 1852000,
        focus: 'Demand-driven OJT, Industry 4.0 (AI, EV, Drones, Solar), SIDH Aadhaar Tracking',
      },
      {
        id: 'pmkvy_3',
        name: 'PMKVY 3.0 (2020–2022)',
        enrolled: 890000,
        trained: 737000,
        certified: 568000,
        placed_or_ojt: 229000,
        focus: 'District Skill Committees (DSC), COVID Healthcare & Local Demand',
      },
      {
        id: 'pmkvy_2',
        name: 'PMKVY 2.0 (2016–2020)',
        enrolled: 11240000,
        trained: 10990000,
        certified: 8780000,
        placed_or_ojt: 1954000,
        focus: 'National STT + RPL Expansion & Sector Skill Council Alignment',
      },
      {
        id: 'pmkvy_1',
        name: 'PMKVY 1.0 (2015–2016)',
        enrolled: 1990000,
        trained: 1985000,
        certified: 1448000,
        placed_or_ojt: 254000,
        focus: 'Initial Reward-Based Skilling & NSQF Baseline',
      },
    ],
    components: [
      {
        id: 'stt',
        code: 'STT',
        name: 'Short Term Training',
        enrolled: 8420000,
        trained: 7980000,
        certified: 6210000,
        placed: 2437000,
        avg_hours: 390,
        description:
          'NSQF Level 3–5 job-role courses (300–600 hrs) with mandatory On-the-Job Training (OJT).',
      },
      {
        id: 'rpl',
        code: 'RPL',
        name: 'Recognition of Prior Learning',
        enrolled: 7680000,
        trained: 7410000,
        certified: 5920000,
        placed: 0,
        avg_hours: 24,
        description:
          'Formal assessment & national certification for experienced informal-sector workers.',
      },
      {
        id: 'sp',
        code: 'SP',
        name: 'Special Projects',
        enrolled: 1140000,
        trained: 1030000,
        certified: 780000,
        placed: 318000,
        avg_hours: 420,
        description:
          'Industry-led custom skilling in AI, EVs, Drone Tech, Green Hydrogen & underserved regions.',
      },
    ],
    states: [
      {
        state: 'Uttar Pradesh',
        code: 'UP',
        region: 'North',
        enrolled: 2684000,
        trained: 2542000,
        certified: 1984000,
        placed: 462000,
        pmkvy4_trained: 486000,
        skill_hubs: 2240,
        top_sector: 'Electronics & IT-ITeS',
      },
      {
        state: 'Maharashtra',
        code: 'MH',
        region: 'West',
        enrolled: 1548000,
        trained: 1472000,
        certified: 1188000,
        placed: 312000,
        pmkvy4_trained: 294000,
        skill_hubs: 1465,
        top_sector: 'IT-ITeS, Automotive & Electrical',
      },
      {
        state: 'Rajasthan',
        code: 'RJ',
        region: 'North',
        enrolled: 1412000,
        trained: 1348000,
        certified: 1064000,
        placed: 248000,
        pmkvy4_trained: 258000,
        skill_hubs: 1190,
        top_sector: 'Solar Energy & Apparel',
      },
      {
        state: 'Madhya Pradesh',
        code: 'MP',
        region: 'Central',
        enrolled: 1318000,
        trained: 1246000,
        certified: 982000,
        placed: 236000,
        pmkvy4_trained: 244000,
        skill_hubs: 1120,
        top_sector: 'Capital Goods & Agriculture',
      },
      {
        state: 'Bihar',
        code: 'BR',
        region: 'East',
        enrolled: 1246000,
        trained: 1184000,
        certified: 896000,
        placed: 194000,
        pmkvy4_trained: 262000,
        skill_hubs: 1085,
        top_sector: 'Electronics & Retail',
      },
      {
        state: 'Tamil Nadu',
        code: 'TN',
        region: 'South',
        enrolled: 1094000,
        trained: 1048000,
        certified: 864000,
        placed: 274000,
        pmkvy4_trained: 212000,
        skill_hubs: 980,
        top_sector: 'Automotive & CNC Manufacturing',
      },
      {
        state: 'West Bengal',
        code: 'WB',
        region: 'East',
        enrolled: 986000,
        trained: 932000,
        certified: 742000,
        placed: 176000,
        pmkvy4_trained: 184000,
        skill_hubs: 890,
        top_sector: 'Apparel & Healthcare',
      },
      {
        state: 'Gujarat',
        code: 'GJ',
        region: 'West',
        enrolled: 892000,
        trained: 854000,
        certified: 698000,
        placed: 214000,
        pmkvy4_trained: 172000,
        skill_hubs: 825,
        top_sector: 'Green Jobs & Petrochemicals',
      },
      {
        state: 'Karnataka',
        code: 'KA',
        region: 'South',
        enrolled: 845000,
        trained: 808000,
        certified: 664000,
        placed: 218000,
        pmkvy4_trained: 168000,
        skill_hubs: 790,
        top_sector: 'IT-ITeS, AI & Electronics',
      },
      {
        state: 'Odisha',
        code: 'OD',
        region: 'East',
        enrolled: 768000,
        trained: 728000,
        certified: 574000,
        placed: 146000,
        pmkvy4_trained: 148000,
        skill_hubs: 680,
        top_sector: 'Capital Goods & Logistics',
      },
      {
        state: 'Haryana',
        code: 'HR',
        region: 'North',
        enrolled: 724000,
        trained: 692000,
        certified: 556000,
        placed: 182000,
        pmkvy4_trained: 134000,
        skill_hubs: 640,
        top_sector: 'Automotive & Logistics',
      },
      {
        state: 'Andhra Pradesh',
        code: 'AP',
        region: 'South',
        enrolled: 682000,
        trained: 652000,
        certified: 528000,
        placed: 164000,
        pmkvy4_trained: 146000,
        skill_hubs: 615,
        top_sector: 'Healthcare & IT-ITeS',
      },
    ],
    sectors: [
      {
        sector: 'IT-ITeS & AI / Data',
        ssc: 'NASSCOM',
        trained: 1648000,
        certified: 1342000,
        placement_rate_pct: 54.2,
        pmkvy4_growth_pct: 38.5,
        nsqf_levels: 'Level 4–6',
        key_job_roles: [
          'Junior Software Developer',
          'AI Data Quality Analyst',
          'Cloud Support Associate',
        ],
        skillsetu_stream: 'it_data',
      },
      {
        sector: 'Electronics & Hardware',
        ssc: 'ESSCI',
        trained: 2184000,
        certified: 1768000,
        placement_rate_pct: 48.6,
        pmkvy4_growth_pct: 29.4,
        nsqf_levels: 'Level 4–5',
        key_job_roles: [
          'Field Technician Computing',
          'Solar PV Installer',
          'Industrial Electrician',
        ],
        skillsetu_stream: 'electrical',
      },
      {
        sector: 'Capital Goods & Manufacturing',
        ssc: 'CGSC',
        trained: 1126000,
        certified: 918000,
        placement_rate_pct: 51.8,
        pmkvy4_growth_pct: 24.2,
        nsqf_levels: 'Level 4–6',
        key_job_roles: ['CNC Operator Turning', 'CAD Draftsman', 'Quality Inspector'],
        skillsetu_stream: 'manufacturing',
      },
      {
        sector: 'Automotive & EV Tech',
        ssc: 'ASDC',
        trained: 964000,
        certified: 782000,
        placement_rate_pct: 53.1,
        pmkvy4_growth_pct: 34.8,
        nsqf_levels: 'Level 4–6',
        key_job_roles: [
          'EV Service Technician',
          'Automotive Maintenance Tech',
          'Industrial Automation Tech',
        ],
        skillsetu_stream: 'manufacturing',
      },
      {
        sector: 'Power & Green Jobs',
        ssc: 'PSSC / SCGJ',
        trained: 742000,
        certified: 604000,
        placement_rate_pct: 49.5,
        pmkvy4_growth_pct: 41.2,
        nsqf_levels: 'Level 4–6',
        key_job_roles: [
          'Solar Rooftop Technician',
          'Electrical Shift Supervisor',
          'Distribution Lineman',
        ],
        skillsetu_stream: 'electrical',
      },
      {
        sector: 'Healthcare & Life Sciences',
        ssc: 'HSSC',
        trained: 1286000,
        certified: 1034000,
        placement_rate_pct: 56.4,
        pmkvy4_growth_pct: 22.1,
        nsqf_levels: 'Level 4–5',
        key_job_roles: ['General Duty Assistant', 'Emergency Medical Technician', 'Phlebotomist'],
        skillsetu_stream: 'foundational',
      },
      {
        sector: 'Logistics & Retail',
        ssc: 'LSC / RASCI',
        trained: 1940000,
        certified: 1528000,
        placement_rate_pct: 46.8,
        pmkvy4_growth_pct: 19.6,
        nsqf_levels: 'Level 3–5',
        key_job_roles: ['Warehouse Supervisor', 'MIS Executive', 'Retail Team Leader'],
        skillsetu_stream: 'it_data',
      },
      {
        sector: 'Drone, Robotics & Industry 4.0',
        ssc: 'FutureSkills / NSDC',
        trained: 318000,
        certified: 264000,
        placement_rate_pct: 61.5,
        pmkvy4_growth_pct: 64.0,
        nsqf_levels: 'Level 5–7',
        key_job_roles: [
          'Kisan Drone Operator',
          'PLC & SCADA Integrator',
          'Mechatronics Specialist',
        ],
        skillsetu_stream: 'electrical',
      },
    ],
  };
}

export const BETA_SURVEY_DATASET = {
  total_responses: 40,
  consent_rate_pct: 100.0,
  demographics: {
    gender: [
      { label: 'Female', count: 28, pct: 70.0 },
      { label: 'Male', count: 12, pct: 30.0 },
    ],
    age_groups: [
      { label: '21 to 23', count: 17, pct: 42.5 },
      { label: '18 to 20', count: 15, pct: 37.5 },
      { label: 'Under 18', count: 7, pct: 17.5 },
      { label: '24 to 26', count: 1, pct: 2.5 },
    ],
    course_level: [
      { label: 'UG Degree', count: 21, pct: 52.5 },
      { label: 'Other', count: 10, pct: 25.0 },
      { label: 'Diploma', count: 6, pct: 15.0 },
      { label: 'ITI', count: 2, pct: 5.0 },
      { label: 'Polytechnic', count: 1, pct: 2.5 },
    ],
    current_status: [
      { label: 'Studying', count: 35, pct: 87.5 },
      { label: 'Working', count: 3, pct: 7.5 },
      { label: 'Graduated, looking for a job', count: 2, pct: 5.0 },
    ],
    trade_field: [
      { label: 'IT or Computer', count: 16, pct: 40.0 },
      { label: 'Science (BSc)', count: 6, pct: 15.0 },
      { label: 'Civil & Allied', count: 6, pct: 15.0 },
      { label: 'Electrical / Electronics', count: 3, pct: 7.5 },
      { label: 'Fitter / Welder / CNC', count: 4, pct: 10.0 },
      { label: 'Mechanical / Automobile', count: 5, pct: 12.5 },
    ],
    city: [
      { label: 'Pune', count: 19, pct: 47.5 },
      { label: 'Other Maharashtra Cities', count: 11, pct: 27.5 },
      { label: 'Pimpri-Chinchwad', count: 10, pct: 25.0 },
    ],
    preferred_language: [
      { label: 'English', count: 26, pct: 65.0 },
      { label: 'Marathi', count: 7, pct: 17.5 },
      { label: 'Mixed (Bilingual)', count: 5, pct: 12.5 },
      { label: 'Hindi', count: 2, pct: 5.0 },
    ],
  },
  critical_findings: {
    zero_missing_skill_feedback_pct: 60.0,
    no_structured_learning_plan_pct: 50.0,
    dont_know_what_to_learn_pct: 42.5,
    app_adoption_yes_pct: 65.0,
    app_adoption_maybe_pct: 30.0,
    app_adoption_total_interest_pct: 95.0,
    certificate_always_checked_pct: 45.0,
    certificate_sometimes_checked_pct: 32.5,
    study_2_to_5_hrs_pct: 50.0,
    study_5_to_10_hrs_pct: 20.0,
    study_under_2_hrs_pct: 22.5,
    study_over_10_hrs_pct: 7.5,
  },
  job_application_friction: [
    { label: 'Need experience or degree', count: 19, pct: 47.5 },
    { label: 'Job listings too general', count: 16, pct: 40.0 },
    { label: 'Skills not verified', count: 10, pct: 25.0 },
    { label: "Don't show missing skills", count: 9, pct: 22.5 },
    { label: 'Hard to understand', count: 8, pct: 20.0 },
    { label: 'No learning plan', count: 5, pct: 12.5 },
    { label: 'No problems reported', count: 4, pct: 10.0 },
    { label: 'English only', count: 3, pct: 7.5 },
    { label: 'Few local jobs', count: 2, pct: 5.0 },
  ],
  career_advice_sources: [
    { label: 'YouTube', count: 17, pct: 42.5 },
    { label: 'Teachers', count: 16, pct: 40.0 },
    { label: 'Family', count: 15, pct: 37.5 },
    { label: 'Friends', count: 14, pct: 35.0 },
    { label: 'Placement Cell', count: 12, pct: 30.0 },
    { label: 'No one (Unassisted)', count: 7, pct: 17.5 },
  ],
  platforms_used: [
    { label: 'LinkedIn', count: 22, pct: 55.0 },
    { label: 'Naukri', count: 13, pct: 32.5 },
    { label: 'YouTube', count: 7, pct: 17.5 },
    { label: 'None', count: 7, pct: 17.5 },
    { label: 'SWAYAM', count: 6, pct: 15.0 },
    { label: 'NPTEL', count: 6, pct: 15.0 },
    { label: 'WorkIndia', count: 4, pct: 10.0 },
    { label: 'Apna', count: 3, pct: 7.5 },
    { label: 'NCS', count: 1, pct: 2.5 },
    { label: 'NAPS', count: 1, pct: 2.5 },
  ],
  adoption_by_obstacle: [
    { obstacle: 'Direction Lack', yes: 14, maybe: 3, no: 0 },
    { obstacle: 'No Problem', yes: 5, maybe: 4, no: 0 },
    { obstacle: 'Skill Mismatch', yes: 2, maybe: 2, no: 2 },
    { obstacle: 'Unverified Skills', yes: 3, maybe: 1, no: 0 },
    { obstacle: 'No Openings', yes: 2, maybe: 2, no: 0 },
  ],
};

function round1(val: number): number {
  return Math.round(val * 10) / 10;
}

export function computeEnrichedAnalytics() {
  const raw = getMsdePmkvyDataset();
  const certRates: number[] = [];
  const placementRates: number[] = [];

  const states_enriched = raw.states.map((st) => {
    const certRate = round1((st.certified / Math.max(1, st.trained)) * 100);
    const placeRate = round1((st.placed / Math.max(1, st.certified)) * 100);
    certRates.push(certRate);
    placementRates.push(placeRate);

    const tier =
      certRate >= 80.0 && placeRate >= 26.0
        ? 'Tier 1 Leader'
        : st.pmkvy4_trained >= 200000
        ? 'High Growth'
        : 'Steady';

    return {
      ...st,
      certification_rate_pct: certRate,
      placement_efficiency_pct: placeRate,
      performance_tier: tier,
    };
  });

  const avgCertRate = round1(certRates.reduce((a, b) => a + b, 0) / Math.max(1, certRates.length));
  const avgPlaceRate = round1(
    placementRates.reduce((a, b) => a + b, 0) / Math.max(1, placementRates.length)
  );

  const mh = states_enriched.find((s) => s.code === 'MH') ?? states_enriched[0];
  const itSector = raw.sectors.find((sec) => sec.sector.includes('IT-ITeS')) ?? raw.sectors[0];

  const topGrowthSector = raw.sectors.reduce((best, cur) =>
    cur.pmkvy4_growth_pct > best.pmkvy4_growth_pct ? cur : best
  );
  const highestPlacementSector = raw.sectors.reduce((best, cur) =>
    cur.placement_rate_pct > best.placement_rate_pct ? cur : best
  );

  const correlations = [
    {
      metric: 'Certificate Verification Gap',
      survey_signal:
        '45.0% report recruiters always verify certificates (77.5% total); 25% cite unverified skills.',
      pmkvy_benchmark: `Maharashtra PMKVY certified ${mh.certified.toLocaleString('en-US')} learners (${mh.certification_rate_pct}% cert rate).`,
      action: 'Bridge DigiLocker & NSQF micro-credentials directly into student SkillSetu profiles.',
    },
    {
      metric: 'Weekly Study Budget Alignment',
      survey_signal: '50.0% of respondents can commit 2–5 hrs/week; 77.5% commit 2+ hrs/week.',
      pmkvy_benchmark:
        'PMKVY 4.0 STT averages 300–600 hrs; modular micro-pathways improve completion.',
      action:
        'Offer 2h–5h/week micro-sprints paired with NAPS/SWAYAM modules to prevent dropout.',
    },
    {
      metric: 'IT-ITeS & Regional Demand Match',
      survey_signal:
        '40.0% of surveyed Pune/PCMC students are in IT/CS; only 2.5% have used NAPS/NCS.',
      pmkvy_benchmark: `IT-ITeS & AI sector grew +${itSector.pmkvy4_growth_pct}% under PMKVY 4.0 with ${itSector.placement_rate_pct}% placement.`,
      action: 'Surface NAPS & PMKVY 4.0 IT/AI/Electrical tracks inside SkillSetu Opportunities.',
    },
  ];

  return {
    computed_benchmarks: {
      mean_state_certification_rate_pct: avgCertRate,
      mean_state_placement_efficiency_pct: avgPlaceRate,
      national_certification_ratio_pct: round1(
        (raw.national_summary.total_certified_cumulative /
          raw.national_summary.total_trained_cumulative) *
          100
      ),
      top_growth_sector: topGrowthSector.sector,
      highest_placement_sector: highestPlacementSector.sector,
    },
    states_enriched,
    survey_insights: BETA_SURVEY_DATASET,
    correlations,
  };
}

let cachedPayload: { fetchedAt: number; data: Record<string, unknown> } | null = null;
const CACHE_TTL_MS = 5 * 60 * 1000;

export async function getCombinedPmkvyPayload(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && cachedPayload && now - cachedPayload.fetchedAt < CACHE_TTL_MS) {
    return {
      ...cachedPayload.data,
      cached: true,
    };
  }

  const liveMeta = await discoverLivePmkvyEndpoints();
  const dataset = getMsdePmkvyDataset();
  const analytics = computeEnrichedAnalytics();

  const payload = {
    live_fetch: liveMeta,
    dashboards: {
      pmkvy4: {
        title: 'PMKVY 4.0 Live Dashboard',
        subtitle: 'Official MSDE / NSDC Power BI Analytics (FY 2022–26)',
        embed_url: liveMeta.pmkvy4_embed_url,
        source_portal: SIDH_PMKVY_URL,
      },
      legacy: {
        title: 'Legacy PMKVY Dashboards (1.0 – 3.0)',
        subtitle: 'Historical National Training, Certification & Placement Archive',
        embed_url: liveMeta.legacy_embed_url,
        source_portal: SIDH_PMKVY_URL,
      },
    },
    dataset,
    analytics,
    cached: false,
    server_timestamp: new Date().toISOString(),
  };

  cachedPayload = { fetchedAt: now, data: payload };
  return payload;
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportStatesCsv(): string {
  const analytics = computeEnrichedAnalytics();
  const headers = [
    'State',
    'Code',
    'Region',
    'Enrolled',
    'Trained',
    'Certified',
    'Placed',
    'PMKVY 4.0 Trained',
    'Skill Hubs',
    'Certification Rate (%)',
    'Placement Efficiency (%)',
    'Tier',
    'Top Sector',
  ];

  const rows = analytics.states_enriched.map((row) =>
    [
      row.state,
      row.code,
      row.region,
      row.enrolled,
      row.trained,
      row.certified,
      row.placed,
      row.pmkvy4_trained,
      row.skill_hubs,
      row.certification_rate_pct,
      row.placement_efficiency_pct,
      row.performance_tier,
      row.top_sector,
    ]
      .map(escapeCsvCell)
      .join(',')
  );

  return `${headers.map(escapeCsvCell).join(',')}\r\n${rows.join('\r\n')}\r\n`;
}
