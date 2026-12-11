#!/usr/bin/env python3
"""
SkillSetu AI — Python Data Analytics & Survey Correlation Engine
================================================================
Computes normalized KPI ratios across PMKVY states/sectors and synthesizes
the 40-response SkillSetu Beta User Research survey dataset with national
skilling trends.

Usage:
  python3 python/analytics_engine.py
  python3 python/analytics_engine.py --csv
"""

from __future__ import annotations

import csv
import io
import json
import statistics
import sys
from typing import Any, Dict, List

from pmkvy_scraper import get_msde_pmkvy_dataset


# Exact 40-response student research survey dataset (Maharashtra / Pune cohort)
BETA_SURVEY_DATASET: Dict[str, Any] = {
    "total_responses": 40,
    "consent_rate_pct": 100.0,
    "demographics": {
        "gender": [
            {"label": "Female", "count": 28, "pct": 70.0},
            {"label": "Male", "count": 12, "pct": 30.0},
        ],
        "age_groups": [
            {"label": "21 to 23", "count": 17, "pct": 42.5},
            {"label": "18 to 20", "count": 15, "pct": 37.5},
            {"label": "Under 18", "count": 7, "pct": 17.5},
            {"label": "24 to 26", "count": 1, "pct": 2.5},
        ],
        "course_level": [
            {"label": "UG Degree", "count": 21, "pct": 52.5},
            {"label": "Other", "count": 10, "pct": 25.0},
            {"label": "Diploma", "count": 6, "pct": 15.0},
            {"label": "ITI", "count": 2, "pct": 5.0},
            {"label": "Polytechnic", "count": 1, "pct": 2.5},
        ],
        "current_status": [
            {"label": "Studying", "count": 35, "pct": 87.5},
            {"label": "Working", "count": 3, "pct": 7.5},
            {"label": "Graduated, looking for a job", "count": 2, "pct": 5.0},
        ],
        "trade_field": [
            {"label": "IT or Computer", "count": 16, "pct": 40.0},
            {"label": "Science (BSc)", "count": 6, "pct": 15.0},
            {"label": "Civil & Allied", "count": 6, "pct": 15.0},
            {"label": "Electrical / Electronics", "count": 3, "pct": 7.5},
            {"label": "Fitter / Welder / CNC", "count": 4, "pct": 10.0},
            {"label": "Mechanical / Automobile", "count": 5, "pct": 12.5},
        ],
        "city": [
            {"label": "Pune", "count": 19, "pct": 47.5},
            {"label": "Other Maharashtra Cities", "count": 11, "pct": 27.5},
            {"label": "Pimpri-Chinchwad", "count": 10, "pct": 25.0},
        ],
        "preferred_language": [
            {"label": "English", "count": 26, "pct": 65.0},
            {"label": "Marathi", "count": 7, "pct": 17.5},
            {"label": "Mixed (Bilingual)", "count": 5, "pct": 12.5},
            {"label": "Hindi", "count": 2, "pct": 5.0},
        ],
    },
    "critical_findings": {
        "zero_missing_skill_feedback_pct": 60.0,
        "no_structured_learning_plan_pct": 50.0,
        "dont_know_what_to_learn_pct": 42.5,
        "app_adoption_yes_pct": 65.0,
        "app_adoption_maybe_pct": 30.0,
        "app_adoption_total_interest_pct": 95.0,
        "certificate_always_checked_pct": 45.0,
        "certificate_sometimes_checked_pct": 32.5,
        "study_2_to_5_hrs_pct": 50.0,
        "study_5_to_10_hrs_pct": 20.0,
        "study_under_2_hrs_pct": 22.5,
        "study_over_10_hrs_pct": 7.5,
    },
    "job_application_friction": [
        {"label": "Need experience or degree", "count": 19, "pct": 47.5},
        {"label": "Job listings too general", "count": 16, "pct": 40.0},
        {"label": "Skills not verified", "count": 10, "pct": 25.0},
        {"label": "Don't show missing skills", "count": 9, "pct": 22.5},
        {"label": "Hard to understand", "count": 8, "pct": 20.0},
        {"label": "No learning plan", "count": 5, "pct": 12.5},
        {"label": "No problems reported", "count": 4, "pct": 10.0},
        {"label": "English only", "count": 3, "pct": 7.5},
        {"label": "Few local jobs", "count": 2, "pct": 5.0},
    ],
    "career_advice_sources": [
        {"label": "YouTube", "count": 17, "pct": 42.5},
        {"label": "Teachers", "count": 16, "pct": 40.0},
        {"label": "Family", "count": 15, "pct": 37.5},
        {"label": "Friends", "count": 14, "pct": 35.0},
        {"label": "Placement Cell", "count": 12, "pct": 30.0},
        {"label": "No one (Unassisted)", "count": 7, "pct": 17.5},
    ],
    "platforms_used": [
        {"label": "LinkedIn", "count": 22, "pct": 55.0},
        {"label": "Naukri", "count": 13, "pct": 32.5},
        {"label": "YouTube", "count": 7, "pct": 17.5},
        {"label": "None", "count": 7, "pct": 17.5},
        {"label": "SWAYAM", "count": 6, "pct": 15.0},
        {"label": "NPTEL", "count": 6, "pct": 15.0},
        {"label": "WorkIndia", "count": 4, "pct": 10.0},
        {"label": "Apna", "count": 3, "pct": 7.5},
        {"label": "NCS", "count": 1, "pct": 2.5},
        {"label": "NAPS", "count": 1, "pct": 2.5},
    ],
    "adoption_by_obstacle": [
        {"obstacle": "Direction Lack", "yes": 14, "maybe": 3, "no": 0},
        {"obstacle": "No Problem", "yes": 5, "maybe": 4, "no": 0},
        {"obstacle": "Skill Mismatch", "yes": 2, "maybe": 2, "no": 2},
        {"obstacle": "Unverified Skills", "yes": 3, "maybe": 1, "no": 0},
        {"obstacle": "No Openings", "yes": 2, "maybe": 2, "no": 0},
    ],
}


