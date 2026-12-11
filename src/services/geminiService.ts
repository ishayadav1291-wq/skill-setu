import { Language, StudentProfile } from '../types';
import { CAREER_ROLES } from '../data/rolesData';
import { calculateRoleGaps } from './recommendationEngine';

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

  const response = await fetch('/api/ai/mentor', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: userQuery,
      language,
      profileContext,
    }),
  });

  const data = (await response.json().catch(() => ({}))) as { reply?: string; error?: string };

  if (!response.ok) {
    throw new Error(data.error || `Request failed with status ${response.status}`);
  }

  return data.reply || 'No response returned from the AI Career Advisor.';
}
