import { initializeApp, getApps } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  getDocFromServer,
  getCountFromServer,
  query,
  orderBy,
  limit,
  increment,
  serverTimestamp,
  Firestore,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  StudentProfile,
  AssessmentRecord,
  DigiLockerCertificate,
  MentorFeedbackRecord,
} from '../types';

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const db: Firestore = firebaseConfig.firestoreDatabaseId
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
  : getFirestore(app);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export const FIREBASE_CONSOLE_DATA_URL = `https://console.firebase.google.com/project/${firebaseConfig.projectId}/firestore/databases/${firebaseConfig.firestoreDatabaseId}/data`;

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Connection test on boot in browser runtime
async function testConnection() {
  if (typeof window === 'undefined') return;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export type TrafficMetricKey =
  | 'visits'
  | 'dashboardViews'
  | 'aiQueries'
  | 'quizCompletions'
  | 'certificateVerifications';

export interface DailyTrafficRow {
  date: string;
  visits: number;
  dashboardViews: number;
  aiQueries: number;
  quizCompletions: number;
  certificateVerifications: number;
}

export interface LiveTrafficOverview {
  days: DailyTrafficRow[];
  totals: {
    visits: number;
    dashboardViews: number;
    aiQueries: number;
    quizCompletions: number;
    certificateVerifications: number;
  };
  dbCounts: {
    users: number;
    assessments: number;
    certificates: number;
    mentorFeedbacks: number;
  };
  fetchedAt: string;
  isDemoPreview?: boolean;
}

function getUtcDateKey(offsetDays = 0): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - offsetDays);
  return d.toISOString().slice(0, 10);
}