def compute_enriched_analytics() -> Dict[str, Any]:
    raw = get_msde_pmkvy_dataset()
    states_enriched: List[Dict[str, Any]] = []

    cert_rates: List[float] = []
    placement_rates: List[float] = []

    for st in raw["states"]:
        cert_rate = round((st["certified"] / max(1, st["trained"])) * 100, 1)
        place_rate = round((st["placed"] / max(1, st["certified"])) * 100, 1)
        cert_rates.append(cert_rate)
        placement_rates.append(place_rate)

        tier = (
            "Tier 1 Leader"
            if cert_rate >= 80.0 and place_rate >= 26.0
            else "High Growth"
            if st["pmkvy4_trained"] >= 200000
            else "Steady"
        )
        states_enriched.append(
            {
                **st,
                "certification_rate_pct": cert_rate,
                "placement_efficiency_pct": place_rate,
                "performance_tier": tier,
            }
        )

    avg_cert_rate = round(statistics.mean(cert_rates), 1)
    avg_place_rate = round(statistics.mean(placement_rates), 1)

    # Correlate Maharashtra PMKVY demand with Pune/Pimpri-Chinchwad survey findings
    mh = next((s for s in states_enriched if s["code"] == "MH"), states_enriched[0])
    it_sector = next(
        (sec for sec in raw["sectors"] if "IT-ITeS" in sec["sector"]),
        raw["sectors"][0],
    )

    correlations = [
        {
            "metric": "Certificate Verification Gap",
            "survey_signal": "45.0% report recruiters always verify certificates (77.5% total); 25% cite unverified skills.",
            "pmkvy_benchmark": f"Maharashtra PMKVY certified {mh['certified']:,} learners ({mh['certification_rate_pct']}% cert rate).",
            "action": "Bridge DigiLocker & NSQF micro-credentials directly into student SkillSetu profiles.",
        },
        {
            "metric": "Weekly Study Budget Alignment",
            "survey_signal": "50.0% of respondents can commit 2–5 hrs/week; 77.5% commit 2+ hrs/week.",
            "pmkvy_benchmark": "PMKVY 4.0 STT averages 300–600 hrs; modular micro-pathways improve completion.",
            "action": "Offer 2h–5h/week micro-sprints paired with NAPS/SWAYAM modules to prevent dropout.",
        },
        {
            "metric": "IT-ITeS & Regional Demand Match",
            "survey_signal": "40.0% of surveyed Pune/PCMC students are in IT/CS; only 2.5% have used NAPS/NCS.",
            "pmkvy_benchmark": f"IT-ITeS & AI sector grew +{it_sector['pmkvy4_growth_pct']}% under PMKVY 4.0 with {it_sector['placement_rate_pct']}% placement.",
            "action": "Surface NAPS & PMKVY 4.0 IT/AI/Electrical tracks inside SkillSetu Opportunities.",
        },
    ]

    return {
        "computed_benchmarks": {
            "mean_state_certification_rate_pct": avg_cert_rate,
            "mean_state_placement_efficiency_pct": avg_place_rate,
            "national_certification_ratio_pct": round(
                (
                    raw["national_summary"]["total_certified_cumulative"]
                    / raw["national_summary"]["total_trained_cumulative"]
                )
                * 100,
                1,
            ),
            "top_growth_sector": max(
                raw["sectors"], key=lambda x: x["pmkvy4_growth_pct"]
            )["sector"],
            "highest_placement_sector": max(
                raw["sectors"], key=lambda x: x["placement_rate_pct"]
            )["sector"],
        },
        "states_enriched": states_enriched,
        "survey_insights": BETA_SURVEY_DATASET,
        "correlations": correlations,
    }


def export_states_csv() -> str:
    analytics = compute_enriched_analytics()
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(
        [
            "State",
            "Code",
            "Region",
            "Enrolled",
            "Trained",
            "Certified",
            "Placed",
            "PMKVY 4.0 Trained",
            "Skill Hubs",
            "Certification Rate (%)",
            "Placement Efficiency (%)",
            "Tier",
            "Top Sector",
        ]
    )
    for row in analytics["states_enriched"]:
        writer.writerow(
            [
                row["state"],
                row["code"],
                row["region"],
                row["enrolled"],
                row["trained"],
                row["certified"],
                row["placed"],
                row["pmkvy4_trained"],
                row["skill_hubs"],
                row["certification_rate_pct"],
                row["placement_efficiency_pct"],
                row["performance_tier"],
                row["top_sector"],
            ]
        )
    return buf.getvalue()


if __name__ == "__main__":
    if "--csv" in sys.argv:
        sys.stdout.write(export_states_csv())
    else:
        json.dump(compute_enriched_analytics(), sys.stdout, indent=2)
        sys.stdout.write("\n")
