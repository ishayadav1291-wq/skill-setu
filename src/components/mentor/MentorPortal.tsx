import React, { useState } from 'react';
import {
  Briefcase,
  Users,
  CheckCircle2,
  PlusCircle,
  Building2,
  Mail,
  Send,
  Award,
  X,
  Star,
} from 'lucide-react';
import { COHORT_STUDENTS_LIST } from '../../data/seedProfiles';
import { useApp } from '../../context/AppContext';

export const MentorPortal: React.FC = () => {
  const { addMentorFeedback } = useApp();
  const [showPostForm, setShowPostForm] = useState(false);
  const [postedSuccess, setPostedSuccess] = useState(false);
  const [invitedStudentIds, setInvitedStudentIds] = useState<string[]>([]);
  const [activeFeedbackStudent, setActiveFeedbackStudent] = useState<typeof COHORT_STUDENTS_LIST[0] | null>(null);
  const [feedbackNote, setFeedbackNote] = useState('');
  const [endorsedSkillInput, setEndorsedSkillInput] = useState('Wiring & Earthing, Industrial Electrical Safety & PPE');
  const [mentorRating, setMentorRating] = useState(5);
  const [feedbackSuccess, setFeedbackSuccess] = useState(false);

  const [newPosting, setNewPosting] = useState({
    title: 'Diploma Trainee - Electrical Automation',
    company: 'Schneider Electric / Tata AutoComp',
    stream: 'Electrical',
    type: 'NAPS Apprenticeship',
    location: 'Chakan, Pune',
    stipend: '₹17,500 / month',
    requiredSkills: 'PLC Ladder Logic, Electrical Safety, Motor Testing',
  });

  const handleInvite = (studentId: string) => {
    setInvitedStudentIds((prev) => [...prev, studentId]);
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    setPostedSuccess(true);
    setTimeout(() => {
      setShowPostForm(false);
      setPostedSuccess(false);
    }, 2500);
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Mentor Top Banner */}
      <div className="bg-white dark:bg-[#0D1836] rounded-3xl p-6 border border-slate-200 dark:border-[#1E2D52] shadow-xs transition-colors">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 dark:bg-[#1E2E54] text-[#1F4E79] dark:text-sky-300 text-xs font-bold mb-2">
              <Briefcase className="w-3.5 h-3.5 text-[#F28C28]" />
              <span>Industry Recruiter & Mentorship Portal</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
              Talent Sourcing & Candidate Matching
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
              Connect directly with vocational candidates verified through faculty-reviewed assessments.
              Filter students strictly by their audited skill levels.
            </p>
          </div>

          <button
            onClick={() => setShowPostForm(!showPostForm)}
            className="px-4 py-2.5 rounded-xl bg-[#1F4E79] hover:bg-[#143552] text-white font-bold text-xs flex items-center gap-2 transition-all self-start md:self-center shadow-xs cursor-pointer"
          >
            <PlusCircle className="w-4 h-4 text-[#F28C28]" />
            <span>{showPostForm ? 'Close Form' : 'Post New Apprenticeship / Job'}</span>
          </button>
        </div>
      </div>

      {/* Post Role Form */}
      {showPostForm && (
        <form
          onSubmit={handleCreatePost}
          className="bg-white dark:bg-[#0D1836] rounded-2xl p-6 border border-blue-200 dark:border-[#1E2D52] shadow-sm space-y-4 animate-in fade-in duration-200 transition-colors"
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#1E2D52]">
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
              Create New Verified Role Opening
            </h3>
            <span className="text-xs text-slate-400 dark:text-slate-500">Direct Recruiter Posting</span>
          </div>

          {postedSuccess ? (
            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-[#2E8B57] dark:text-emerald-400 mx-auto" />
              <h4 className="font-bold text-slate-800 dark:text-white text-sm">Opening Published Successfully!</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Matched students with verified scores will receive instant notifications in their portal.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">Job / Apprenticeship Title</label>
                <input
                  type="text"
                  required
                  value={newPosting.title}
                  onChange={(e) => setNewPosting({ ...newPosting, title: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-[#1E2D52] bg-white dark:bg-[#121E3D] text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">Hiring Organization</label>
                <input
                  type="text"
                  required
                  value={newPosting.company}
                  onChange={(e) => setNewPosting({ ...newPosting, company: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-[#1E2D52] bg-white dark:bg-[#121E3D] text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">Location & Plant Site</label>
                <input
                  type="text"
                  required
                  value={newPosting.location}
                  onChange={(e) => setNewPosting({ ...newPosting, location: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-[#1E2D52] bg-white dark:bg-[#121E3D] text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">Monthly Stipend / Salary</label>
                <input
                  type="text"
                  required
                  value={newPosting.stipend}
                  onChange={(e) => setNewPosting({ ...newPosting, stipend: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-[#1E2D52] bg-white dark:bg-[#121E3D] text-slate-900 dark:text-white"
                />
              </div>

              <div className="md:col-span-2">
                <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
                  Required Verified Competencies (comma separated)
                </label>
                <input
                  type="text"
                  required
                  value={newPosting.requiredSkills}
                  onChange={(e) => setNewPosting({ ...newPosting, requiredSkills: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-[#1E2D52] bg-white dark:bg-[#121E3D] text-slate-900 dark:text-white"
                />
              </div>

              <div className="md:col-span-2 flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPostForm(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-bold text-slate-600 dark:text-slate-300 text-xs cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#1F4E79] hover:bg-[#143552] text-white font-bold text-xs cursor-pointer shadow-xs"
                >
                  Publish Opportunity
                </button>
              </div>
            </div>
          )}
        </form>
      )}

      {/* Verified Candidates Directory */}
      <div className="bg-white dark:bg-[#0D1836] rounded-2xl p-6 border border-slate-200 dark:border-[#1E2D52] shadow-xs space-y-4 transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 dark:border-[#1E2D52] gap-2">
          <div>
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-[#1F4E79] dark:text-sky-400" />
              <span>Candidates Ranked by Verified Skill Alignment</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Only faculty-tested, verified skill scores are presented to industry recruiters.
            </p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-[#2E8B57] dark:text-emerald-400 self-start sm:self-auto">
            Verified Pool (DPDP 2023 Compliant)
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {COHORT_STUDENTS_LIST.slice(0, 6).map((student) => {
            const isInvited = invitedStudentIds.includes(student.id);

            return (
              <div
                key={student.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-[#1E2D52] hover:border-slate-300 dark:hover:border-slate-600 transition-all bg-slate-50/50 dark:bg-[#121E3D] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-extrabold text-sm text-slate-900 dark:text-white">{student.name}</span>
                    <span className="text-xs font-black text-[#1F4E79] dark:text-sky-400 bg-blue-100 dark:bg-[#1E2E54] px-2 py-0.5 rounded-full">
                      {student.readiness}% Fit
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {student.education} • {student.branch} • Target: <span className="font-semibold text-slate-800 dark:text-slate-100">{student.targetRole}</span>
                  </p>

                  <div className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#2E8B57] shrink-0" />
                    <span>Verified competencies: Wiring, Safety Standards, Diagnostics</span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-[#1E2D52] flex items-center justify-between text-xs gap-2">
                  <button
                    onClick={() => {
                      setActiveFeedbackStudent(student);
                      setFeedbackNote('');
                      setFeedbackSuccess(false);
                    }}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 hover:border-[#1F4E79] text-slate-700 dark:text-slate-200 font-bold text-[11px] flex items-center gap-1 hover:bg-white dark:hover:bg-slate-800 cursor-pointer transition-colors"
                  >
                    <Award className="w-3.5 h-3.5 text-[#F28C28]" />
                    <span>Endorse Skills</span>
                  </button>

                  {isInvited ? (
                    <span className="font-bold text-[#2E8B57] dark:text-emerald-400 flex items-center gap-1 text-[11px]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Interview Sent</span>
                    </span>
                  ) : (
                    <button
                      onClick={() => handleInvite(student.id)}
                      className="px-3 py-1.5 rounded-lg bg-[#1F4E79] hover:bg-[#143552] text-white font-bold text-xs flex items-center gap-1 transition-colors cursor-pointer shadow-xs"
                    >
                      <Send className="w-3 h-3" />
                      <span>Invite</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mentor Feedback & Endorsement Modal */}
      {activeFeedbackStudent && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
          <div className="bg-white dark:bg-[#0D1836] rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-[#1E2D52] relative animate-in fade-in zoom-in-95 duration-200 transition-colors">
            <button
              onClick={() => setActiveFeedbackStudent(null)}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-3">
              <Award className="w-5 h-5 text-[#F28C28]" />
              <h3 className="font-black text-base text-slate-900 dark:text-white">
                Endorse Competencies for {activeFeedbackStudent.name}
              </h3>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Your verified endorsement will be stamped onto this candidate's profile and stored permanently.
            </p>

            {feedbackSuccess ? (
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl border border-emerald-200 dark:border-emerald-800 text-center space-y-2 py-6">
                <CheckCircle2 className="w-10 h-10 text-[#2E8B57] dark:text-emerald-400 mx-auto" />
                <h4 className="font-bold text-slate-900 dark:text-white text-sm">Feedback & Endorsement Stamped!</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Candidate's SkillSetu profile has been updated with your verified industry endorsement.
                </p>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addMentorFeedback({
                    studentId: activeFeedbackStudent.id,
                    studentName: activeFeedbackStudent.name,
                    mentorName: 'Vikram Deshmukh',
                    company: 'Tata AutoComp Systems Ltd',
                    role: 'Lead Automation Engineer',
                    notes: feedbackNote || 'Verified strong practical discipline during technical interview.',
                    endorsedSkills: endorsedSkillInput.split(',').map((s) => s.trim()).filter(Boolean),
                    rating: mentorRating,
                  });
                  setFeedbackSuccess(true);
                  setTimeout(() => {
                    setActiveFeedbackStudent(null);
                    setFeedbackSuccess(false);
                  }, 1800);
                }}
                className="space-y-4 text-xs"
              >
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
                    Endorsed Technical Skills (comma separated)
                  </label>
                  <input
                    type="text"
                    required
                    value={endorsedSkillInput}
                    onChange={(e) => setEndorsedSkillInput(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-[#1E2D52] bg-white dark:bg-[#121E3D] text-slate-900 dark:text-white"
                    placeholder="Wiring & Earthing, Industrial Electrical Safety & PPE"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
                    Mentor Rating & Recommendation
                  </label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setMentorRating(star)}
                        className={`p-1.5 rounded-lg cursor-pointer ${
                          star <= mentorRating ? 'text-[#F28C28]' : 'text-slate-300 dark:text-slate-600'
                        }`}
                      >
                        <Star className="w-5 h-5 fill-current" />
                      </button>
                    ))}
                    <span className="text-slate-500 dark:text-slate-400 font-bold ml-1">{mentorRating} / 5 Stars</span>
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
                    Practical Evaluation Notes
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={feedbackNote}
                    onChange={(e) => setFeedbackNote(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-[#1E2D52] bg-white dark:bg-[#121E3D] text-slate-900 dark:text-white"
                    placeholder="Candidate demonstrated clean circuit reading, safety compliance, and good problem solving..."
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveFeedbackStudent(null)}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-bold text-slate-600 dark:text-slate-300 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#1F4E79] hover:bg-[#143552] text-white font-bold cursor-pointer shadow-xs"
                  >
                    Save & Endorse
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
