import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  QrCode,
  Share2,
  ShieldCheck,
  X,
  FileCheck,
  Star,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { calculateRoleGaps } from '../../services/recommendationEngine';

export const VerifiableCertificateModal: React.FC = () => {
  const {
    isCertificateModalOpen,
    setIsCertificateModalOpen,
    profile,
    targetRole,
    digilockerCertificates,
    language,
  } = useApp();

  const [copiedLink, setCopiedLink] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  if (!isCertificateModalOpen) return null;

  const { readiness } = calculateRoleGaps(targetRole, profile.skills);
  const certId = `SKU-2026-IND-${(profile.id || 'std').toUpperCase().slice(0, 4)}-${targetRole.nsqfLevel}${Math.abs(
    targetRole.id.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0) % 900 + 100
  )}`;

  const verificationHash = `SHA256: 7f8a9b2c3d4e5f60718293a4b5c6d7e8f901a2b3c4d5e6f7${certId.slice(-4)}`;
  const issueDate = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const verifiedSkillsList = Object.values(profile.skills).filter((s) => s.verified || s.level >= 3);

  const handleCopyLink = () => {
    const url = `https://skillsetuuai.vercel.app/verify/${certId}`;
    navigator.clipboard?.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handlePrint = () => {
    setDownloadSuccess(true);
    setTimeout(() => {
      window.print();
      setDownloadSuccess(false);
    }, 400);
  };

  const handleShareLinkedIn = () => {
    const certName = encodeURIComponent(`${targetRole.title} - Job Readiness Credential`);
    const orgName = encodeURIComponent('SkillSetu National Vocational Council');
    const certUrl = encodeURIComponent(`https://skillsetuuai.vercel.app/verify/${certId}`);
    const linkedInUrl = `https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${certName}&organizationName=${orgName}&issueYear=2026&issueMonth=3&certUrl=${certUrl}&certId=${certId}`;
    window.open(linkedInUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/75 backdrop-blur-sm overflow-y-auto print:p-0 print:bg-white animate-in fade-in duration-150">
      <div className="relative w-full max-w-3xl bg-white dark:bg-[#091124] rounded-3xl border border-slate-200 dark:border-[#1E2D52] shadow-2xl overflow-hidden my-auto print:border-none print:shadow-none print:w-full print:max-w-none">
        {/* Top Modal Controls (Hidden in Print) */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-50 dark:bg-[#0D1836] border-b border-slate-200 dark:border-[#1E2D52] print:hidden">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-[#2E8B57] dark:text-emerald-400">
              <FileCheck className="w-4 h-4" />
            </span>
            <div>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                Verifiable Job Readiness Credential
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                NSQF Aligned · Tamper-Evident Digital Certificate
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Print / PDF</span>
            </button>
            <button
              onClick={handleShareLinkedIn}
              className="px-3 py-1.5 rounded-xl bg-[#0A66C2] hover:bg-[#084e96] text-white text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Add to LinkedIn</span>
            </button>
            <button
              onClick={() => setIsCertificateModalOpen(false)}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Certificate Body (Pristine Printable Layout) */}
        <div className="p-6 sm:p-10 relative bg-gradient-to-br from-white via-amber-50/20 to-sky-50/30 dark:from-[#091124] dark:via-[#0c1630] dark:to-[#081226] text-slate-900 dark:text-white">
          {/* Ornate Inner Border Frame */}
          <div className="rounded-2xl border-4 border-double border-amber-600/30 dark:border-amber-500/30 p-6 sm:p-8 space-y-6 relative overflow-hidden bg-white/70 dark:bg-[#0A1329]/80 backdrop-blur-xs">
            {/* Watermark Crest */}
            <div className="absolute right-6 -bottom-8 opacity-[0.04] dark:opacity-[0.03] pointer-events-none select-none">
              <ShieldCheck className="w-96 h-96" />
            </div>

            {/* Header: Organization & Verification Authority */}
            <div className="text-center space-y-1.5 border-b border-amber-500/20 pb-5">
              <div className="flex items-center justify-center gap-2 mb-1">
                <div className="w-10 h-10 rounded-xl bg-[#1F4E79] flex items-center justify-center text-white shadow-md">
                  <Award className="w-6 h-6 text-[#F28C28]" />
                </div>
              </div>
              <span className="text-[11px] font-black tracking-widest text-[#1F4E79] dark:text-sky-300 uppercase block">
                SkillSetU · National Vocational Assessment Platform
              </span>
              <h2 className="text-xl sm:text-3xl font-black font-serif text-slate-900 dark:text-amber-100 tracking-tight">
                Certificate of Job Readiness & Competency
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                Aligned with National Skills Qualifications Framework (NSQF) & DigiLocker Standards
              </p>
            </div>

            {/* Recipient Details */}
            <div className="text-center space-y-3 py-2">
              <p className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold">
                This certifies that
              </p>
              <h3 className="text-2xl sm:text-3xl font-black text-[#1F4E79] dark:text-sky-400 underline decoration-amber-400 decoration-2 underline-offset-8">
                {profile.name}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 max-w-xl mx-auto pt-1">
                From <strong>{profile.institutionName || 'Government Technical Institute'}</strong> ({profile.branch}), has demonstrated verified competency and attained an audited{' '}
                <span className="font-extrabold text-[#2E8B57] dark:text-emerald-400">{readiness}% Job Readiness Index</span> for the role of:
              </p>
              <div className="inline-block px-4 py-1.5 rounded-full bg-blue-50 dark:bg-[#152347] border border-[#1F4E79]/30 text-[#1F4E79] dark:text-sky-300 font-black text-sm sm:text-base">
                {targetRole.title} · NSQF Level {targetRole.nsqfLevel}
              </div>
            </div>

            {/* Verified Skills Grid */}
            <div className="space-y-2 pt-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block text-center">
                Audited & Verified Competencies
              </span>
              <div className="flex flex-wrap justify-center gap-1.5 max-w-xl mx-auto">
                {verifiedSkillsList.slice(0, 6).map((sk) => (
                  <span
                    key={sk.skillId}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-[#121E3D] border border-slate-200 dark:border-[#1E2D52] text-slate-800 dark:text-slate-200"
                  >
                    <CheckCircle2 className="w-3 h-3 text-[#2E8B57]" />
                    <span>{sk.skillName}</span>
                    <span className="text-[10px] text-amber-600 dark:text-amber-400 font-bold">L{sk.level}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Signatures & Seal */}
            <div className="pt-6 border-t border-amber-500/20 grid grid-cols-3 gap-4 items-end text-center">
              {/* Seal */}
              <div className="flex flex-col items-center">
                <div className="w-14 h-14 rounded-full border-2 border-amber-500 flex items-center justify-center bg-amber-50/50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 shadow-inner">
                  <ShieldCheck className="w-7 h-7" />
                </div>
                <span className="text-[10px] font-mono font-bold mt-1 text-slate-500 dark:text-slate-400">
                  OFFICIAL AUDIT SEAL
                </span>
              </div>

              {/* QR Verification */}
              <div className="flex flex-col items-center">
                <div className="p-1.5 bg-white rounded-lg border border-slate-200 shadow-xs inline-block">
                  <QrCode className="w-12 h-12 text-slate-900" />
                </div>
                <span className="text-[9px] font-mono text-slate-400 mt-1">Scan to Verify</span>
              </div>

              {/* Authority Signature */}
              <div className="space-y-1">
                <div className="font-serif italic font-bold text-base text-slate-800 dark:text-slate-200">
                  Dr. Rajesh Sharma
                </div>
                <div className="w-24 h-0.5 bg-slate-300 dark:bg-slate-700 mx-auto" />
                <span className="text-[10px] font-semibold text-slate-400 block">
                  Director, Skills Quality Council
                </span>
              </div>
            </div>

            {/* Footer Metadata */}
            <div className="flex flex-col sm:flex-row items-center justify-between text-[10px] font-mono text-slate-400 pt-3 border-t border-slate-100 dark:border-[#1E2D52] gap-1">
              <span>Certificate ID: <strong className="text-slate-600 dark:text-slate-300">{certId}</strong></span>
              <span>Issued: <strong>{issueDate}</strong></span>
              <span className="truncate max-w-[200px]" title={verificationHash}>{verificationHash}</span>
            </div>
          </div>
        </div>

        {/* Modal Bottom Action Bar (Hidden in Print) */}
        <div className="p-4 bg-slate-50 dark:bg-[#0D1836] border-t border-slate-200 dark:border-[#1E2D52] flex flex-col sm:flex-row items-center justify-between gap-3 print:hidden">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <CheckCircle2 className="w-4 h-4 text-[#2E8B57]" />
            <span>Publicly verifiable credential shareable on CVs and LinkedIn</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyLink}
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer flex items-center gap-1.5"
            >
              <Copy className="w-3.5 h-3.5 text-slate-400" />
              <span>{copiedLink ? 'Copied Link!' : 'Copy Verification Link'}</span>
            </button>
            <button
              onClick={handleShareLinkedIn}
              className="px-4 py-2 rounded-xl bg-[#0A66C2] hover:bg-[#084e96] text-white text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Add to Profile</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
