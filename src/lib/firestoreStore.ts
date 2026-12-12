import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  INITIAL_ASSIGNMENTS,
  INITIAL_ATTENDANCE,
  INITIAL_GOALS,
  INITIAL_MOCK_TESTS,
  INITIAL_NOTES,
  INITIAL_PLANNER_EVENTS,
  INITIAL_PRACTICE_QUESTIONS,
  INITIAL_PRACTICE_SETS,
  INITIAL_PROFILE,
  INITIAL_RESULT,
  INITIAL_SETTINGS,
  INITIAL_CHAT_MESSAGES,
} from '../data/initialData';
import {
  AppSettings,
  AssignmentItem,
  AssignmentStatus,
  AttendanceSubject,
  ChatMessage,
  MockTestItem,
  NoteDocument,
  PlannerEvent,
  PracticeQuestion,
  PracticeSetSummary,
  ResultSnapshot,
  StudentProfile,
  StudyGoal,
} from '../types';
import { db } from './firebase';
import { handleFirestoreError, OperationType } from './firestoreErrors';
import {
  sanitizeAssignmentPayload,
  sanitizeChatMessagePayload,
  sanitizeGoalPayload,
  sanitizeId,
  sanitizeLeaderboardPayload,
  sanitizeMockTestPayload,
  sanitizeNotePayload,
  sanitizePlannerEventPayload,
  sanitizePracticeSetPayload,
  sanitizeProfilePayload,
  sanitizeWorkspaceSummaryPayload,
} from './firestoreValidation';

export interface CloudLeaderboardItem {
  id: string;
  displayName: string;
  academicTag: string;
  xp: number;
  streakDays: number;
}

export interface LoadedCloudWorkspace {
  profile: StudentProfile;
  attendance: AttendanceSubject[];
  assignments: AssignmentItem[];
  plannerEvents: PlannerEvent[];
  goals: StudyGoal[];
  notes: NoteDocument[];
  activeNoteId: string;
  practiceSets: PracticeSetSummary[];
  activePracticeQuestions: PracticeQuestion[];
  activePracticeTitle: string;
  mockTests: MockTestItem[];
  latestResult: ResultSnapshot;
  chatMessages: ChatMessage[];
  settings: AppSettings;
  questionsSolved: number;
  overallAccuracy: number;
  streakDays: number;
  xp: number;
}