export const TrafficAnalyticsService = {
  // Atomic single-write daily counter (1 compact doc per day, deduplicated per session when requested)
  async trackEvent(metric: TrafficMetricKey, sessionOnceKey?: string): Promise<void> {
    if (typeof window === 'undefined') return;

    const dateKey = getUtcDateKey(0);
    const dedupeKey = sessionOnceKey ? `skillsetu_metric_${sessionOnceKey}_${dateKey}` : null;

    if (dedupeKey) {
      try {
        if (window.sessionStorage.getItem(dedupeKey) === '1') {
          return;
        }
        window.sessionStorage.setItem(dedupeKey, '1');
      } catch {
        // Ignore sessionStorage restrictions
      }
    }

    const docPath = `dailyAnalytics/${dateKey}`;
    try {
      const ref = doc(db, 'dailyAnalytics', dateKey);
      await setDoc(
        ref,
        {
          date: dateKey,
          visits: increment(metric === 'visits' ? 1 : 0),
          dashboardViews: increment(metric === 'dashboardViews' ? 1 : 0),
          aiQueries: increment(metric === 'aiQueries' ? 1 : 0),
          quizCompletions: increment(metric === 'quizCompletions' ? 1 : 0),
          certificateVerifications: increment(metric === 'certificateVerifications' ? 1 : 0),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } catch (error) {
      if (dedupeKey) {
        try {
          window.sessionStorage.removeItem(dedupeKey);
        } catch {
          // Ignore storage cleanup error
        }
      }
      try {
        handleFirestoreError(error, OperationType.WRITE, docPath);
      } catch {
        // Keep background analytics non-blocking for learners
      }
    }
  },

  // Free-tier-friendly bounded query (max 14 daily docs + 4 server-side aggregate counts)
  async fetchLiveOverview(): Promise<LiveTrafficOverview> {
    const analyticsPath = 'dailyAnalytics';
    try {
      const q = query(
        collection(db, analyticsPath),
        orderBy('date', 'desc'),
        limit(14)
      );

      const [daysSnap, usersCount, assessmentsCount, certificatesCount, feedbacksCount] =
        await Promise.all([
          getDocs(q),
          getCountFromServer(collection(db, 'users')),
          getCountFromServer(collection(db, 'assessments')),
          getCountFromServer(collection(db, 'certificates')),
          getCountFromServer(collection(db, 'mentorFeedbacks')),
        ]);

      const days: DailyTrafficRow[] = daysSnap.docs
        .map((snap) => {
          const d = snap.data();
          return {
            date: typeof d.date === 'string' ? d.date : snap.id,
            visits: typeof d.visits === 'number' ? d.visits : 0,
            dashboardViews: typeof d.dashboardViews === 'number' ? d.dashboardViews : 0,
            aiQueries: typeof d.aiQueries === 'number' ? d.aiQueries : 0,
            quizCompletions: typeof d.quizCompletions === 'number' ? d.quizCompletions : 0,
            certificateVerifications:
              typeof d.certificateVerifications === 'number' ? d.certificateVerifications : 0,
          };
        })
        .sort((a, b) => a.date.localeCompare(b.date));

      const totals = days.reduce(
        (acc, day) => ({
          visits: acc.visits + day.visits,
          dashboardViews: acc.dashboardViews + day.dashboardViews,
          aiQueries: acc.aiQueries + day.aiQueries,
          quizCompletions: acc.quizCompletions + day.quizCompletions,
          certificateVerifications:
            acc.certificateVerifications + day.certificateVerifications,
        }),
        {
          visits: 0,
          dashboardViews: 0,
          aiQueries: 0,
          quizCompletions: 0,
          certificateVerifications: 0,
        }
      );

      return {
        days,
        totals,
        dbCounts: {
          users: usersCount.data().count,
          assessments: assessmentsCount.data().count,
          certificates: certificatesCount.data().count,
          mentorFeedbacks: feedbacksCount.data().count,
        },
        fetchedAt: new Date().toISOString(),
        isDemoPreview: false,
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, analyticsPath);
    }
  },
};

// Purely in-memory 7-day sample pitch preview (never writes fake data to real Firestore)
export function generateDemoTrafficOverview(): LiveTrafficOverview {
  const samplePattern = [
    { offset: 6, visits: 42, dashboardViews: 26, aiQueries: 14, quizCompletions: 11, certificateVerifications: 6 },
    { offset: 5, visits: 58, dashboardViews: 34, aiQueries: 19, quizCompletions: 15, certificateVerifications: 8 },
    { offset: 4, visits: 64, dashboardViews: 41, aiQueries: 23, quizCompletions: 18, certificateVerifications: 9 },
    { offset: 3, visits: 79, dashboardViews: 52, aiQueries: 31, quizCompletions: 24, certificateVerifications: 12 },
    { offset: 2, visits: 93, dashboardViews: 61, aiQueries: 38, quizCompletions: 29, certificateVerifications: 15 },
    { offset: 1, visits: 112, dashboardViews: 76, aiQueries: 47, quizCompletions: 35, certificateVerifications: 19 },
    { offset: 0, visits: 128, dashboardViews: 89, aiQueries: 54, quizCompletions: 41, certificateVerifications: 22 },
  ];

  const days: DailyTrafficRow[] = samplePattern.map((item) => ({
    date: getUtcDateKey(item.offset),
    visits: item.visits,
    dashboardViews: item.dashboardViews,
    aiQueries: item.aiQueries,
    quizCompletions: item.quizCompletions,
    certificateVerifications: item.certificateVerifications,
  }));

  const totals = days.reduce(
    (acc, day) => ({
      visits: acc.visits + day.visits,
      dashboardViews: acc.dashboardViews + day.dashboardViews,
      aiQueries: acc.aiQueries + day.aiQueries,
      quizCompletions: acc.quizCompletions + day.quizCompletions,
      certificateVerifications: acc.certificateVerifications + day.certificateVerifications,
    }),
    {
      visits: 0,
      dashboardViews: 0,
      aiQueries: 0,
      quizCompletions: 0,
      certificateVerifications: 0,
    }
  );

  return {
    days,
    totals,
    dbCounts: {
      users: 184,
      assessments: 173,
      certificates: 91,
      mentorFeedbacks: 48,
    },
    fetchedAt: new Date().toISOString(),
    isDemoPreview: true,
  };
}

export const CloudDatabaseService = {
  // Sync Student / User profile to Cloud Firestore
  async saveUserProfile(profile: StudentProfile): Promise<void> {
    if (typeof window === 'undefined') return;
    const rawId = (profile.id || 'default_user').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
    const cleanId = rawId.length > 0 ? rawId : 'default_user';
    const cleanName = (profile.name || '').trim().slice(0, 120) || 'Student';
    const cleanLevel = (profile.educationLevel || 'iti').trim().slice(0, 64) || 'iti';
    const path = `users/${cleanId}`;
    try {
      const userRef = doc(db, 'users', cleanId);
      await setDoc(
        userRef,
        {
          id: cleanId,
          name: cleanName,
          phone: (profile.phone || '').slice(0, 32),
          email: (profile.email || '').slice(0, 160),
          educationLevel: cleanLevel,
          institutionName: (profile.institutionName || '').slice(0, 160),
          branch: (profile.branch || '').slice(0, 120),
          year: (profile.year || '').slice(0, 64),
          interests: Array.isArray(profile.interests) ? profile.interests.slice(0, 20) : [],
          weeklyHours: Math.min(60, Math.max(1, Number(profile.weeklyHours) || 6)),
          targetRoleId: (profile.targetRoleId || 'maintenance_technician').slice(0, 100),
          preferredLanguage: (profile.preferredLanguage || 'en').slice(0, 16),
          skills: profile.skills || {},
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, path);
      } catch {
        // Non-blocking sync
      }
    }
  },

  // Fetch User profile from Cloud Firestore
  async getUserProfile(userId: string): Promise<Partial<StudentProfile> | null> {
    if (typeof window === 'undefined') return null;
    const rawId = userId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
    const cleanId = rawId.length > 0 ? rawId : 'default_user';
    const path = `users/${cleanId}`;
    try {
      const userRef = doc(db, 'users', cleanId);
      const snapshot = await getDoc(userRef);
      if (snapshot.exists()) {
        return snapshot.data() as Partial<StudentProfile>;
      }
      return null;
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.GET, path);
      } catch {
        return null;
      }
    }
  },

  // Record an assessment submission in Cloud Firestore
  async saveAssessment(record: AssessmentRecord): Promise<void> {
    if (typeof window === 'undefined') return;
    const rawId = (record.id || `assess_${Date.now()}`).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
    const cleanId = rawId.length > 0 ? rawId : `assess_${Date.now()}`;
    const safeScore = Math.min(100, Math.max(0, Number(record.score) || 0));
    const path = `assessments/${cleanId}`;
    try {
      const docRef = doc(db, 'assessments', cleanId);
      await setDoc(docRef, {
        ...record,
        id: cleanId,
        cluster: (record.cluster || 'general').slice(0, 100),
        score: safeScore,
        syncedAt: new Date().toISOString(),
      });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, path);
      } catch {
        // Non-blocking sync
      }
    }
  },

  // Record DigiLocker certificate in Cloud Firestore
  async saveCertificate(cert: DigiLockerCertificate): Promise<void> {
    if (typeof window === 'undefined') return;
    const rawId = (cert.id || `cert_${Date.now()}`).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
    const cleanId = rawId.length > 0 ? rawId : `cert_${Date.now()}`;
    const path = `certificates/${cleanId}`;
    try {
      const docRef = doc(db, 'certificates', cleanId);
      await setDoc(docRef, {
        ...cert,
        id: cleanId,
        title: (cert.title || 'Verified Certificate').trim().slice(0, 200) || 'Verified Certificate',
        issuer: (cert.issuer || 'DigiLocker').trim().slice(0, 160) || 'DigiLocker',
        syncedAt: new Date().toISOString(),
      });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, path);
      } catch {
        // Non-blocking sync
      }
    }
  },

  // Record Mentor Feedback in Cloud Firestore
  async saveMentorFeedback(feedback: MentorFeedbackRecord): Promise<void> {
    if (typeof window === 'undefined') return;
    const rawId = (feedback.id || `fb_${Date.now()}`).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
    const cleanId = rawId.length > 0 ? rawId : `fb_${Date.now()}`;
    const path = `mentorFeedbacks/${cleanId}`;
    try {
      const docRef = doc(db, 'mentorFeedbacks', cleanId);
      await setDoc(docRef, {
        ...feedback,
        id: cleanId,
        studentId: (feedback.studentId || 'student').trim().slice(0, 128) || 'student',
        mentorName: (feedback.mentorName || 'Industry Mentor').trim().slice(0, 120) || 'Industry Mentor',
        rating: Math.min(5, Math.max(1, Number(feedback.rating) || 4)),
        notes: (feedback.notes || '').slice(0, 1200),
        endorsedSkills: Array.isArray(feedback.endorsedSkills) ? feedback.endorsedSkills.slice(0, 20) : [],
        syncedAt: new Date().toISOString(),
      });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, path);
      } catch {
        // Non-blocking sync
      }
    }
  },
};
