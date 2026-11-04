import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  GraduationCap,
  Clock,
  Languages,
  BookOpen,
  X,
  Edit2,
  List,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { EducationLevel, Language } from '../../types';

export const YEAR_OPTIONS = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  'Graduated / Passed Out',
];

export const BRANCH_PRESETS: Record<EducationLevel, string[]> = {
  iti: [
    'Electrician',
    'Fitter',
    'Welder',
    'Turner / Machinist',
    'COPA (Computer Operator)',
    'Motor Mechanic Vehicle',
    'Wireman',
    'Electronics Mechanic',
  ],
  polytechnic_diploma: [
    'Electrical Engineering',
    'Mechanical Engineering',
    'Computer Engineering / IT',
    'Civil Engineering',
    'Electronics & Telecommunication',
    'Automobile Engineering',
    'Chemical Engineering',
  ],
  degree_engineering: [
    'Electrical Engineering',
    'Mechanical Engineering',
    'Computer Science & Engineering',
    'Information Technology',
    'Civil Engineering',
    'Electronics & Communication',
  ],
  degree_general: [
    'BCA (Computer Applications)',
    'B.Sc Computer Science / IT',
    'B.Sc Data Science / Statistics',
    'B.Com / Accounts & Finance',
    'B.Sc Electronics',
  ],
  vocational: [
    'Industrial Automation & PLC',
    'Solar & Renewable Energy',
    'CNC Machining & Tooling',
    'HVAC & Refrigeration',
    'Digital Tools & IT Support',
  ],
};

