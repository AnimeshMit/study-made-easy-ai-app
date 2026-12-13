import { onAuthStateChanged, signInWithPopup, signOut as firebaseSignOut, User } from 'firebase/auth';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  INITIAL_ASSIGNMENTS,
  INITIAL_ATTENDANCE,
  INITIAL_CHAT_MESSAGES,
  INITIAL_GOALS,
  INITIAL_MOCK_TESTS,
  INITIAL_NOTES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PLANNER_EVENTS,
  INITIAL_PRACTICE_QUESTIONS,
  INITIAL_PRACTICE_SETS,
  INITIAL_PROFILE,
  INITIAL_RESULT,
  INITIAL_SETTINGS,
} from '../data/initialData';
import { auth, googleProvider } from '../lib/firebase';
import {
  CloudLeaderboardItem,
  ensureAndLoadWorkspace,
  fetchPublicLeaderboard,
  removeCloudAssignment,
  saveCloudChatMessage,
  saveCloudNote,
  saveCloudPlannerEvent,
  saveCloudPracticeSet,
  saveCloudProfile,
  saveWorkspaceSummaryFields,
  updateCloudAssignmentStatus,
  upsertCloudAssignment,
  upsertCloudGoal,
  upsertCloudMockTest,
} from '../lib/firestoreStore';
import {
  AppNotification,
  AppSettings,
  AssignmentItem,
  AssignmentStatus,
  AttendanceSubject,
  ChatMessage,
  MockTestItem,
  NoteDocument,
  PageId,
  PlannerEvent,
  PracticeQuestion,
  PracticeSetSummary,
  ResultSnapshot,
  StudentProfile,
  StudyGoal,
} from '../types';

interface AppState {
  isAuthenticated: boolean;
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
  activeMockTestId: string;
  latestResult: ResultSnapshot;
  chatMessages: ChatMessage[];
  settings: AppSettings;
  questionsSolved: number;
  overallAccuracy: number;
  streakDays: number;
  xp: number;
}

const STORAGE_KEY = 'sme-app-state-v1';

function getDefaultState(): AppState {
  return {
    isAuthenticated: false,
    profile: INITIAL_PROFILE,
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
    activeMockTestId: INITIAL_MOCK_TESTS[0].id,
    latestResult: INITIAL_RESULT,
    chatMessages: INITIAL_CHAT_MESSAGES,
    settings: INITIAL_SETTINGS,
    questionsSolved: 1482,
    overallAccuracy: 84.6,
    streakDays: 14,
    xp: 4280,
  };
}

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return { ...getDefaultState(), ...parsed };
  } catch {
    return getDefaultState();
  }
}

export interface NavigateOptions {
  aiTab?: 'chat' | 'doubt' | 'insights';
  aiPrefill?: string;
  practiceTab?: 'generator' | 'session';
  practiceTopic?: string;
  mockTab?: 'catalog' | 'live';
}

interface AppContextValue {
  page: PageId;
  navigate: (target: PageId, options?: NavigateOptions) => void;
  navOptions: NavigateOptions;
  clearNavOptions: () => void;
  isDark: boolean;
  toggleTheme: () => void;
  setThemeDark: (dark: boolean) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  notifications: AppNotification[];
  toastMessage: { text: string; tone: 'success' | 'error' | 'info' } | null;
  showToast: (text: string, tone?: 'success' | 'error' | 'info') => void;
  dismissToast: () => void;
  attendanceModalOpen: boolean;
  setAttendanceModalOpen: (open: boolean) => void;
  assignmentModalOpen: boolean;
  setAssignmentModalOpen: (open: boolean) => void;
  // Firebase Auth & Cloud Database state
  authReady: boolean;
  firebaseUser: User | null;
  cloudLoading: boolean;
  leaderboardEntries: CloudLeaderboardItem[];
  refreshLeaderboard: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  // Data state & mutations
  state: AppState;
  signIn: (updates?: Partial<StudentProfile>) => void;
  signOut: () => void;
  updateProfile: (updates: Partial<StudentProfile>) => void;
  logAttendance: (subjectCode: string, attendedDelta: number, totalDelta: number) => void;
  addAssignment: (item: Omit<AssignmentItem, 'id'>) => void;
  moveAssignment: (id: string, status: AssignmentStatus) => void;
  deleteAssignment: (id: string) => void;
  addPlannerEvent: (ev: Omit<PlannerEvent, 'id'>) => void;
  toggleGoal: (id: string) => void;
  addGoal: (title: string, cadence: 'Daily' | 'Weekly') => void;
  addNote: (note: NoteDocument) => void;
  setActiveNoteId: (id: string) => void;
  setPracticeSession: (title: string, subject: string, questions: PracticeQuestion[], saveSet?: boolean) => void;
  completePracticeSession: (correctCount: number, totalCount: number) => void;
  startMockTest: (mockId: string) => void;
  submitMockTest: (mockId: string, answers: Record<string, number>, elapsedSeconds: number) => void;
  setChatMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  updateSettings: (updates: Partial<AppSettings>) => void;
  resetWorkspaceData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const VALID_PAGES: PageId[] = [
  'landing',
  'auth',
  'dashboard',
  'command-center',
  'ai-assistant',
  'practice',
  'mock-tests',
  'results',
  'notes',
  'planner',
  'assignments',
  'progress',
  'achievements',
  'profile',
  'settings',
];

function getInitialPage(): PageId {
  try {
    const hash = window.location.hash.replace('#/', '').replace('#', '') as PageId;
    if (VALID_PAGES.includes(hash)) return hash;
  } catch {
    // ignore
  }
  return 'landing';
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => loadState());
  const stateRef = useRef(state);
  stateRef.current = state;

