import React, { useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { TrafficAnalyticsService } from './services/firebase';
import { LoginPage } from './components/auth/LoginPage';
import { TopNavbar } from './components/layout/TopNavbar';
import { BottomNav } from './components/layout/BottomNav';
import { StudentHome } from './components/student/StudentHome';
import { CareerLadderView } from './components/student/CareerLadderView';
import { CareerMatchesView } from './components/student/CareerMatchesView';
import { SkillGapReportView } from './components/student/SkillGapReportView';
import { LearningPathwayView } from './components/student/LearningPathwayView';
import { SkillProfileView } from './components/student/SkillProfileView';
import { OpportunitiesView } from './components/student/OpportunitiesView';
import { AIMentorChatView } from './components/student/AIMentorChatView';
import { SkillAssessmentModal } from './components/student/SkillAssessmentModal';
import { DigiLockerModal } from './components/student/DigiLockerModal';
import { VerifiableCertificateModal } from './components/student/VerifiableCertificateModal';
import { OnboardingWizard } from './components/student/OnboardingWizard';
import { InstitutionDashboard } from './components/institution/InstitutionDashboard';
import { MentorPortal } from './components/mentor/MentorPortal';
import { AdminCalibrationView } from './components/admin/AdminCalibrationView';
import { PmkvyDashboardView } from './components/pmkvy/PmkvyDashboardView';

const MainContent: React.FC = () => {
  const { isAuthenticated, role, activeView } = useApp();

  // Track 1 visit per browser session in free-tier daily Firestore summary
  useEffect(() => {
    void TrafficAnalyticsService.trackEvent('visits', 'site_visit');
  }, []);

  // Track 1 Dashboard view per browser session when Dashboard is opened
  useEffect(() => {
    if (isAuthenticated && activeView === 'pmkvy') {
      void TrafficAnalyticsService.trackEvent('dashboardViews', 'dashboard_view');
    }
  }, [isAuthenticated, activeView]);

  // If user is not logged in, start on Login Page
  if (!isAuthenticated) {
    return <LoginPage />;
  }

  // Render role-specific or student view
  const renderView = () => {
    if (activeView === 'pmkvy') return <PmkvyDashboardView />;
    if (role === 'institution') return <InstitutionDashboard />;
    if (role === 'mentor') return <MentorPortal />;
    if (role === 'admin') return <AdminCalibrationView />;

    // Student Views
    switch (activeView) {
      case 'ladder':
        return <CareerLadderView />;
      case 'matches':
        return <CareerMatchesView />;
      case 'gaps':
        return <SkillGapReportView />;
      case 'pathway':
        return <LearningPathwayView />;
      case 'profile':
        return <SkillProfileView />;
      case 'opportunities':
        return <OpportunitiesView />;
      case 'chat':
        return <AIMentorChatView />;
      case 'home':
      default:
        return <StudentHome />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FC] dark:bg-[#070D1E] text-slate-900 dark:text-slate-100 transition-colors duration-150">
      <TopNavbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-5 pb-24 lg:pb-12">
        {renderView()}
      </main>

      <BottomNav />

      {/* Global Modals */}
      <SkillAssessmentModal />
      <DigiLockerModal />
      <VerifiableCertificateModal />
      <OnboardingWizard />
    </div>
  );
};

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: unknown) {
    return {
      hasError: true,
      message: error instanceof Error ? error.message : 'An unexpected display error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F7F9FC] dark:bg-[#070D1E] p-6">
          <div className="max-w-md w-full bg-white dark:bg-[#0D1836] border border-slate-200 dark:border-[#1E2D52] rounded-2xl p-6 text-center space-y-3 shadow-xs">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Something went wrong
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 break-words">
              {this.state.message}
            </p>
            <button
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="px-4 py-2 rounded-xl bg-[#1F4E79] hover:bg-[#143552] text-white text-xs font-semibold cursor-pointer"
            >
              Try Again
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <AppErrorBoundary>
      <AppProvider>
        <MainContent />
      </AppProvider>
    </AppErrorBoundary>
  );
}
