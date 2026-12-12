import {
  AppSettings,
  AssignmentItem,
  AttendanceSubject,
  ChatMessage,
  MockTestItem,
  NoteDocument,
  PlannerEvent,
  PracticeSetSummary,
  ResultSnapshot,
  StudentProfile,
  StudyGoal,
} from '../types';

// Synchronized verbatim with firebase-blueprint.json & firestore.rules
export const VALID_ID_REGEX = /^[a-zA-Z0-9_\-]+$/;

export const LIMITS = {
  ID_MAX: 128,
  NAME_MAX: 100,
  EMAIL_MAX: 200,
  BRANCH_MAX: 120,
  SEMESTER_MAX: 40,
  ROLL_MAX: 40,
  AVATAR_MAX: 1000,
  TITLE_MAX: 160,
  NOTE_TITLE_MAX: 180,
  SUBTITLE_MAX: 240,
  DESC_MAX: 600,
  SUBJECT_CODE_MAX: 24,
  SUBJECT_LABEL_MAX: 60,
  DUE_LABEL_MAX: 60,
  SHORT_LABEL_MAX: 40,
  NOTE_SUBJECT_MAX: 80,
  SUMMARY_MAX: 4000,
  CHAT_CONTENT_MAX: 8000,
  DISPLAY_NAME_MAX: 80,
  ACADEMIC_TAG_MAX: 80,
  PATTERN_MAX: 80,
  TIME_TAKEN_MAX: 40,
  COMPLETED_DATE_MAX: 40,
  TIMESTAMP_MAX: 40,
  ATTENDANCE_ARRAY_MAX: 12,
  HIGHLIGHTS_MAX: 20,
  KEYPOINTS_MAX: 20,
  FORMULAS_MAX: 20,
  FLASHCARDS_MAX: 30,
  QUIZ_MAX: 20,
  PRACTICE_QUESTIONS_MAX: 25,
  MOCK_QUESTIONS_MAX: 50,
} as const;

export function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_\-]/g, '-').slice(0, LIMITS.ID_MAX);
  return cleaned.length > 0 && VALID_ID_REGEX.test(cleaned) ? cleaned : `id-${Date.now()}`;
}

export function clampStr(val: string | undefined, maxLen: number, fallback = ''): string {
  const s = (val ?? fallback).trim();
  return s.slice(0, maxLen);
}

export function ensureNonEmptyStr(val: string | undefined, maxLen: number, fallback: string): string {
  const s = clampStr(val, maxLen, fallback);
  return s.length > 0 ? s : fallback.slice(0, maxLen);
}

export function sanitizeProfilePayload(uid: string, profile: StudentProfile) {
  return {
    uid: sanitizeId(uid),
    name: ensureNonEmptyStr(profile.name, LIMITS.NAME_MAX, 'Student'),
    email: ensureNonEmptyStr(profile.email, LIMITS.EMAIL_MAX, 'student@university.edu'),
    branch: ensureNonEmptyStr(profile.branch, LIMITS.BRANCH_MAX, 'Computer Science & Engineering'),
    semester: ensureNonEmptyStr(profile.semester, LIMITS.SEMESTER_MAX, 'Semester 5'),
    rollNumber: ensureNonEmptyStr(profile.rollNumber, LIMITS.ROLL_MAX, '2024CS042'),
    avatarUrl: clampStr(profile.avatarUrl, LIMITS.AVATAR_MAX, ''),
  };
}