export const OnboardingWizard: React.FC = () => {
  const { isOnboardingOpen, setIsOnboardingOpen, profile, setProfile, setLanguage } = useApp();

  const [step, setStep] = useState(1);
  const [isCustomBranch, setIsCustomBranch] = useState(false);
  const [isCustomYear, setIsCustomYear] = useState(false);

  const [formData, setFormData] = useState({
    name: profile.name,
    educationLevel: profile.educationLevel as EducationLevel,
    institutionName: profile.institutionName,
    branch: profile.branch,
    year: profile.year,
    interests: profile.interests,
    weeklyHours: profile.weeklyHours,
    preferredLanguage: profile.preferredLanguage as Language,
  });

  useEffect(() => {
    if (isOnboardingOpen) {
      const initialBranch = profile.branch || 'Electrical Engineering';
      const initialYear = profile.year || '1st Year';
      const initialLevel = (profile.educationLevel as EducationLevel) || 'polytechnic_diploma';
      const presets = BRANCH_PRESETS[initialLevel] || BRANCH_PRESETS.polytechnic_diploma;

      setFormData({
        name: profile.name.startsWith('New') ? '' : profile.name,
        educationLevel: initialLevel,
        institutionName: profile.institutionName,
        branch: initialBranch,
        year: initialYear,
        interests: profile.interests?.length ? profile.interests : ['Industrial Automation'],
        weeklyHours: profile.weeklyHours || 6,
        preferredLanguage: (profile.preferredLanguage as Language) || 'en',
      });

      setIsCustomBranch(!presets.includes(initialBranch));
      setIsCustomYear(!YEAR_OPTIONS.includes(initialYear));
      setStep(1);
    }
  }, [isOnboardingOpen, profile.id]);

  if (!isOnboardingOpen) return null;

  const currentPresets = BRANCH_PRESETS[formData.educationLevel] || BRANCH_PRESETS.polytechnic_diploma;

  const handleEducationChange = (newLevel: EducationLevel) => {
    const newPresets = BRANCH_PRESETS[newLevel] || [];
    setFormData((prev) => {
      // Do NOT clear or remove form values! If user already has a branch, keep it.
      // If it's a known preset or custom, retain it smoothly.
      const willKeep = prev.branch && (isCustomBranch || newPresets.includes(prev.branch));
      return {
        ...prev,
        educationLevel: newLevel,
        branch: willKeep ? prev.branch : (newPresets[0] || prev.branch || 'Electrical Engineering'),
      };
    });
  };

  const handleInterestToggle = (interest: string) => {
    setFormData((prev) => {
      const exists = prev.interests.includes(interest);
      if (exists) {
        return { ...prev, interests: prev.interests.filter((i) => i !== interest) };
      } else {
        return { ...prev, interests: [...prev.interests, interest] };
      }
    });
  };

  const handleFinish = () => {
    setProfile((prev) => ({
      ...prev,
      name: formData.name || prev.name,
      educationLevel: formData.educationLevel,
      institutionName: formData.institutionName,
      branch: formData.branch,
      year: formData.year,
      interests: formData.interests,
      weeklyHours: formData.weeklyHours,
      preferredLanguage: formData.preferredLanguage,
    }));
    setLanguage(formData.preferredLanguage);
    setIsOnboardingOpen(false);
  };

  const availableInterests = [
    'Industrial Automation',
    'Renewable & Solar Energy',
    'Plant Maintenance & Electrical',
    'Data Analytics & BI',
    'SQL Databases',
    'Python & Scripting',
    'CNC Machine Tooling',
    '3D CAD Design & GD&T',
    'Quality & Metrology Inspection',
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#0D1836] rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 dark:border-[#1E2D52] relative animate-in fade-in zoom-in-95 duration-200 transition-colors">
        {/* Step Indicator and Close Button */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            {[1, 2, 3].map((s) => (
              <span
                key={s}
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  step === s
                    ? 'bg-[#1F4E79] text-white shadow-xs'
                    : step > s
                    ? 'bg-emerald-100 dark:bg-emerald-950/60 text-[#2E8B57] dark:text-emerald-400'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500'
                }`}
              >
                {step > s ? '✓' : s}
              </span>
            ))}
            <span className="text-xs font-bold text-slate-400 ml-2">Step {step} of 3</span>
          </div>

          <button
            onClick={() => setIsOnboardingOpen(false)}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title="Close"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* STEP 1: EDUCATION */}
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white">
                Educational Background & Profile
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Personalized guidance tailored for ITI, polytechnic diploma, and college students.
              </p>
            </div>

            <div className="space-y-3.5 pt-2 text-xs">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
                  Your Full Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  placeholder="e.g. Riya Sharma"
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-[#1E2D52] bg-white dark:bg-[#121E3D] text-slate-900 dark:text-white focus:ring-2 focus:ring-[#1F4E79] focus:outline-hidden"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
                  Education Level
                </label>
                <select
                  value={formData.educationLevel}
                  onChange={(e) => handleEducationChange(e.target.value as EducationLevel)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-[#1E2D52] bg-white dark:bg-[#121E3D] text-slate-900 dark:text-white cursor-pointer"
                >
                  <option value="polytechnic_diploma">Polytechnic Diploma</option>
                  <option value="iti">ITI Certificate (CTS / Craftsman)</option>
                  <option value="degree_engineering">Engineering Degree (B.Tech / BE)</option>
                  <option value="degree_general">General Degree (BCA / B.Sc / B.Com)</option>
                  <option value="vocational">Vocational / Skill Training Center</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
                  College / ITI Name
                </label>
                <input
                  type="text"
                  value={formData.institutionName}
                  placeholder="e.g. Government Polytechnic Pune"
                  onChange={(e) => setFormData({ ...formData, institutionName: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-[#1E2D52] bg-white dark:bg-[#121E3D] text-slate-900 dark:text-white focus:ring-2 focus:ring-[#1F4E79] focus:outline-hidden"
                />
              </div>

              {/* Branch/Trade and Current Year with Select Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* Branch / Trade Selector */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-slate-700 dark:text-slate-200 block">
                      Branch / Trade
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const nextCustom = !isCustomBranch;
                        setIsCustomBranch(nextCustom);
                        if (!nextCustom && !currentPresets.includes(formData.branch)) {
                          setFormData((prev) => ({ ...prev, branch: currentPresets[0] || 'Electrical Engineering' }));
                        }
                      }}
                      className="text-[10px] font-semibold text-[#1F4E79] dark:text-sky-400 hover:underline cursor-pointer flex items-center gap-1"
                    >
                      {isCustomBranch ? (
                        <>
                          <List className="w-3 h-3" />
                          <span>Choose list</span>
                        </>
                      ) : (
                        <>
                          <Edit2 className="w-3 h-3" />
                          <span>Custom trade</span>
                        </>
                      )}
                    </button>
                  </div>

                  {!isCustomBranch ? (
                    <select
                      value={currentPresets.includes(formData.branch) ? formData.branch : 'Custom'}
                      onChange={(e) => {
                        if (e.target.value === 'Custom') {
                          setIsCustomBranch(true);
                        } else {
                          setFormData({ ...formData, branch: e.target.value });
                        }
                      }}
                      className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-[#1E2D52] bg-white dark:bg-[#121E3D] text-slate-900 dark:text-white cursor-pointer"
                    >
                      {currentPresets.map((branch) => (
                        <option key={branch} value={branch}>
                          {branch}
                        </option>
                      ))}
                      <option value="Custom">+ Other (Type Custom)...</option>
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={formData.branch}
                      placeholder="e.g. Electrical Engineering"
                      onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-[#1E2D52] bg-white dark:bg-[#121E3D] text-slate-900 dark:text-white focus:ring-2 focus:ring-[#1F4E79] focus:outline-hidden"
                      autoFocus
                    />
                  )}
                </div>

                {/* Current Year Option Dropdown */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-slate-700 dark:text-slate-200 block">
                      Current Year
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const nextCustom = !isCustomYear;
                        setIsCustomYear(nextCustom);
                        if (!nextCustom && !YEAR_OPTIONS.includes(formData.year)) {
                          setFormData((prev) => ({ ...prev, year: '1st Year' }));
                        }
                      }}
                      className="text-[10px] font-semibold text-[#1F4E79] dark:text-sky-400 hover:underline cursor-pointer flex items-center gap-1"
                    >
                      {isCustomYear ? (
                        <>
                          <List className="w-3 h-3" />
                          <span>Choose list</span>
                        </>
                      ) : (
                        <>
                          <Edit2 className="w-3 h-3" />
                          <span>Custom year</span>
                        </>
                      )}
                    </button>
                  </div>

                  {!isCustomYear ? (
                    <select
                      value={YEAR_OPTIONS.includes(formData.year) ? formData.year : 'Custom'}
                      onChange={(e) => {
                        if (e.target.value === 'Custom') {
                          setIsCustomYear(true);
                        } else {
                          setFormData({ ...formData, year: e.target.value });
                        }
                      }}
                      className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-[#1E2D52] bg-white dark:bg-[#121E3D] text-slate-900 dark:text-white cursor-pointer"
                    >
                      {YEAR_OPTIONS.map((yr) => (
                        <option key={yr} value={yr}>
                          {yr}
                        </option>
                      ))}
                      <option value="Custom">+ Other (Type Custom)...</option>
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={formData.year}
                      placeholder="e.g. 1st Year, Semester 5"
                      onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-[#1E2D52] bg-white dark:bg-[#121E3D] text-slate-900 dark:text-white focus:ring-2 focus:ring-[#1F4E79] focus:outline-hidden"
                      autoFocus
                    />
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-[#1E2D52]">
              <button
                onClick={() => setStep(2)}
                className="px-5 py-2.5 rounded-xl bg-[#1F4E79] hover:bg-[#143552] text-white font-bold text-xs flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <span>Next: Career Interests</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: INTERESTS */}
        {step === 2 && (
          <div className="space-y-4">
            <div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white">
                What domains excite you most?
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Select areas you'd like to work in. This feeds the 25% interest alignment in your career fit.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
              {availableInterests.map((interest) => {
                const selected = formData.interests.includes(interest);
                return (
                  <button
                    key={interest}
                    type="button"
                    onClick={() => handleInterestToggle(interest)}
                    className={`p-3 rounded-xl border text-xs font-semibold text-left transition-all flex items-center justify-between cursor-pointer ${
                      selected
                        ? 'border-[#1F4E79] dark:border-sky-500 bg-blue-50 dark:bg-[#1E2E54] text-[#1F4E79] dark:text-sky-300 font-bold shadow-xs'
                        : 'border-slate-200 dark:border-[#1E2D52] bg-slate-50/50 dark:bg-[#121E3D] hover:bg-slate-100 dark:hover:bg-[#1A2A4E] text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span>{interest}</span>
                    {selected && <CheckCircle2 className="w-4 h-4 text-[#1F4E79] dark:text-sky-400" />}
                  </button>
                );
              })}
            </div>

            <div className="flex justify-between pt-4 border-t border-slate-100 dark:border-[#1E2D52]">
              <button
                onClick={() => setStep(1)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 font-bold text-xs flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                disabled={formData.interests.length === 0}
                onClick={() => setStep(3)}
                className="px-5 py-2.5 rounded-xl bg-[#1F4E79] hover:bg-[#143552] text-white font-bold text-xs flex items-center gap-1.5 disabled:opacity-50 cursor-pointer shadow-xs"
              >
                <span>Next: Time & Language</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: PREFERENCES & TIME */}
        {step === 3 && (
          <div className="space-y-4">
            <div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white">
                Study Pace & Language Preferences
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                SkillSetu packs courses into a weekly roadmap tailored strictly to your availability.
              </p>
            </div>

            <div className="space-y-4 pt-2 text-xs">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
                  How many hours can you dedicate each week?
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[4, 6, 8, 12].map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => setFormData({ ...formData, weeklyHours: h })}
                      className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                        formData.weeklyHours === h
                          ? 'border-[#1F4E79] dark:border-sky-500 bg-blue-50 dark:bg-[#1E2E54] text-[#1F4E79] dark:text-sky-300 font-black'
                          : 'border-slate-200 dark:border-[#1E2D52] bg-slate-50 dark:bg-[#121E3D] hover:bg-slate-100 dark:hover:bg-[#1A2A4E] text-slate-700 dark:text-slate-300 font-semibold'
                      }`}
                    >
                      <span className="text-sm block">{h} hrs</span>
                      <span className="text-[10px] text-slate-400">per week</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
                  Preferred Platform Language
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'en', label: 'English', sub: 'Technical terms' },
                    { id: 'hi', label: 'हिन्दी', sub: 'सरल व्याख्या' },
                    { id: 'mr', label: 'मराठी', sub: 'स्थानिक भाषा' },
                  ].map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() =>
                        setFormData({ ...formData, preferredLanguage: l.id as Language })
                      }
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        formData.preferredLanguage === l.id
                          ? 'border-[#1F4E79] dark:border-sky-500 bg-blue-50 dark:bg-[#1E2E54] text-[#1F4E79] dark:text-sky-300 font-bold'
                          : 'border-slate-200 dark:border-[#1E2D52] bg-slate-50 dark:bg-[#121E3D] hover:bg-slate-100 dark:hover:bg-[#1A2A4E] text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <span className="text-xs block font-bold">{l.label}</span>
                      <span className="text-[10px] text-slate-400">{l.sub}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-between pt-4 border-t border-slate-100 dark:border-[#1E2D52]">
              <button
                onClick={() => setStep(2)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 font-bold text-xs flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                onClick={handleFinish}
                className="px-6 py-2.5 rounded-xl bg-[#2E8B57] hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-md cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Save & Generate Career Plan</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
