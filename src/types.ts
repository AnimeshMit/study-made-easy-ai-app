export type PageId =
  | 'landing'
  | 'auth'
  | 'dashboard'
  | 'command-center'
  | 'ai-assistant'
  | 'practice'
  | 'mock-tests'
  | 'results'
  | 'notes'
  | 'planner'
  | 'assignments'
  | 'progress'
  | 'achievements'
  | 'profile'
  | 'settings';

export interface StudentProfile {
  name: string;
  email: string;
  branch: string;
  semester: string;
  rollNumber: string;
  avatarUrl: string;
}

export interface AttendanceSubject {
  code: string;
  name: string;
  attended: number;
  total: number;
  colorClass: string;
}

export type AssignmentPriority = 'High Priority' | 'Medium' | 'Low';
export type AssignmentStatus = 'pending' | 'in_progress' | 'completed';

export interface AssignmentItem {
  id: string;
  title: string;
  description: string;
  subjectCode: string;
  subjectLabel: string;
  priority: AssignmentPriority;
  dueLabel: string;
  status: AssignmentStatus;
}

export interface PlannerEvent {
  id: string;
  day: number;
  title: string;
  shortLabel: string;
  type: 'exam' | 'deadline' | 'holiday' | 'study';
}

export interface StudyGoal {
  id: string;
  title: string;
  cadence: 'Daily' | 'Weekly';
  completed: boolean;
}

export interface PracticeQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
  difficulty: string;
  topicTag: string;
}

export interface PracticeSetSummary {
  id: string;
  title: string;
  subject: string;
  count: number;
  accuracy: number;
  questions: PracticeQuestion[];
}

export interface MockTestItem {
  id: string;
  code: string;
  title: string;
  difficulty: 'Medium' | 'Hard' | 'Completed';
  questionCount: number;
  durationMinutes: number;
  pattern: string;
  score?: number;
  timeTaken?: string;
  completedDate?: string;
  questions: PracticeQuestion[];
}

export interface NoteDocument {
  id: string;
  title: string;
  subtitle: string;
  subject: string;
  readTimeMinutes: number;
  executiveSummary: string;
  summaryHighlights: string[];
  keyPoints: Array<{ tag: string; heading: string; detail: string }>;
  formulas: Array<{ name: string; expression: string; notes: string }>;
  flashcards: Array<{ front: string; back: string; tag: string }>;
  quiz: Array<{ prompt: string; options: string[]; correctIndex: number; explanation: string }>;
}

export interface ResultSnapshot {
  testTitle: string;
  completedDate: string;
  score: number;
  maxScore: number;
  correct: number;
  wrong: number;
  timeTaken: string;
  difficultyAccuracy: { easy: number; medium: number; hard: number };
  subjectScores: Array<{ label: string; percentage: number; barColor: string }>;
  aiReport: string;
  revisionPlan: string;
  strongTopics: string[];
  weakTopics: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface AppSettings {
  lowAttendanceAlerts: boolean;
  assignmentReminders: boolean;
  weeklyDigest: boolean;
  googleConnected: boolean;
  githubConnected: boolean;
  excludePdfsFromTraining: boolean;
}

export interface AppNotification {
  id: string;
  text: string;
  tone: 'error' | 'warning' | 'info' | 'success';
  targetPage?: PageId;
}
