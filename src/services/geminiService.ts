import { Language, StudentProfile } from '../types';
import { CAREER_ROLES } from '../data/rolesData';
import { calculateRoleGaps } from './recommendationEngine';
import { TrafficAnalyticsService } from './firebase';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

/**
 * Calls server-side Gemini Career Mentor endpoint (/api/ai/mentor)
 * grounded in the student's target role, verified skill gaps, and weekly hours.
 */
export async function askAIMentor(
  userQuery: string,
  profile: StudentProfile,
  _chatHistory: ChatMessage[],
  language: Language = 'en'
): Promise<string> {
  const targetRole = CAREER_ROLES.find((r) => r.id === profile.targetRoleId) || CAREER_ROLES[0];
  const { readiness, gaps } = calculateRoleGaps(targetRole, profile.skills);
  const missingSkills = gaps.filter((g) => g.status === 'missing').map((g) => g.skillName).join(', ');
  const partialSkills = gaps.filter((g) => g.status === 'partial').map((g) => g.skillName).join(', ');

  const profileContext = [
    `Name: ${profile.name}`,
    `Education: ${profile.educationLevel} · ${profile.branch} (${profile.year})`,
    `Institution: ${profile.institutionName}`,
    `Target Role: ${targetRole.title} (NSQF Level ${targetRole.nsqfLevel})`,
    `Current Readiness: ${readiness}%`,
    `Weekly Study Budget: ${profile.weeklyHours} hrs/week`,
    `Missing Skills: ${missingSkills || 'None'}`,
    `Partial Skills: ${partialSkills || 'None'}`,
  ].join('\n');

  for (let attempt = 1; attempt <= 2; attempt++) {
    const response = await fetch('/api/ai/mentor', {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        query: userQuery,
        language,
        profileContext,
      }),
    });

    const contentType = response.headers.get('content-type') || '';
    const text = await response.text();
    const looksLikeHtml = contentType.includes('text/html') || text.trimStart().startsWith('<');

    if (looksLikeHtml && attempt < 2) {
      await new Promise((resolve) => setTimeout(resolve, 1200));
      continue;
    }

    let data: { reply?: string; error?: string } = {};
    if (text.trim().length > 0) {
      try {
        data = JSON.parse(text) as { reply?: string; error?: string };
      } catch {
        if (!response.ok) {
          throw new Error(`AI Mentor request failed (${response.status})`);
        }
        throw new Error('The server was briefly restarting. Please send your question again.');
      }
    }

    if (!response.ok) {
      throw new Error(data.error || `Request failed with status ${response.status}`);
    }

    void TrafficAnalyticsService.trackEvent('aiQueries');
    return data.reply || 'No response returned from the AI Career Advisor.';
  }

  throw new Error('AI Career Advisor is temporarily unavailable. Please try again.');
}
