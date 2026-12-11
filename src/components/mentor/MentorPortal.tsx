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
  Search,
  Filter,
  Download,
  BookmarkCheck,
  Bookmark,
  ExternalLink,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { COHORT_STUDENTS_LIST, CohortStudentSummary } from '../../data/seedProfiles';
import { useApp } from '../../context/AppContext';

export const MentorPortal: React.FC = () => {
  const { addMentorFeedback, setIsCertificateModalOpen } = useApp();

  const [activeTab, setActiveTab] = useState<'candidates' | 'shortlisted' | 'post'>('candidates');
  const [searchQuery, setSearchQuery] = useState('');
  const [streamFilter, setStreamFilter] = useState<string>('all');
  const [minReadiness, setMinReadiness] = useState<number>(0);
  const [onlyVerified, setOnlyVerified] = useState(false);

  const [shortlistedIds, setShortlistedIds] = useState<string[]>(['st_05', 'st_08']);
  const [invitedStudentIds, setInvitedStudentIds] = useState<string[]>([]);
  const [activeFeedbackStudent, setActiveFeedbackStudent] = useState<CohortStudentSummary | null>(null);
  const [feedbackNote, setFeedbackNote] = useState('');
  const [endorsedSkillInput, setEndorsedSkillInput] = useState('Full Stack Web Architecture, REST API Design, Electrical Safety');
  const [mentorRating, setMentorRating] = useState(5);
  const [feedbackSuccess, setFeedbackSuccess] = useState(false);

  const [postedSuccess, setPostedSuccess] = useState(false);
  const [newPosting, setNewPosting] = useState({
    title: 'Full Stack Web Developer Trainee',
    company: 'Infosys / Persistent Systems',
    stream: 'IT & Software',
    type: 'Full-Time Job',
    location: 'Hinjawadi, Pune',
    stipend: '₹35,000 / month',
    requiredSkills: 'React, Node.js, REST APIs, SQL Databases',
  });

  const toggleShortlist = (studentId: string) => {
    setShortlistedIds((prev) =>
      prev.includes(studentId) ? prev.filter((id) => id !== studentId) : [...prev, studentId]
    );
  };

  const handleInvite = (studentId: string) => {
    setInvitedStudentIds((prev) => [...prev, studentId]);
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    setPostedSuccess(true);
    setTimeout(() => {
      setActiveTab('candidates');
      setPostedSuccess(false);
    }, 2000);
  };

  // Filter candidates
  const filteredCandidates = COHORT_STUDENTS_LIST.filter((student) => {
    const matchesSearch =
      student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.branch.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.targetRole.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStream =
      streamFilter === 'all' ||
      (streamFilter === 'software' && (student.branch.includes('IT') || student.branch.includes('Computer'))) ||
      (streamFilter === 'electrical' && student.branch.includes('Electrical')) ||
      (streamFilter === 'mechanical' && student.branch.includes('Mechanical'));

    const matchesReadiness = student.readiness >= minReadiness;
    const matchesVerified = !onlyVerified || student.readiness >= 65;

    return matchesSearch && matchesStream && matchesReadiness && matchesVerified;
  });

  const shortlistedCandidates = COHORT_STUDENTS_LIST.filter((s) => shortlistedIds.includes(s.id));

  const handleExportCSV = () => {
    const listToExport = shortlistedCandidates.length > 0 ? shortlistedCandidates : filteredCandidates;
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      'ID,Name,Branch,Education,Target Role,Readiness Score,Status\n' +
      listToExport
        .map(
          (s) =>
            `"${s.id}","${s.name}","${s.branch}","${s.education}","${s.targetRole}","${s.readiness}%","${s.status}"`
        )
        .join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `SkillSetU_Vetted_Talent_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-200">
      {/* Recruiter Header Banner */}
      <div className="bg-white dark:bg-[#0D1836] rounded-3xl p-6 border border-slate-200 dark:border-[#1E2D52] shadow-xs transition-colors">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 dark:bg-[#1E2E54] text-[#1F4E79] dark:text-sky-300 text-xs font-bold mb-2">
              <Briefcase className="w-3.5 h-3.5 text-[#F28C28]" />
              <span>Direct Employer & Recruiter Talent Portal</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
              Instant Vetted Talent Discovery
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
              Discover, filter, and hire candidates verified through faculty-administered diagnostic tests and DigiLocker trade credentials. Zero recruiter sign-up friction.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start md:self-center">
            <button
              onClick={handleExportCSV}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
              title="Download candidate shortlist as CSV"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Export CSV</span>
            </button>
            <button
              onClick={() => setActiveTab(activeTab === 'post' ? 'candidates' : 'post')}
              className="px-4 py-2.5 rounded-xl bg-[#1F4E79] hover:bg-[#143552] text-white font-bold text-xs flex items-center gap-2 transition-all shadow-xs cursor-pointer"
            >
              <PlusCircle className="w-4 h-4 text-[#F28C28]" />
              <span>{activeTab === 'post' ? 'Browse Talent' : 'Post New Opening'}</span>
            </button>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 mt-6 pt-4 border-t border-slate-100 dark:border-[#1E2D52]">
          <button
            onClick={() => setActiveTab('candidates')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'candidates'
                ? 'bg-[#1F4E79] text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>All Candidates ({COHORT_STUDENTS_LIST.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('shortlisted')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'shortlisted'
                ? 'bg-[#1F4E79] text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <BookmarkCheck className="w-3.5 h-3.5 text-[#F28C28]" />
            <span>Shortlisted ({shortlistedIds.length})</span>
          </button>
        </div>
      </div>

      {/* TAB 1: Candidates Directory & Filtering */}
      {activeTab === 'candidates' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="bg-white dark:bg-[#0D1836] rounded-2xl p-4 border border-slate-200 dark:border-[#1E2D52] shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-1 items-center gap-2 min-w-[240px]">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Search by student name, branch, or target role..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-[#1E2D52] bg-slate-50 dark:bg-[#121E3D] text-xs text-slate-900 dark:text-white focus:outline-hidden"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {/* Stream Filter */}
              <select
                value={streamFilter}
                onChange={(e) => setStreamFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-[#1E2D52] bg-slate-50 dark:bg-[#121E3D] text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <option value="all">All Disciplines</option>
                <option value="software">Web & Software (React, Node, DSA)</option>
                <option value="electrical">Electrical & Automation</option>
                <option value="mechanical">Manufacturing & CAD</option>
              </select>

              {/* Minimum Readiness Filter */}
              <select
                value={minReadiness}
                onChange={(e) => setMinReadiness(Number(e.target.value))}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-[#1E2D52] bg-slate-50 dark:bg-[#121E3D] text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <option value={0}>Any Readiness</option>
                <option value={60}>60%+ Readiness</option>
                <option value={75}>75%+ High Match</option>
                <option value={85}>85%+ Top Talent</option>
              </select>

              {/* Verified Only Toggle */}
              <button
                onClick={() => setOnlyVerified(!onlyVerified)}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border ${
                  onlyVerified
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-[#2E8B57] dark:text-emerald-400 border-emerald-300 dark:border-emerald-800'
                    : 'bg-slate-50 dark:bg-[#121E3D] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-[#1E2D52]'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Verified Credentials</span>
              </button>
            </div>
          </div>

          {/* Candidates Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredCandidates.map((student) => {
              const isShortlisted = shortlistedIds.includes(student.id);
              const isInvited = invitedStudentIds.includes(student.id);

              return (
                <div
                  key={student.id}
                  className={`p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                    isShortlisted
                      ? 'bg-blue-50/30 dark:bg-[#122247] border-[#1F4E79] dark:border-sky-500 shadow-sm'
                      : 'bg-white dark:bg-[#0D1836] border-slate-200 dark:border-[#1E2D52] hover:border-slate-300'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h4 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
                            {student.name}
                          </h4>
                          <span className="p-0.5 rounded-full text-[#2E8B57]" title="Verified Student Profile">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {student.education} · {student.branch}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs font-black px-2.5 py-1 rounded-full ${
                            student.readiness >= 75
                              ? 'bg-emerald-100 dark:bg-emerald-950 text-[#2E8B57] dark:text-emerald-400'
                              : 'bg-blue-100 dark:bg-[#1E2E54] text-[#1F4E79] dark:text-sky-300'
                          }`}
                        >
                          {student.readiness}% Fit
                        </span>
                        <button
                          onClick={() => toggleShortlist(student.id)}
                          className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                            isShortlisted
                              ? 'bg-amber-100 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700 text-[#F28C28]'
                              : 'border-slate-200 dark:border-slate-700 text-slate-400 hover:text-slate-700 dark:hover:text-white'
                          }`}
                          title={isShortlisted ? 'Remove from shortlist' : 'Shortlist candidate'}
                        >
                          {isShortlisted ? (
                            <BookmarkCheck className="w-4 h-4 fill-current" />
                          ) : (
                            <Bookmark className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="text-xs text-slate-600 dark:text-slate-300 pt-1">
                      Target Role: <strong className="text-slate-900 dark:text-white">{student.targetRole}</strong>
                    </div>

                    <div className="bg-slate-50 dark:bg-[#121E3D] rounded-xl p-2.5 text-[11px] text-slate-500 dark:text-slate-400 space-y-1 border border-slate-100 dark:border-[#1E2D52]">
                      <div className="flex items-center justify-between">
                        <span>Current Learning Focus:</span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">{student.topGap}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Activity Status:</span>
                        <span className="text-[#2E8B57] font-bold">{student.status} ({student.lastActivity})</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-[#1E2D52] flex items-center justify-between gap-2">
                    <button
                      onClick={() => {
                        setActiveFeedbackStudent(student);
                        setFeedbackNote('');
                        setFeedbackSuccess(false);
                      }}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-[#1F4E79] text-slate-700 dark:text-slate-200 font-bold text-xs flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <Award className="w-3.5 h-3.5 text-[#F28C28]" />
                      <span>Endorse</span>
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setIsCertificateModalOpen(true)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer flex items-center gap-1"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>Verify Credential</span>
                      </button>

                      {isInvited ? (
                        <span className="font-bold text-[#2E8B57] dark:text-emerald-400 flex items-center gap-1 text-xs">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Interview Sent</span>
                        </span>
                      ) : (
                        <button
                          onClick={() => handleInvite(student.id)}
                          className="px-3 py-1.5 rounded-lg bg-[#1F4E79] hover:bg-[#143552] text-white font-bold text-xs flex items-center gap-1 transition-colors cursor-pointer shadow-xs"
                        >
                          <Send className="w-3 h-3 text-[#F28C28]" />
                          <span>Invite</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredCandidates.length === 0 && (
            <div className="p-12 text-center bg-white dark:bg-[#0D1836] rounded-2xl border border-slate-200 dark:border-[#1E2D52] space-y-2">
              <Users className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
              <h4 className="font-bold text-sm text-slate-700 dark:text-slate-300">No candidates match your criteria</h4>
              <p className="text-xs text-slate-400">Try loosening your readiness threshold or clearing filters.</p>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Shortlisted Candidates */}
      {activeTab === 'shortlisted' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-[#0D1836] rounded-2xl p-5 border border-slate-200 dark:border-[#1E2D52] shadow-xs flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                Shortlisted Candidates ({shortlistedCandidates.length})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Vetted talent queued for interview scheduling and offer rollouts.
              </p>
            </div>

            <button
              onClick={handleExportCSV}
              className="px-4 py-2 bg-[#2E8B57] hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Shortlist CSV</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {shortlistedCandidates.map((student) => (
              <div
                key={student.id}
                className="p-5 rounded-2xl border border-[#1F4E79] dark:border-sky-500 bg-white dark:bg-[#0D1836] shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-extrabold text-base text-slate-900 dark:text-white">{student.name}</h4>
                    <span className="text-xs font-bold text-[#2E8B57] bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded-full">
                      {student.readiness}% Fit
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {student.education} · {student.branch} · Target: {student.targetRole}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-[#1E2D52] flex items-center justify-between">
                  <button
                    onClick={() => toggleShortlist(student.id)}
                    className="text-xs text-rose-500 hover:underline font-semibold cursor-pointer"
                  >
                    Remove from Shortlist
                  </button>

                  <button
                    onClick={() => handleInvite(student.id)}
                    className="px-3.5 py-1.5 rounded-lg bg-[#1F4E79] hover:bg-[#143552] text-white font-bold text-xs flex items-center gap-1 cursor-pointer"
                  >
                    <Send className="w-3 h-3 text-[#F28C28]" />
                    <span>Send Interview Call</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Post Opening Form */}
      {activeTab === 'post' && (
        <form
          onSubmit={handleCreatePost}
          className="bg-white dark:bg-[#0D1836] rounded-2xl p-6 border border-blue-200 dark:border-[#1E2D52] shadow-sm space-y-4 animate-in fade-in duration-200 transition-colors max-w-3xl mx-auto"
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#1E2D52]">
            <div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                Create Direct Opportunity Opening
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Opening will be algorithmically recommended to matched candidates based on verified scores.
              </p>
            </div>
            <span className="text-xs text-slate-400 dark:text-slate-500">Recruiter Fast-Track</span>
          </div>

          {postedSuccess ? (
            <div className="p-8 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-2xl text-center space-y-2">
              <CheckCircle2 className="w-10 h-10 text-[#2E8B57] dark:text-emerald-400 mx-auto" />
              <h4 className="font-bold text-slate-800 dark:text-white text-base">Opening Published to Talent Feed!</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                Qualified students with matching verified competencies will see this role in their Opportunity Feed.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">Role / Job Title</label>
                <input
                  type="text"
                  required
                  value={newPosting.title}
                  onChange={(e) => setNewPosting({ ...newPosting, title: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-[#1E2D52] bg-white dark:bg-[#121E3D] text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">Company / Organization</label>
                <input
                  type="text"
                  required
                  value={newPosting.company}
                  onChange={(e) => setNewPosting({ ...newPosting, company: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-[#1E2D52] bg-white dark:bg-[#121E3D] text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">Location / Work Mode</label>
                <input
                  type="text"
                  required
                  value={newPosting.location}
                  onChange={(e) => setNewPosting({ ...newPosting, location: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-[#1E2D52] bg-white dark:bg-[#121E3D] text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">Monthly Compensation / Stipend</label>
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
                  onClick={() => setActiveTab('candidates')}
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

      {/* Endorse Modal */}
      {activeFeedbackStudent && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
          <div className="bg-white dark:bg-[#0D1836] rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-[#1E2D52] relative animate-in fade-in zoom-in-95 duration-150 transition-colors">
            <button
              onClick={() => setActiveFeedbackStudent(null)}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-2">
              <Award className="w-5 h-5 text-[#F28C28]" />
              <h3 className="font-black text-base text-slate-900 dark:text-white">
                Industry Endorsement for {activeFeedbackStudent.name}
              </h3>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Your verified endorsement will be stamped onto this candidate's profile and permanently stored.
            </p>

            {feedbackSuccess ? (
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl border border-emerald-200 dark:border-emerald-800 text-center space-y-2 py-6">
                <CheckCircle2 className="w-10 h-10 text-[#2E8B57] dark:text-emerald-400 mx-auto" />
                <h4 className="font-bold text-slate-900 dark:text-white text-sm">Feedback Stamped!</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Candidate's SkillSetu record updated with verified industry endorsement.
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
                    notes: feedbackNote || 'Verified strong discipline and practical competence during technical evaluation.',
                    endorsedSkills: endorsedSkillInput.split(',').map((s) => s.trim()).filter(Boolean),
                    rating: mentorRating,
                  });
                  setFeedbackSuccess(true);
                  setTimeout(() => {
                    setActiveFeedbackStudent(null);
                    setFeedbackSuccess(false);
                  }, 1500);
                }}
                className="space-y-4 text-xs"
              >
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
                    Endorsed Competencies (comma separated)
                  </label>
                  <input
                    type="text"
                    required
                    value={endorsedSkillInput}
                    onChange={(e) => setEndorsedSkillInput(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-[#1E2D52] bg-white dark:bg-[#121E3D] text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
                    Evaluation Rating
                  </label>
                  <div className="flex items-center gap-1.5">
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
                    <span className="text-slate-500 dark:text-slate-400 font-bold ml-2">{mentorRating} / 5 Stars</span>
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
                    Evaluation Notes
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
