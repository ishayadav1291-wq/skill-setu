import { initializeApp, getApps } from 'firebase/app';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  getDocFromServer,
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

// Connection test on boot as required by Firestore integration
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firebase client is offline or reconnecting.');
    }
  }
}
testConnection();

export const CloudDatabaseService = {
  // Sync Student / User profile to Cloud Firestore
  async saveUserProfile(profile: StudentProfile): Promise<void> {
    try {
      const cleanId = (profile.id || 'default_user').replace(/[^a-zA-Z0-9_-]/g, '_');
      const userRef = doc(db, 'users', cleanId);
      await setDoc(
        userRef,
        {
          id: cleanId,
          name: profile.name,
          phone: profile.phone || '',
          email: profile.email || '',
          educationLevel: profile.educationLevel,
          institutionName: profile.institutionName || '',
          branch: profile.branch || '',
          year: profile.year || '',
          interests: profile.interests || [],
          weeklyHours: profile.weeklyHours || 6,
          targetRoleId: profile.targetRoleId || 'maintenance_technician',
          preferredLanguage: profile.preferredLanguage || 'en',
          skills: profile.skills || {},
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
    } catch (err) {
      console.warn('[Cloud Database] Failed to sync user profile:', err);
    }
  },

  // Fetch User profile from Cloud Firestore
  async getUserProfile(userId: string): Promise<Partial<StudentProfile> | null> {
    try {
      const cleanId = userId.replace(/[^a-zA-Z0-9_-]/g, '_');
      const userRef = doc(db, 'users', cleanId);
      const snapshot = await getDoc(userRef);
      if (snapshot.exists()) {
        return snapshot.data() as Partial<StudentProfile>;
      }
      return null;
    } catch (err) {
      console.warn('[Cloud Database] Failed to fetch user profile:', err);
      return null;
    }
  },

  // Record an assessment submission in Cloud Firestore
  async saveAssessment(record: AssessmentRecord): Promise<void> {
    try {
      const cleanId = record.id.replace(/[^a-zA-Z0-9_-]/g, '_');
      const docRef = doc(db, 'assessments', cleanId);
      await setDoc(docRef, {
        ...record,
        syncedAt: new Date().toISOString(),
      });
    } catch (err) {
      console.warn('[Cloud Database] Failed to save assessment record:', err);
    }
  },

  // Record DigiLocker certificate in Cloud Firestore
  async saveCertificate(cert: DigiLockerCertificate): Promise<void> {
    try {
      const cleanId = cert.id.replace(/[^a-zA-Z0-9_-]/g, '_');
      const docRef = doc(db, 'certificates', cleanId);
      await setDoc(docRef, {
        ...cert,
        syncedAt: new Date().toISOString(),
      });
    } catch (err) {
      console.warn('[Cloud Database] Failed to save certificate:', err);
    }
  },

  // Record Mentor Feedback in Cloud Firestore
  async saveMentorFeedback(feedback: MentorFeedbackRecord): Promise<void> {
    try {
      const cleanId = feedback.id.replace(/[^a-zA-Z0-9_-]/g, '_');
      const docRef = doc(db, 'mentorFeedbacks', cleanId);
      await setDoc(docRef, {
        ...feedback,
        syncedAt: new Date().toISOString(),
      });
    } catch (err) {
      console.warn('[Cloud Database] Failed to save mentor feedback:', err);
    }
  },
};