export function sanitizeWorkspaceSummaryPayload(
  uid: string,
  data: {
    questionsSolved: number;
    overallAccuracy: number;
    streakDays: number;
    xp: number;
    activeNoteId: string;
    activePracticeTitle: string;
    seeded: boolean;
    settings: AppSettings;
    attendance: AttendanceSubject[];
    latestResult: ResultSnapshot;
  }
) {
  return {
    ownerId: sanitizeId(uid),
    questionsSolved: Math.min(1000000, Math.max(0, Math.round(data.questionsSolved))),
    overallAccuracy: Math.min(100, Math.max(0, Number(data.overallAccuracy))),
    streakDays: Math.min(3650, Math.max(0, Math.round(data.streakDays))),
    xp: Math.min(1000000, Math.max(0, Math.round(data.xp))),
    activeNoteId: clampStr(data.activeNoteId, LIMITS.ID_MAX),
    activePracticeTitle: clampStr(data.activePracticeTitle, LIMITS.TITLE_MAX),
    seeded: Boolean(data.seeded),
    settings: {
      lowAttendanceAlerts: Boolean(data.settings.lowAttendanceAlerts),
      assignmentReminders: Boolean(data.settings.assignmentReminders),
      weeklyDigest: Boolean(data.settings.weeklyDigest),
      googleConnected: Boolean(data.settings.googleConnected),
      githubConnected: Boolean(data.settings.githubConnected),
      excludePdfsFromTraining: Boolean(data.settings.excludePdfsFromTraining),
    },
    attendance: data.attendance.slice(0, LIMITS.ATTENDANCE_ARRAY_MAX).map((a) => ({
      code: ensureNonEmptyStr(a.code, 24, 'CS-301'),
      name: ensureNonEmptyStr(a.name, 80, 'Course'),
      attended: Math.max(0, Math.round(a.attended)),
      total: Math.max(1, Math.round(a.total)),
      colorClass: ensureNonEmptyStr(a.colorClass, 80, 'bg-light-primary'),
    })),
    latestResult: {
      ...data.latestResult,
      testTitle: ensureNonEmptyStr(data.latestResult.testTitle, LIMITS.NOTE_TITLE_MAX, 'Mock Test'),
      completedDate: ensureNonEmptyStr(data.latestResult.completedDate, LIMITS.COMPLETED_DATE_MAX, 'Dec 12, 2026'),
      score: Math.min(1000, Math.max(0, Number(data.latestResult.score))),
      maxScore: Math.min(1000, Math.max(1, Number(data.latestResult.maxScore))),
    },
  };
}

export function sanitizeAssignmentPayload(uid: string, item: AssignmentItem) {
  return {
    ownerId: sanitizeId(uid),
    title: ensureNonEmptyStr(item.title, LIMITS.TITLE_MAX, 'Assignment'),
    description: clampStr(item.description, LIMITS.DESC_MAX, ''),
    subjectCode: ensureNonEmptyStr(item.subjectCode, LIMITS.SUBJECT_CODE_MAX, 'CS-301'),
    subjectLabel: ensureNonEmptyStr(item.subjectLabel, LIMITS.SUBJECT_LABEL_MAX, 'CS-301 DSA'),
    priority: item.priority,
    dueLabel: ensureNonEmptyStr(item.dueLabel, LIMITS.DUE_LABEL_MAX, 'Upcoming'),
    status: item.status,
  };
}

export function sanitizePlannerEventPayload(uid: string, ev: PlannerEvent) {
  return {
    ownerId: sanitizeId(uid),
    day: Math.min(31, Math.max(1, Math.round(ev.day))),
    title: ensureNonEmptyStr(ev.title, LIMITS.TITLE_MAX, 'Study Event'),
    shortLabel: ensureNonEmptyStr(ev.shortLabel, LIMITS.SHORT_LABEL_MAX, 'Study'),
    type: ev.type,
  };
}

export function sanitizeGoalPayload(uid: string, goal: StudyGoal) {
  return {
    ownerId: sanitizeId(uid),
    title: ensureNonEmptyStr(goal.title, LIMITS.TITLE_MAX, 'Study Goal'),
    cadence: goal.cadence,
    completed: Boolean(goal.completed),
  };
}

