#!/usr/bin/env python3
"""
SkillSetu AI — Python AI Stack Pipeline (Gemini + PMKVY Grounding)
==================================================================
Generates structured skilling policy briefs, state-level readiness reports,
and personalized PMKVY 4.0 career recommendations using the Gemini API
(`GEMINI_API_KEY` via environment variable).

Supports standalone CLI execution or server-side invocation.

Usage:
  export GEMINI_API_KEY="your-key"
  python3 python/ai_pipeline.py --query "Analyze Maharashtra PMKVY 4.0 IT & Electrical demand"
"""

from __future__ import annotations

import argparse
import json
import os
import sys
import urllib.error
import urllib.request
from typing import Any, Dict

from analytics_engine import compute_enriched_analytics
from pmkvy_scraper import get_msde_pmkvy_dataset

GEMINI_MODEL = "gemini-4-hydrogen"
GEMINI_ENDPOINT = (
    f"https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent"
)


def build_grounding_context() -> str:
    dataset = get_msde_pmkvy_dataset()
    analytics = compute_enriched_analytics()
    summary = dataset["national_summary"]
    survey = analytics["survey_insights"]["critical_findings"]

    return (
        "Official MSDE / Skill India Digital PMKVY Snapshot:\n"
        f"- Cumulative Trained: {summary['total_trained_cumulative']:,}\n"
        f"- Cumulative Certified: {summary['total_certified_cumulative']:,}\n"
        f"- PMKVY 4.0 Trained: {summary['pmkvy4_trained']:,} across "
        f"{summary['active_districts']} districts and {summary['active_sectors']} sectors\n"
        f"- Top Growth Sector: {analytics['computed_benchmarks']['top_growth_sector']}\n"
        f"- Highest Placement Sector: {analytics['computed_benchmarks']['highest_placement_sector']}\n\n"
        "SkillSetu 40-Respondent Beta Survey Findings (Pune/PCMC/Maharashtra):\n"
        f"- Zero feedback on missing skills: {survey['zero_missing_skill_feedback_pct']}%\n"
        f"- No structured learning plan: {survey['no_structured_learning_plan_pct']}%\n"
        f"- Primary obstacle (Don't know what to learn): {survey['dont_know_what_to_learn_pct']}%\n"
        f"- Recruiters always verify certificates: {survey['certificate_always_checked_pct']}%\n"
        f"- Weekly study commitment (2-5 hrs/week): {survey['study_2_to_5_hrs_pct']}%\n"
        f"- App interest (Yes + Maybe): {survey['app_adoption_total_interest_pct']}%\n"
    )


def run_gemini_analysis(query: str, use_search: bool = True) -> Dict[str, Any]:
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        return {
            "ok": False,
            "error": "GEMINI_API_KEY is not configured in the environment.",
            "model": GEMINI_MODEL,
        }

    context = build_grounding_context()
    payload: Dict[str, Any] = {
        "system_instruction": {
            "parts": [
                {
                    "text": (
                        "You are the SkillSetu National Skilling & PMKVY Analytics Advisor. "
                        "Answer concisely with concrete numbers, NSQF alignment, and actionable "
                        "steps for Indian students, colleges (TPOs), and training partners."
                    )
                }
            ]
        },
        "contents": [
            {
                "role": "user",
                "parts": [
                    {
                        "text": f"{context}\n\nUser Question:\n{query}",
                    }
                ],
            }
        ],
    }
    if use_search:
        payload["tools"] = [{"google_search": {}}]

    req = urllib.request.Request(
        f"{GEMINI_ENDPOINT}?key={api_key}",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "User-Agent": "aistudio-build",
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(req, timeout=25) as resp:
            raw = json.loads(resp.read().decode("utf-8"))
            candidates = raw.get("candidates", [])
            text_parts = []
            sources = []
            if candidates:
                for part in candidates[0].get("content", {}).get("parts", []):
                    if "text" in part:
                        text_parts.append(part["text"])
                chunks = (
                    candidates[0]
                    .get("groundingMetadata", {})
                    .get("groundingChunks", [])
                )
                for chunk in chunks:
                    web = chunk.get("web")
                    if web and web.get("uri"):
                        sources.append(
                            {
                                "title": web.get("title", web["uri"]),
                                "uri": web["uri"],
                            }
                        )
            return {
                "ok": True,
                "model": GEMINI_MODEL,
                "answer": "\n".join(text_parts).strip(),
                "sources": sources,
            }
    except urllib.error.HTTPError as exc:
        err_body = exc.read().decode("utf-8", errors="ignore")
        return {
            "ok": False,
            "model": GEMINI_MODEL,
            "error": f"HTTP {exc.code}: {err_body[:300]}",
        }
    except Exception as exc:
        return {
            "ok": False,
            "model": GEMINI_MODEL,
            "error": str(exc),
        }


def main() -> None:
    parser = argparse.ArgumentParser(description="SkillSetu PMKVY AI Analytics Pipeline")
    parser.add_argument(
        "--query",
        default="Summarize top PMKVY 4.0 opportunities for IT and Electrical diploma students in Maharashtra.",
        help="Analytical question to run against PMKVY + Survey context.",
    )
    parser.add_argument(
        "--no-search",
        action="store_true",
        help="Disable Google Search grounding.",
    )
    args = parser.parse_args()
    result = run_gemini_analysis(args.query, use_search=not args.no_search)
    json.dump(result, sys.stdout, indent=2)
    sys.stdout.write("\n")


if __name__ == "__main__":
    main()