  const [page, setPage] = useState<PageId>(() => getInitialPage());
  const [navOptions, setNavOptions] = useState<NavigateOptions>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [attendanceModalOpen, setAttendanceModalOpen] = useState(false);
  const [assignmentModalOpen, setAssignmentModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<{ text: string; tone: 'success' | 'error' | 'info' } | null>(null);

  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [cloudLoading, setCloudLoading] = useState(false);
  const [leaderboardEntries, setLeaderboardEntries] = useState<CloudLeaderboardItem[]>([]);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  if (fatalError) {
    throw fatalError;
  }

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('sme-theme') === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', isDark);
    try {
      localStorage.setItem('sme-theme', isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  useEffect(() => {
    const onHashChange = () => {
      const next = window.location.hash.replace('#/', '').replace('#', '') as PageId;
      if (VALID_PAGES.includes(next)) {
        setPage(next);
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const showToast = useCallback((text: string, tone: 'success' | 'error' | 'info' = 'info') => {
    setToastMessage({ text, tone });
    window.setTimeout(() => {
      setToastMessage((prev) => (prev?.text === text ? null : prev));
    }, 3600);
  }, []);

  const runCloudWrite = useCallback((task: () => Promise<void>) => {
    const user = auth.currentUser;
    if (!user || !user.emailVerified) return;
    void task().catch((err: unknown) => {
      setFatalError(err instanceof Error ? err : new Error(String(err)));
    });
  }, []);

  const refreshLeaderboard = useCallback(async () => {
    const user = auth.currentUser;
    if (!user) return;
    try {
      const entries = await fetchPublicLeaderboard();
      setLeaderboardEntries(entries);
    } catch (err) {
      setFatalError(err instanceof Error ? err : new Error(String(err)));
    }
  }, []);

  // Auth Readiness Gate & single bounded hydration on sign-in
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);

      if (user && user.emailVerified) {
        setCloudLoading(true);
        void ensureAndLoadWorkspace(user)
          .then((loaded) => {
            setState((prev) => ({
              ...prev,
              ...loaded,
              isAuthenticated: true,
            }));
            return fetchPublicLeaderboard();
          })
          .then((lb) => {
            setLeaderboardEntries(lb);
          })
          .catch((err: unknown) => {
            setFatalError(err instanceof Error ? err : new Error(String(err)));
          })
          .finally(() => {
            setCloudLoading(false);
          });
      } else {
        setLeaderboardEntries([]);
      }
    });
    return unsubscribe;
  }, []);

  const navigate = (target: PageId, options?: NavigateOptions) => {
    setNavOptions(options || {});
    setPage(target);
    try {
      window.location.hash = `#/${target}`;
    } catch {
      // ignore
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const setThemeDark = (dark: boolean) => setIsDark(dark);
  const toggleTheme = () => setIsDark((prev) => !prev);

  const signInWithGoogle = async () => {
    setCloudLoading(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      navigate('dashboard');
      showToast(`Signed in & synced as ${cred.user.displayName || cred.user.email}`, 'success');
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        showToast('Google sign-in popup was closed before completing.', 'info');
      } else {
        const msg = err instanceof Error ? err.message : 'Google sign-in failed.';
        showToast(msg, 'error');
      }
    } finally {
      setCloudLoading(false);
    }
  };

  const signIn = (updates?: Partial<StudentProfile>) => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      profile: { ...prev.profile, ...updates },
    }));
    navigate('dashboard');
    showToast(`Welcome back, ${updates?.name || state.profile.name}`, 'success');
  };

  const signOut = () => {
    if (auth.currentUser) {
      void firebaseSignOut(auth).catch(() => {
        // ignore signOut failure
      });
    }
    setState((prev) => ({ ...prev, isAuthenticated: false }));
    navigate('auth');
    showToast('Signed out of Study Made Easy AI', 'info');
  };

  const updateProfile = (updates: Partial<StudentProfile>) => {
    const nextProfile = { ...stateRef.current.profile, ...updates };
    setState((prev) => ({
      ...prev,
      profile: nextProfile,
    }));
    runCloudWrite(() =>
      saveCloudProfile(
        auth.currentUser!.uid,
        nextProfile,
        stateRef.current.xp,
        stateRef.current.streakDays
      )
    );
    showToast('Student profile saved', 'success');
  };

  const logAttendance = (subjectCode: string, attendedDelta: number, totalDelta: number) => {
    const nextAttendance = stateRef.current.attendance.map((s) =>
      s.code === subjectCode
        ? {
            ...s,
            attended: Math.max(0, s.attended + attendedDelta),
            total: Math.max(Math.max(1, s.attended + attendedDelta), s.total + totalDelta),
          }
        : s
    );
    setState((prev) => ({
      ...prev,
      attendance: nextAttendance,
    }));
    runCloudWrite(() =>
      saveWorkspaceSummaryFields(
        auth.currentUser!.uid,
        { ...stateRef.current, attendance: nextAttendance },
        { attendance: nextAttendance }
      )
    );
    showToast(`Updated attendance for ${subjectCode}`, 'success');
  };

  const addAssignment = (item: Omit<AssignmentItem, 'id'>) => {
    const newItem: AssignmentItem = { ...item, id: `asg-${Date.now()}` };
    setState((prev) => ({
      ...prev,
      assignments: [newItem, ...prev.assignments],
    }));
    runCloudWrite(() => upsertCloudAssignment(auth.currentUser!.uid, newItem));
    showToast(`Added "${item.title}"`, 'success');
  };

  const moveAssignment = (id: string, status: AssignmentStatus) => {
    const target = stateRef.current.assignments.find((a) => a.id === id);
    setState((prev) => ({
      ...prev,
      assignments: prev.assignments.map((a) => (a.id === id ? { ...a, status } : a)),
    }));
    if (target) {
      runCloudWrite(() => updateCloudAssignmentStatus(auth.currentUser!.uid, target, status));
    }
  };

  const deleteAssignment = (id: string) => {
    setState((prev) => ({
      ...prev,
      assignments: prev.assignments.filter((a) => a.id !== id),
    }));
    runCloudWrite(() => removeCloudAssignment(auth.currentUser!.uid, id));
    showToast('Assignment removed', 'info');
  };

  const addPlannerEvent = (ev: Omit<PlannerEvent, 'id'>) => {
    const created: PlannerEvent = { ...ev, id: `ev-${Date.now()}` };
    setState((prev) => ({
      ...prev,
      plannerEvents: [...prev.plannerEvents, created],
    }));
    runCloudWrite(() => saveCloudPlannerEvent(auth.currentUser!.uid, created));
    showToast(`Scheduled "${ev.shortLabel}" on Dec ${ev.day}`, 'success');
  };

  const toggleGoal = (id: string) => {
    const existingGoal = stateRef.current.goals.find((g) => g.id === id);
    if (!existingGoal) return;
    const toggled: StudyGoal = { ...existingGoal, completed: !existingGoal.completed };
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => (g.id === id ? toggled : g)),
    }));
    runCloudWrite(() => upsertCloudGoal(auth.currentUser!.uid, toggled));
  };

  const addGoal = (title: string, cadence: 'Daily' | 'Weekly') => {
    if (!title.trim()) return;
    const created: StudyGoal = {
      id: `g-${Date.now()}`,
      title: title.trim(),
      cadence,
      completed: false,
    };
    setState((prev) => ({
      ...prev,
      goals: [...prev.goals, created],
    }));
    runCloudWrite(() => upsertCloudGoal(auth.currentUser!.uid, created));
    showToast('Study goal added', 'success');
  };

  const addNote = (note: NoteDocument) => {
    const nextXp = stateRef.current.xp + 40;
    setState((prev) => ({
      ...prev,
      notes: [note, ...prev.notes],
      activeNoteId: note.id,
      xp: nextXp,
    }));
    runCloudWrite(async () => {
      await saveCloudNote(auth.currentUser!.uid, note);
      await saveWorkspaceSummaryFields(
        auth.currentUser!.uid,
        { ...stateRef.current, activeNoteId: note.id, xp: nextXp },
        { activeNoteId: note.id, xp: nextXp }
      );
    });
    showToast(`Processed "${note.title}" with Gemini AI (+40 XP)`, 'success');
  };

  const setActiveNoteId = (id: string) => {
    setState((prev) => ({ ...prev, activeNoteId: id }));
    runCloudWrite(() =>
      saveWorkspaceSummaryFields(
        auth.currentUser!.uid,
        { ...stateRef.current, activeNoteId: id },
        { activeNoteId: id, xp: stateRef.current.xp }
      )
    );
  };

  const setPracticeSession = (
    title: string,
    subject: string,
    questions: PracticeQuestion[],
    saveSet = true
  ) => {
    const createdSet: PracticeSetSummary = {
      id: `ps-${Date.now()}`,
      title,
      subject,
      count: questions.length,
      accuracy: 0,
      questions,
    };
    setState((prev) => {
      const nextSets = saveSet ? [createdSet, ...prev.practiceSets.slice(0, 5)] : prev.practiceSets;
      return {
        ...prev,
        activePracticeTitle: title,
        activePracticeQuestions: questions,
        practiceSets: nextSets,
      };
    });
    if (saveSet) {
      runCloudWrite(async () => {
        await saveCloudPracticeSet(auth.currentUser!.uid, createdSet);
        await saveWorkspaceSummaryFields(
          auth.currentUser!.uid,
          { ...stateRef.current, activePracticeTitle: title },
          { activePracticeTitle: title }
        );
      });
    }
  };

  const completePracticeSession = (correctCount: number, totalCount: number) => {
    const pct = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
    const earnedXp = correctCount * 15 + 30;
    const nextSolved = stateRef.current.questionsSolved + totalCount;
    const nextAccuracy = Number(((stateRef.current.overallAccuracy * 4 + pct) / 5).toFixed(1));
    const nextXp = stateRef.current.xp + earnedXp;
    const nextResult: ResultSnapshot = {
      ...stateRef.current.latestResult,
      testTitle: `${stateRef.current.activePracticeTitle} Practice Set`,
      completedDate: 'Dec 12, 2026',
      score: pct,
      maxScore: 100,
      correct: correctCount,
      wrong: Math.max(0, totalCount - correctCount),
      timeTaken: '08m 40s',
    };

    setState((prev) => ({
      ...prev,
      questionsSolved: nextSolved,
      overallAccuracy: nextAccuracy,
      xp: nextXp,
      latestResult: nextResult,
    }));
    runCloudWrite(() =>
      saveWorkspaceSummaryFields(
        auth.currentUser!.uid,
        {
          ...stateRef.current,
          questionsSolved: nextSolved,
          overallAccuracy: nextAccuracy,
          xp: nextXp,
          latestResult: nextResult,
        },
        {
          questionsSolved: nextSolved,
          overallAccuracy: nextAccuracy,
          xp: nextXp,
          latestResult: nextResult,
        }
      )
    );
    showToast(`Practice submitted: ${correctCount}/${totalCount} correct (+${earnedXp} XP)`, 'success');
    navigate('results');
  };

  const startMockTest = (mockId: string) => {
    setState((prev) => ({ ...prev, activeMockTestId: mockId }));
    navigate('mock-tests', { mockTab: 'live' });
  };

  const submitMockTest = (mockId: string, answers: Record<string, number>, elapsedSeconds: number) => {
    const mock = stateRef.current.mockTests.find((m) => m.id === mockId) || stateRef.current.mockTests[0];
    const totalQ = mock.questions.length;
    let correct = 0;
    let wrong = 0;
    mock.questions.forEach((q) => {
      const chosen = answers[q.id];
      if (chosen === q.correctIndex) correct += 1;
      else if (chosen !== undefined) wrong += 1;
    });
    const pct = totalQ > 0 ? Math.round((correct / totalQ) * 100) : 0;
    const mins = Math.floor(elapsedSeconds / 60);
    const secs = elapsedSeconds % 60;
    const timeStr = `${mins}m ${String(secs).padStart(2, '0')}s`;
    const earnedXp = correct * 20 + 60;

    const updatedMock: MockTestItem = {
      ...mock,
      difficulty: 'Completed',
      score: pct,
      timeTaken: timeStr,
      completedDate: 'Dec 12, 2026',
    };
    const nextSolved = stateRef.current.questionsSolved + totalQ;
    const nextAccuracy = Number(((stateRef.current.overallAccuracy * 4 + pct) / 5).toFixed(1));
    const nextXp = stateRef.current.xp + earnedXp;
    const nextResult: ResultSnapshot = {
      ...stateRef.current.latestResult,
      testTitle: mock.title,
      completedDate: 'Dec 12, 2026',
      score: pct,
      maxScore: 100,
      correct,
      wrong,
      timeTaken: timeStr,
    };

    setState((prev) => ({
      ...prev,
      questionsSolved: nextSolved,
      overallAccuracy: nextAccuracy,
      xp: nextXp,
      mockTests: prev.mockTests.map((m) => (m.id === mock.id ? updatedMock : m)),
      latestResult: nextResult,
    }));

    runCloudWrite(async () => {
      await upsertCloudMockTest(auth.currentUser!.uid, updatedMock);
      await saveWorkspaceSummaryFields(
        auth.currentUser!.uid,
        {
          ...stateRef.current,
          questionsSolved: nextSolved,
          overallAccuracy: nextAccuracy,
          xp: nextXp,
          latestResult: nextResult,
        },
        {
          questionsSolved: nextSolved,
          overallAccuracy: nextAccuracy,
          xp: nextXp,
          latestResult: nextResult,
        }
      );
    });

    showToast(`Mock submitted: ${pct}% (${correct}/${totalQ}) +${earnedXp} XP`, 'success');
    navigate('results');
  };

  const setChatMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>> = (updater) => {
    const prevMsgs = stateRef.current.chatMessages;
    const nextMsgs = typeof updater === 'function' ? updater(prevMsgs) : updater;
    const prevIds = new Set(prevMsgs.map((m) => m.id));
    const addedMsgs = nextMsgs.filter((m) => !prevIds.has(m.id));

    setState((prev) => ({
      ...prev,
      chatMessages: nextMsgs,
    }));

    if (addedMsgs.length > 0) {
      runCloudWrite(async () => {
        for (const msg of addedMsgs) {
          await saveCloudChatMessage(auth.currentUser!.uid, msg);
        }
      });
    }
  };

  const updateSettings = (updates: Partial<AppSettings>) => {
    const nextSettings = { ...stateRef.current.settings, ...updates };
    setState((prev) => ({
      ...prev,
      settings: nextSettings,
    }));
    runCloudWrite(() =>
      saveWorkspaceSummaryFields(
        auth.currentUser!.uid,
        { ...stateRef.current, settings: nextSettings },
        { settings: nextSettings }
      )
    );
  };

  const resetWorkspaceData = () => {
    if (auth.currentUser) {
      void firebaseSignOut(auth).catch(() => {
        // ignore
      });
    }
    const fresh = getDefaultState();
    setState(fresh);
    showToast('Workspace reset to default Semester 5 data', 'info');
  };

  const notifications = useMemo(() => {
    const alerts: AppNotification[] = [...INITIAL_NOTIFICATIONS];
    const lowSubjects = state.attendance.filter((s) => (s.attended / s.total) * 100 < 75);
    if (lowSubjects.length === 0) {
      alerts[0] = {
        id: 'n-1-ok',
        text: 'All subjects are safely above the 75% attendance threshold!',
        tone: 'success',
        targetPage: 'progress',
      };
    } else {
      const s = lowSubjects[0];
      const pct = ((s.attended / s.total) * 100).toFixed(1);
      const needed = Math.max(1, Math.ceil(3 * s.total - 4 * s.attended));
      alerts[0] = {
        id: 'n-1-low',
        text: `${s.code} ${s.name} is at ${pct}%. Attend next ${needed} class${needed > 1 ? 'es' : ''}.`,
        tone: 'error',
        targetPage: 'progress',
      };
    }
    return alerts;
  }, [state.attendance]);

  return (
    <AppContext.Provider
      value={{
        page,
        navigate,
        navOptions,
        clearNavOptions: () => setNavOptions({}),
        isDark,
        toggleTheme,
        setThemeDark,
        searchQuery,
        setSearchQuery,
        notifications,
        toastMessage,
        showToast,
        dismissToast: () => setToastMessage(null),
        attendanceModalOpen,
        setAttendanceModalOpen,
        assignmentModalOpen,
        setAssignmentModalOpen,
        authReady,
        firebaseUser,
        cloudLoading,
        leaderboardEntries,
        refreshLeaderboard,
        signInWithGoogle,
        state,
        signIn,
        signOut,
        updateProfile,
        logAttendance,
        addAssignment,
        moveAssignment,
        deleteAssignment,
        addPlannerEvent,
        toggleGoal,
        addGoal,
        addNote,
        setActiveNoteId,
        setPracticeSession,
        completePracticeSession,
        startMockTest,
        submitMockTest,
        setChatMessages,
        updateSettings,
        resetWorkspaceData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
