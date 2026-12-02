export type Role = 'STUDENT' | 'TEACHER';

export interface UserInfo {
  id: string;
  email: string;
  fullName: string;
  role: Role;
}

export interface AuthResponse {
  token: string;
  user: UserInfo;
}

export interface LessonSummary {
  id: number;
  slug: string;
  orderIndex: number;
  title: string;
  objective: string;
  estimatedMinutes: number;
  unlocked: boolean;
  highestStage: number;
  completed: boolean;
  bestScore: number;
}

export interface ModuleWithLessons {
  id: number;
  code: string;
  orderIndex: number;
  title: string;
  level: 'PRINCIPIANTE' | 'INTERMEDIO' | 'AVANZADO';
  description: string;
  icon: string;
  completedLessons: number;
  totalLessons: number;
  masteryPercent: number;
  lessons: LessonSummary[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LearnContent {
  summary: string;
  whenToUse: string[];
  syntaxCode: string;
  keyPoints: { label: string; detail: string }[];
  quiz: QuizQuestion[];
}

export interface ObserveLineExplanation {
  lineStart: number;
  lineEnd: number;
  title: string;
  explanation: string;
  stateSnapshot: string;
}

export interface ObserveContent {
  intro: string;
  setupSql: string;
  code: string;
  expectedOutput: string;
  lineExplanations: ObserveLineExplanation[];
}

export interface CompleteBlank {
  index: number;
  placeholder: string;
  acceptedAnswers: string[];
  hint: string;
}

export interface CompleteContent {
  instruction: string;
  template: string;
  blanks: CompleteBlank[];
  setupSql: string;
  runAfterComplete: boolean;
}

export interface CodeContent {
  instruction: string;
  goalSummary: string;
  setupSql: string;
  starterCode: string;
  hints: string[];
  sampleExpectedNotice: string;
}

export interface ChallengeStageContent {
  intro: string;
  rubric: string[];
}

export interface LessonStep {
  id: number;
  stageNumber: number;
  stageType: 'LEARN' | 'OBSERVE' | 'COMPLETE' | 'CODE' | 'CHALLENGE';
  title: string;
  content: unknown;
}

export interface PublicTestCase {
  id: number;
  orderIndex: number;
  description: string;
  weight: number;
  hidden: boolean;
}

export interface ChallengeDetail {
  id: number;
  challengeType: 'ANONYMOUS_BLOCK' | 'FUNCTION' | 'PROCEDURE' | 'TRIGGER';
  title: string;
  prompt: string;
  starterCode: string;
  setupSql: string;
  maxScore: number;
  solutionReference: string | null;
  testCases: PublicTestCase[];
}

export interface LessonDetail {
  id: number;
  moduleId: number;
  moduleCode: string;
  moduleTitle: string;
  moduleLevel: string;
  slug: string;
  orderIndex: number;
  title: string;
  objective: string;
  estimatedMinutes: number;
  highestStage: number;
  completed: boolean;
  bestScore: number;
  nextLessonSlug: string | null;
  steps: LessonStep[];
  challenge: ChallengeDetail | null;
}

export interface ResultTable {
  columns: string[];
  rows: string[][];
  truncated: boolean;
}

export interface SqlErrorInfo {
  sqlState: string | null;
  message: string;
  detail: string | null;
  hint: string | null;
  position: number | null;
  line: number | null;
  column: number | null;
}

export interface AdaptiveTip {
  category: string;
  title: string;
  explanation: string;
  syntaxExample: string;
  nextStepHint: string;
  occurrences: number;
  escalated: boolean;
}

export interface ExecuteResponse {
  success: boolean;
  executionMs: number;
  notices: string[];
  resultTables: ResultTable[];
  error: SqlErrorInfo | null;
  adaptiveTip: AdaptiveTip | null;
}

export interface TestCaseResult {
  testCaseId: number;
  description: string;
  hidden: boolean;
  passed: boolean;
  weight: number;
  detail: string;
}

export interface SubmitChallengeResponse {
  submissionId: string;
  passed: boolean;
  score: number;
  maxScore: number;
  executionMs: number;
  notices: string[];
  error: SqlErrorInfo | null;
  testResults: TestCaseResult[];
  adaptiveTip: AdaptiveTip | null;
  lessonCompleted: boolean;
}

export interface SubmissionHistoryItem {
  id: string;
  passed: boolean;
  score: number;
  executionMs: number;
  sqlState: string | null;
  errorCategory: string | null;
  errorMessage: string | null;
  submittedCode: string;
  createdAt: string;
}

export interface TeacherDashboard {
  totalStudents: number;
  averageProgressPct: number;
  averageMasteryPct: number;
  totalSubmissions: number;
  moduleMasteries: {
    moduleId: number;
    code: string;
    title: string;
    level: string;
    averageMasteryPct: number;
    studentsStarted: number;
    studentsCompleted: number;
  }[];
  alerts: {
    severity: 'CRITICAL' | 'WARNING' | 'INFO';
    title: string;
    detail: string;
  }[];
  students: {
    studentId: string;
    fullName: string;
    email: string;
    completedLessons: number;
    totalLessons: number;
    progressPct: number;
    averageScore: number;
    totalAttempts: number;
    lastActivity: string;
  }[];
}

export interface TeacherSubmission {
  id: string;
  studentName: string;
  studentEmail: string;
  challengeId: number;
  challengeTitle: string;
  passed: boolean;
  score: number;
  sqlState: string | null;
  errorCategory: string | null;
  errorMessage: string | null;
  submittedCode: string;
  createdAt: string;
}

export interface TeacherChallengeItem {
  id: number;
  lessonId: number;
  lessonTitle: string;
  moduleCode: string;
  challengeType: string;
  title: string;
  prompt: string;
  starterCode: string;
  setupSql: string;
  maxScore: number;
  testCasesCount: number;
}