export async function ensureAndLoadWorkspace(user: User): Promise<LoadedCloudWorkspace> {
  const uid = sanitizeId(user.uid);
  const userPath = `users/${uid}`;
  const summaryPath = `users/${uid}/workspace/summary`;

  let userSnap;
  try {
    userSnap = await getDoc(doc(db, 'users', uid));
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, userPath);
  }

  if (!userSnap.exists()) {
    const starterProfile: StudentProfile = {
      name: user.displayName || INITIAL_PROFILE.name,
      email: user.email || INITIAL_PROFILE.email,
      branch: INITIAL_PROFILE.branch,
      semester: INITIAL_PROFILE.semester,
      rollNumber: INITIAL_PROFILE.rollNumber,
      avatarUrl: user.photoURL || INITIAL_PROFILE.avatarUrl,
    };

    // Atomic first-time initialization capped at 10 docs (user + summary + leaderboard + 4 assignments + 3 goals)
    const batch = writeBatch(db);
    batch.set(doc(db, 'users', uid), {
      ...sanitizeProfilePayload(uid, starterProfile),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'users', uid, 'workspace', 'summary'), {
      ...sanitizeWorkspaceSummaryPayload(uid, {
        questionsSolved: 1482,
        overallAccuracy: 84.6,
        streakDays: 14,
        xp: 4280,
        activeNoteId: INITIAL_NOTES[0].id,
        activePracticeTitle: 'Graphs & Dijkstra',
        seeded: true,
        settings: INITIAL_SETTINGS,
        attendance: INITIAL_ATTENDANCE,
        latestResult: INITIAL_RESULT,
      }),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'leaderboard', uid), {
      ...sanitizeLeaderboardPayload(uid, starterProfile, 4280, 14),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    INITIAL_ASSIGNMENTS.slice(0, 4).forEach((asg) => {
      const asgId = sanitizeId(asg.id);
      batch.set(doc(db, 'users', uid, 'assignments', asgId), {
        ...sanitizeAssignmentPayload(uid, asg),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    INITIAL_GOALS.slice(0, 3).forEach((goal) => {
      const goalId = sanitizeId(goal.id);
      batch.set(doc(db, 'users', uid, 'goals', goalId), {
        ...sanitizeGoalPayload(uid, goal),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    try {
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, userPath);
    }

    return {
      profile: starterProfile,
      attendance: INITIAL_ATTENDANCE,
      assignments: INITIAL_ASSIGNMENTS,
      plannerEvents: INITIAL_PLANNER_EVENTS,
      goals: INITIAL_GOALS,
      notes: INITIAL_NOTES,
      activeNoteId: INITIAL_NOTES[0].id,
      practiceSets: INITIAL_PRACTICE_SETS,
      activePracticeQuestions: INITIAL_PRACTICE_QUESTIONS,
      activePracticeTitle: 'Graphs & Dijkstra',
      mockTests: INITIAL_MOCK_TESTS,
      latestResult: INITIAL_RESULT,
      chatMessages: INITIAL_CHAT_MESSAGES,
      settings: INITIAL_SETTINGS,
      questionsSolved: 1482,
      overallAccuracy: 84.6,
      streakDays: 14,
      xp: 4280,
    };
  }

  // Existing user: bounded one-time reads across user profile, workspace summary, and subcollections
  const userData = userSnap.data() as StudentProfile;
  let summarySnap;
  try {
    summarySnap = await getDoc(doc(db, 'users', uid, 'workspace', 'summary'));
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, summaryPath);
  }

  const summaryData = summarySnap.exists() ? (summarySnap.data() as Record<string, unknown>) : null;

  const listOwned = async <T>(subcollection: string): Promise<Array<T & { id: string }>> => {
    const path = `users/${uid}/${subcollection}`;
    try {
      const q = query(collection(db, 'users', uid, subcollection), where('ownerId', '==', uid), limit(50));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ ...(d.data() as T), id: d.id }));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  };

  const [assignments, plannerEvents, goals, notes, practiceSets, mockTests, chatMessages] =
    await Promise.all([
      listOwned<AssignmentItem>('assignments'),
      listOwned<PlannerEvent>('plannerEvents'),
      listOwned<StudyGoal>('goals'),
      listOwned<NoteDocument>('notes'),
      listOwned<PracticeSetSummary>('practiceSets'),
      listOwned<MockTestItem>('mockTests'),
      listOwned<ChatMessage>('chatMessages'),
    ]);

  const resolvedNotes = notes.length > 0 ? notes : INITIAL_NOTES;
  const resolvedPracticeSets = practiceSets.length > 0 ? practiceSets : INITIAL_PRACTICE_SETS;
  const resolvedMocks =
    mockTests.length > 0
      ? INITIAL_MOCK_TESTS.map((def) => mockTests.find((m) => m.id === def.id) || def).concat(
          mockTests.filter((m) => !INITIAL_MOCK_TESTS.some((def) => def.id === m.id))
        )
      : INITIAL_MOCK_TESTS;

  return {
    profile: {
      name: userData.name || user.displayName || INITIAL_PROFILE.name,
      email: userData.email || user.email || INITIAL_PROFILE.email,
      branch: userData.branch || INITIAL_PROFILE.branch,
      semester: userData.semester || INITIAL_PROFILE.semester,
      rollNumber: userData.rollNumber || INITIAL_PROFILE.rollNumber,
      avatarUrl: userData.avatarUrl || user.photoURL || INITIAL_PROFILE.avatarUrl,
    },
    attendance: (summaryData?.attendance as AttendanceSubject[]) || INITIAL_ATTENDANCE,
    assignments: assignments.length > 0 ? assignments : INITIAL_ASSIGNMENTS,
    plannerEvents: plannerEvents.length > 0 ? plannerEvents : INITIAL_PLANNER_EVENTS,
    goals: goals.length > 0 ? goals : INITIAL_GOALS,
    notes: resolvedNotes,
    activeNoteId: (summaryData?.activeNoteId as string) || resolvedNotes[0].id,
    practiceSets: resolvedPracticeSets,
    activePracticeQuestions: resolvedPracticeSets[0]?.questions || INITIAL_PRACTICE_QUESTIONS,
    activePracticeTitle: (summaryData?.activePracticeTitle as string) || 'Graphs & Dijkstra',
    mockTests: resolvedMocks,
    latestResult: (summaryData?.latestResult as ResultSnapshot) || INITIAL_RESULT,
    chatMessages: chatMessages.length > 0 ? chatMessages : INITIAL_CHAT_MESSAGES,
    settings: (summaryData?.settings as AppSettings) || INITIAL_SETTINGS,
    questionsSolved: Number(summaryData?.questionsSolved ?? 1482),
    overallAccuracy: Number(summaryData?.overallAccuracy ?? 84.6),
    streakDays: Number(summaryData?.streakDays ?? 14),
    xp: Number(summaryData?.xp ?? 4280),
  };
}

export async function fetchPublicLeaderboard(): Promise<CloudLeaderboardItem[]> {
  const path = 'leaderboard';
  try {
    const q = query(collection(db, path), where('isPublic', '==', true), limit(25));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          displayName: String(data.displayName || 'Student'),
          academicTag: String(data.academicTag || 'CSE'),
          xp: Number(data.xp || 0),
          streakDays: Number(data.streakDays || 0),
        };
      })
      .sort((a, b) => b.xp - a.xp);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveCloudProfile(uid: string, profile: StudentProfile, xp: number, streakDays: number) {
  const cleanUid = sanitizeId(uid);
  const path = `users/${cleanUid}`;
  try {
    const payload = sanitizeProfilePayload(cleanUid, profile);
    const ref = doc(db, 'users', cleanUid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, { ...payload, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
    } else {
      await updateDoc(ref, {
        name: payload.name,
        email: payload.email,
        branch: payload.branch,
        semester: payload.semester,
        rollNumber: payload.rollNumber,
        avatarUrl: payload.avatarUrl,
        updatedAt: serverTimestamp(),
      });
    }

    const lbRef = doc(db, 'leaderboard', cleanUid);
    const lbSnap = await getDoc(lbRef);
    const lbPayload = sanitizeLeaderboardPayload(cleanUid, profile, xp, streakDays);
    if (!lbSnap.exists()) {
      await setDoc(lbRef, { ...lbPayload, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
    } else {
      await updateDoc(lbRef, {
        displayName: lbPayload.displayName,
        academicTag: lbPayload.academicTag,
        xp: lbPayload.xp,
        streakDays: lbPayload.streakDays,
        isPublic: true,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function saveWorkspaceSummaryFields(
  uid: string,
  fullState: {
    profile: StudentProfile;
    questionsSolved: number;
    overallAccuracy: number;
    streakDays: number;
    xp: number;
    activeNoteId: string;
    activePracticeTitle: string;
    settings: AppSettings;
    attendance: AttendanceSubject[];
    latestResult: ResultSnapshot;
  },
  fieldsToUpdate: Record<string, unknown>
) {
  const cleanUid = sanitizeId(uid);
  const path = `users/${cleanUid}/workspace/summary`;
  try {
    const ref = doc(db, 'users', cleanUid, 'workspace', 'summary');
    const snap = await getDoc(ref);
    const sanitizedFull = sanitizeWorkspaceSummaryPayload(cleanUid, {
      ...fullState,
      seeded: true,
    });
    if (!snap.exists()) {
      await setDoc(ref, { ...sanitizedFull, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
    } else {
      await updateDoc(ref, { ...fieldsToUpdate, updatedAt: serverTimestamp() });
    }

    if ('xp' in fieldsToUpdate || 'streakDays' in fieldsToUpdate) {
      const lbRef = doc(db, 'leaderboard', cleanUid);
      const lbSnap = await getDoc(lbRef);
      const lbPayload = sanitizeLeaderboardPayload(
        cleanUid,
        fullState.profile,
        fullState.xp,
        fullState.streakDays
      );
      if (!lbSnap.exists()) {
        await setDoc(lbRef, { ...lbPayload, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
      } else {
        await updateDoc(lbRef, {
          xp: lbPayload.xp,
          streakDays: lbPayload.streakDays,
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function upsertCloudAssignment(uid: string, item: AssignmentItem) {
  const cleanUid = sanitizeId(uid);
  const docId = sanitizeId(item.id);
  const path = `users/${cleanUid}/assignments/${docId}`;
  try {
    const ref = doc(db, 'users', cleanUid, 'assignments', docId);
    const payload = sanitizeAssignmentPayload(cleanUid, item);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, { ...payload, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
    } else {
      await updateDoc(ref, {
        title: payload.title,
        description: payload.description,
        subjectCode: payload.subjectCode,
        subjectLabel: payload.subjectLabel,
        priority: payload.priority,
        dueLabel: payload.dueLabel,
        status: payload.status,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function updateCloudAssignmentStatus(uid: string, item: AssignmentItem, status: AssignmentStatus) {
  const cleanUid = sanitizeId(uid);
  const docId = sanitizeId(item.id);
  const path = `users/${cleanUid}/assignments/${docId}`;
  try {
    const ref = doc(db, 'users', cleanUid, 'assignments', docId);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        ...sanitizeAssignmentPayload(cleanUid, { ...item, status }),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, { status, updatedAt: serverTimestamp() });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function removeCloudAssignment(uid: string, assignmentId: string) {
  const cleanUid = sanitizeId(uid);
  const docId = sanitizeId(assignmentId);
  const path = `users/${cleanUid}/assignments/${docId}`;
  try {
    await deleteDoc(doc(db, 'users', cleanUid, 'assignments', docId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function saveCloudPlannerEvent(uid: string, ev: PlannerEvent) {
  const cleanUid = sanitizeId(uid);
  const docId = sanitizeId(ev.id);
  const path = `users/${cleanUid}/plannerEvents/${docId}`;
  try {
    await setDoc(doc(db, 'users', cleanUid, 'plannerEvents', docId), {
      ...sanitizePlannerEventPayload(cleanUid, ev),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function upsertCloudGoal(uid: string, goal: StudyGoal) {
  const cleanUid = sanitizeId(uid);
  const docId = sanitizeId(goal.id);
  const path = `users/${cleanUid}/goals/${docId}`;
  try {
    const ref = doc(db, 'users', cleanUid, 'goals', docId);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        ...sanitizeGoalPayload(cleanUid, goal),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, { completed: goal.completed, updatedAt: serverTimestamp() });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function saveCloudNote(uid: string, note: NoteDocument) {
  const cleanUid = sanitizeId(uid);
  const docId = sanitizeId(note.id);
  const path = `users/${cleanUid}/notes/${docId}`;
  try {
    await setDoc(doc(db, 'users', cleanUid, 'notes', docId), {
      ...sanitizeNotePayload(cleanUid, note),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function saveCloudPracticeSet(uid: string, setItem: PracticeSetSummary) {
  const cleanUid = sanitizeId(uid);
  const docId = sanitizeId(setItem.id);
  const path = `users/${cleanUid}/practiceSets/${docId}`;
  try {
    await setDoc(doc(db, 'users', cleanUid, 'practiceSets', docId), {
      ...sanitizePracticeSetPayload(cleanUid, setItem),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function upsertCloudMockTest(uid: string, mock: MockTestItem) {
  const cleanUid = sanitizeId(uid);
  const docId = sanitizeId(mock.id);
  const path = `users/${cleanUid}/mockTests/${docId}`;
  try {
    const ref = doc(db, 'users', cleanUid, 'mockTests', docId);
    const snap = await getDoc(ref);
    const payload = sanitizeMockTestPayload(cleanUid, mock);
    if (!snap.exists()) {
      await setDoc(ref, { ...payload, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
    } else {
      await updateDoc(ref, {
        difficulty: payload.difficulty,
        ...(payload.score !== undefined ? { score: payload.score } : {}),
        ...(payload.timeTaken !== undefined ? { timeTaken: payload.timeTaken } : {}),
        ...(payload.completedDate !== undefined ? { completedDate: payload.completedDate } : {}),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function saveCloudChatMessage(uid: string, msg: ChatMessage) {
  const cleanUid = sanitizeId(uid);
  const docId = sanitizeId(msg.id);
  const path = `users/${cleanUid}/chatMessages/${docId}`;
  try {
    await setDoc(doc(db, 'users', cleanUid, 'chatMessages', docId), {
      ...sanitizeChatMessagePayload(cleanUid, msg),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}