export function sanitizeNotePayload(uid: string, note: NoteDocument) {
  return {
    ownerId: sanitizeId(uid),
    title: ensureNonEmptyStr(note.title, LIMITS.NOTE_TITLE_MAX, 'Study Note'),
    subtitle: clampStr(note.subtitle, LIMITS.SUBTITLE_MAX, ''),
    subject: ensureNonEmptyStr(note.subject, LIMITS.NOTE_SUBJECT_MAX, 'General'),
    readTimeMinutes: Math.min(600, Math.max(1, Math.round(note.readTimeMinutes || 5))),
    executiveSummary: ensureNonEmptyStr(note.executiveSummary, LIMITS.SUMMARY_MAX, 'Summary generated.'),
    summaryHighlights: (note.summaryHighlights || [])
      .slice(0, LIMITS.HIGHLIGHTS_MAX)
      .map((s) => ensureNonEmptyStr(s, 300, 'Highlight')),
    keyPoints: (note.keyPoints || []).slice(0, LIMITS.KEYPOINTS_MAX),
    formulas: (note.formulas || []).slice(0, LIMITS.FORMULAS_MAX),
    flashcards: (note.flashcards || []).slice(0, LIMITS.FLASHCARDS_MAX),
    quiz: (note.quiz || []).slice(0, LIMITS.QUIZ_MAX),
  };
}

export function sanitizePracticeSetPayload(uid: string, setItem: PracticeSetSummary) {
  return {
    ownerId: sanitizeId(uid),
    title: ensureNonEmptyStr(setItem.title, LIMITS.TITLE_MAX, 'Practice Set'),
    subject: ensureNonEmptyStr(setItem.subject, 100, 'CS-301'),
    count: Math.min(50, Math.max(1, Math.round(setItem.count || 1))),
    accuracy: Math.min(100, Math.max(0, Number(setItem.accuracy || 0))),
    questions: (setItem.questions || []).slice(0, LIMITS.PRACTICE_QUESTIONS_MAX),
  };
}

export function sanitizeMockTestPayload(uid: string, mock: MockTestItem) {
  const base: Record<string, unknown> = {
    ownerId: sanitizeId(uid),
    code: ensureNonEmptyStr(mock.code, 32, 'CS-301'),
    title: ensureNonEmptyStr(mock.title, LIMITS.TITLE_MAX, 'Mock Test'),
    difficulty: mock.difficulty,
    questionCount: Math.min(100, Math.max(1, Math.round(mock.questionCount || 1))),
    durationMinutes: Math.min(300, Math.max(1, Math.round(mock.durationMinutes || 30))),
    pattern: clampStr(mock.pattern, LIMITS.PATTERN_MAX, 'Standard'),
    questions: (mock.questions || []).slice(0, LIMITS.MOCK_QUESTIONS_MAX),
  };
  if (mock.score !== undefined) {
    base.score = Math.min(100, Math.max(0, Number(mock.score)));
  }
  if (mock.timeTaken !== undefined) {
    base.timeTaken = clampStr(mock.timeTaken, LIMITS.TIME_TAKEN_MAX, '');
  }
  if (mock.completedDate !== undefined) {
    base.completedDate = clampStr(mock.completedDate, LIMITS.COMPLETED_DATE_MAX, '');
  }
  return base;
}

export function sanitizeChatMessagePayload(uid: string, msg: ChatMessage) {
  return {
    ownerId: sanitizeId(uid),
    role: msg.role,
    content: ensureNonEmptyStr(msg.content, LIMITS.CHAT_CONTENT_MAX, '...'),
    timestamp: ensureNonEmptyStr(msg.timestamp, LIMITS.TIMESTAMP_MAX, 'Just now'),
  };
}

export function sanitizeLeaderboardPayload(
  uid: string,
  profile: StudentProfile,
  xp: number,
  streakDays: number
) {
  const shortBranch = profile.branch.split('&')[0].trim() || 'CSE';
  return {
    ownerId: sanitizeId(uid),
    displayName: ensureNonEmptyStr(profile.name, LIMITS.DISPLAY_NAME_MAX, 'Student'),
    academicTag: ensureNonEmptyStr(`${shortBranch} · ${profile.semester}`, LIMITS.ACADEMIC_TAG_MAX, 'CSE · Sem 5'),
    xp: Math.min(1000000, Math.max(0, Math.round(xp))),
    streakDays: Math.min(3650, Math.max(0, Math.round(streakDays))),
    isPublic: true,
  };
}
