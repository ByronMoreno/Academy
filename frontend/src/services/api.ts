import type {
  AuthResponse,
  ExecuteResponse,
  LessonDetail,
  ModuleWithLessons,
  SubmissionHistoryItem,
  SubmitChallengeResponse,
  TeacherChallengeItem,
  TeacherDashboard,
  TeacherSubmission,
  UserInfo,
} from '../types/api';

const TOKEN_KEY = 'plpgsql_academy_token';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(path, { ...options, headers });
  if (!res.ok) {
    let msg = `Error HTTP ${res.status}`;
    try {
      const body = await res.json();
      if (body?.message) msg = body.message;
    } catch {
      // ignore non-JSON body
    }
    throw new Error(msg);
  }
  return res.json() as Promise<T>;
}

export const api = {
  // Auth
  login: (email: string, password: string) =>
    request<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (fullName: string, email: string, password: string) =>
    request<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ fullName, email, password }),
    }),

  me: () => request<UserInfo>('/api/auth/me'),

  // Curriculum
  getModules: () => request<ModuleWithLessons[]>('/api/modules'),
  getLesson: (slug: string) => request<LessonDetail>(`/api/lessons/${slug}`),
  completeStage: (lessonId: number, stageNumber: number) =>
    request<{ lessonId: number; highestStage: number; completed: boolean }>(
      `/api/lessons/${lessonId}/stages/${stageNumber}/complete`,
      { method: 'POST' }
    ),

  // Sandbox
  executeSql: (code: string, setupSql = '', lessonId?: number) =>
    request<ExecuteResponse>('/api/sandbox/execute', {
      method: 'POST',
      body: JSON.stringify({ code, setupSql, lessonId }),
    }),

  submitChallenge: (challengeId: number, code: string) =>
    request<SubmitChallengeResponse>(`/api/sandbox/challenges/${challengeId}/submit`, {
      method: 'POST',
      body: JSON.stringify({ code }),
    }),

  getChallengeSubmissions: (challengeId: number) =>
    request<SubmissionHistoryItem[]>(`/api/sandbox/challenges/${challengeId}/submissions`),

  // Teacher
  getTeacherDashboard: () => request<TeacherDashboard>('/api/teacher/dashboard'),
  getTeacherSubmissions: (onlyFailed = false) =>
    request<TeacherSubmission[]>(`/api/teacher/submissions?onlyFailed=${onlyFailed}&limit=40`),
  getTeacherChallenges: () => request<TeacherChallengeItem[]>('/api/teacher/challenges'),
  updateTeacherChallenge: (
    challengeId: number,
    payload: { title: string; prompt: string; starterCode: string; setupSql: string }
  ) =>
    request<TeacherChallengeItem>(`/api/teacher/challenges/${challengeId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  addTeacherTestCase: (
    challengeId: number,
    payload: {
      description: string;
      checkType: string;
      verificationSql: string;
      expectedValue: string;
      weight: number;
      hidden: boolean;
    }
  ) =>
    request(`/api/teacher/challenges/${challengeId}/test-cases`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  downloadGradesCsv: async () => {
    const token = getStoredToken();
    const res = await fetch('/api/teacher/export/csv', {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) throw new Error('No se pudo exportar el archivo CSV.');
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'calificaciones-plpgsql-academy.csv';
    a.click();
    URL.revokeObjectURL(url);
  },
};
