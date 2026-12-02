import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BarChart3,
  CheckCircle2,
  Code2,
  Download,
  FileWarning,
  Plus,
  Save,
  TrendingUp,
  Users,
  XCircle,
} from 'lucide-react';
import { api } from '../services/api';
import type {
  TeacherChallengeItem,
  TeacherDashboard,
  TeacherSubmission,
} from '../types/api';

export const TeacherDashboardPage: React.FC = () => {
  const [dashboard, setDashboard] = useState<TeacherDashboard | null>(null);
  const [submissions, setSubmissions] = useState<TeacherSubmission[]>([]);
  const [challenges, setChallenges] = useState<TeacherChallengeItem[]>([]);
  const [tab, setTab] = useState<'students' | 'submissions' | 'challenges'>('students');
  const [onlyFailed, setOnlyFailed] = useState(false);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Edición de reto
  const [editing, setEditing] = useState<TeacherChallengeItem | null>(null);
  const [savingChallenge, setSavingChallenge] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Nuevo caso de prueba
  const [tcChallengeId, setTcChallengeId] = useState<number | null>(null);
  const [tcDesc, setTcDesc] = useState('');
  const [tcType, setTcType] = useState('SQL_EQUALS');
  const [tcSql, setTcSql] = useState('');
  const [tcExpected, setTcExpected] = useState('');
  const [tcWeight, setTcWeight] = useState(10);
  const [tcHidden, setTcHidden] = useState(false);

  const loadAll = async (failedFilter = onlyFailed) => {
    setLoading(true);
    setError(null);
    try {
      const [d, s, c] = await Promise.all([
        api.getTeacherDashboard(),
        api.getTeacherSubmissions(failedFilter),
        api.getTeacherChallenges(),
      ]);
      setDashboard(d);
      setSubmissions(s);
      setChallenges(c);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al cargar el panel docente.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleFilterFailed = async (nextVal: boolean) => {
    setOnlyFailed(nextVal);
    try {
      const list = await api.getTeacherSubmissions(nextVal);
      setSubmissions(list);
    } catch {
      // ignore
    }
  };

  const handleSaveChallenge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSavingChallenge(true);
    setFeedback(null);
    try {
      const updated = await api.updateTeacherChallenge(editing.id, {
        title: editing.title,
        prompt: editing.prompt,
        starterCode: editing.starterCode,
        setupSql: editing.setupSql,
      });
      setChallenges((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      setEditing(null);
      setFeedback('Reto actualizado correctamente.');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Error al guardar.');
    } finally {
      setSavingChallenge(false);
    }
  };

  const handleAddTestCase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tcChallengeId) return;
    setFeedback(null);
    try {
      await api.addTeacherTestCase(tcChallengeId, {
        description: tcDesc,
        checkType: tcType,
        verificationSql: tcSql,
        expectedValue: tcExpected,
        weight: tcWeight,
        hidden: tcHidden,
      });
      setTcChallengeId(null);
      setTcDesc('');
      setTcSql('');
      setTcExpected('');
      setFeedback('Caso de prueba agregado al reto.');
      const updatedList = await api.getTeacherChallenges();
      setChallenges(updatedList);
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Error al agregar caso de prueba.');
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-16 text-center text-sm text-slate-500">
        Cargando analítica del panel docente...
      </div>
    );
  }

  if (error || !dashboard) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-12">
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
          {error ?? 'No disponible.'}
        </div>
      </div>
    );
  }

  const filteredStudents = dashboard.students.filter(
    (s) =>
      s.fullName.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Panel del Docente</h1>
          <p className="mt-1 text-sm text-slate-600">
            Monitoreo en tiempo real de dominio PL/pgSQL, alertas de aprendizaje y gestión de retos.
          </p>
        </div>
        <button
          type="button"
          onClick={() => api.downloadGradesCsv()}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-500"
        >
          <Download className="h-4 w-4" />
          Exportar calificaciones (CSV)
        </button>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: 'Estudiantes registrados',
            value: dashboard.totalStudents,
            icon: Users,
            tone: 'text-sky-600 bg-sky-50',
          },
          {
            label: 'Avance promedio',
            value: `${dashboard.averageProgressPct}%`,
            icon: TrendingUp,
            tone: 'text-indigo-600 bg-indigo-50',
          },
          {
            label: 'Dominio promedio',
            value: `${dashboard.averageMasteryPct}%`,
            icon: Award,
            tone: 'text-emerald-600 bg-emerald-50',
          },
          {
            label: 'Entregas evaluadas',
            value: dashboard.totalSubmissions,
            icon: BarChart3,
            tone: 'text-amber-600 bg-amber-50',
          },
        ].map((kpi, i) => (
          <div key={i} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">{kpi.label}</span>
              <div className={`rounded-lg p-2 ${kpi.tone}`}>
                <kpi.icon className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 text-3xl font-extrabold text-slate-900">{kpi.value}</div>
          </div>
        ))}
      </div>

      {/* Dominio por tema + Alertas */}
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-3">
          <h2 className="text-base font-bold text-slate-900">Dominio por módulo PostgreSQL</h2>
          <div className="mt-4 space-y-4">
            {dashboard.moduleMasteries.map((m) => (
              <div key={m.moduleId}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800">
                    {m.code} · {m.title}
                  </span>
                  <span className="font-mono font-bold text-slate-700">
                    {m.averageMasteryPct}% ({m.studentsCompleted}/{dashboard.totalStudents} completados)
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${
                      m.averageMasteryPct >= 75
                        ? 'bg-emerald-500'
                        : m.averageMasteryPct >= 50
                          ? 'bg-sky-500'
                          : 'bg-amber-500'
                    }`}
                    style={{ width: `${m.averageMasteryPct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center gap-2 text-amber-700">
            <AlertTriangle className="h-5 w-5" />
            <h2 className="text-base font-bold text-slate-900">Alertas de aprendizaje</h2>
          </div>
          <div className="mt-4 space-y-2.5">
            {dashboard.alerts.length === 0 ? (
              <p className="text-xs text-slate-500">
                Sin alertas críticas por el momento. Todos los grupos avanzan con normalidad.
              </p>
            ) : (
              dashboard.alerts.map((al, i) => (
                <div
                  key={i}
                  className={`rounded-xl border p-3 text-xs ${
                    al.severity === 'CRITICAL'
                      ? 'border-rose-200 bg-rose-50 text-rose-900'
                      : al.severity === 'WARNING'
                        ? 'border-amber-200 bg-amber-50 text-amber-900'
                        : 'border-sky-200 bg-sky-50 text-sky-900'
                  }`}
                >
                  <div className="font-bold">{al.title}</div>
                  <div className="mt-0.5 opacity-90">{al.detail}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Pestañas de gestión */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'students', label: `Estudiantes (${dashboard.students.length})`, icon: Users },
          { id: 'submissions', label: `Intentos y errores SQL (${submissions.length})`, icon: FileWarning },
          { id: 'challenges', label: `Gestión de retos (${challenges.length})`, icon: Code2 },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as typeof tab)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              tab === item.id
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
            }`}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </button>
        ))}
      </div>

      {feedback && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          {feedback}
        </div>
      )}

      {/* TAB 1: Estudiantes */}
      {tab === 'students' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 p-4">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar estudiante por nombre o correo..."
              className="w-full max-w-sm rounded-xl border border-slate-300 px-3.5 py-2 text-xs outline-none focus:border-sky-500"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
              <thead className="bg-slate-50 font-bold text-slate-600">
                <tr>
                  <th className="px-4 py-3">Estudiante</th>
                  <th className="px-4 py-3">Lecciones</th>
                  <th className="px-4 py-3">Avance</th>
                  <th className="px-4 py-3">Dominio</th>
                  <th className="px-4 py-3">Intentos</th>
                  <th className="px-4 py-3">Última actividad</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStudents.map((st) => (
                  <tr key={st.studentId} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900">{st.fullName}</div>
                      <div className="text-slate-500">{st.email}</div>
                    </td>
                    <td className="px-4 py-3 font-mono">
                      {st.completedLessons}/{st.totalLessons}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-bold text-sky-700">{st.progressPct}%</span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-bold ${
                          st.averageScore >= 70
                            ? 'bg-emerald-100 text-emerald-800'
                            : st.averageScore >= 40
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {st.averageScore}/100
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono">{st.totalAttempts}</td>
                    <td className="px-4 py-3 text-slate-500">
                      {new Date(st.lastActivity).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: Entregas y errores SQL */}
      {tab === 'submissions' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={onlyFailed}
                onChange={(e) => handleFilterFailed(e.target.checked)}
                className="rounded border-slate-300"
              />
              Mostrar únicamente intentos fallidos
            </label>
          </div>

          <div className="space-y-3">
            {submissions.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-xs text-slate-500">
                Aún no hay entregas registradas con ese filtro.
              </div>
            ) : (
              submissions.map((sub) => (
                <div
                  key={sub.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      {sub.passed ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <XCircle className="h-4 w-4 text-rose-600" />
                      )}
                      <span className="font-bold text-slate-900">{sub.studentName}</span>
                      <span className="text-slate-500">en {sub.challengeTitle}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 font-bold ${
                          sub.passed
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {sub.score} pts
                      </span>
                      {sub.sqlState && (
                        <span className="rounded bg-rose-100 px-2 py-0.5 font-mono font-bold text-rose-800">
                          SQLSTATE {sub.sqlState}
                        </span>
                      )}
                      {sub.errorCategory && (
                        <span className="rounded bg-amber-100 px-2 py-0.5 font-mono text-amber-900">
                          {sub.errorCategory}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-400">
                      {new Date(sub.createdAt).toLocaleString()}
                    </span>
                  </div>

                  {sub.errorMessage && (
                    <p className="mt-2 rounded-lg bg-rose-50 px-3 py-2 font-mono text-xs text-rose-800">
                      {sub.errorMessage}
                    </p>
                  )}

                  <pre className="mt-2 max-h-40 overflow-auto rounded-lg bg-slate-950 p-3 text-xs text-slate-200">
                    <code>{sub.submittedCode}</code>
                  </pre>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Gestión de Retos */}
      {tab === 'challenges' && (
        <div className="space-y-4">
          {editing && (
            <form
              onSubmit={handleSaveChallenge}
              className="space-y-4 rounded-2xl border border-sky-300 bg-sky-50/40 p-6 shadow-sm"
            >
              <h3 className="text-base font-bold text-slate-900">
                Editar reto: {editing.moduleCode} · {editing.lessonTitle}
              </h3>
              <div>
                <label className="block text-xs font-bold text-slate-700">Título del reto</label>
                <input
                  type="text"
                  required
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700">Consigna</label>
                <textarea
                  rows={3}
                  required
                  value={editing.prompt}
                  onChange={(e) => setEditing({ ...editing, prompt: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700">Código inicial</label>
                  <textarea
                    rows={6}
                    value={editing.starterCode}
                    onChange={(e) => setEditing({ ...editing, starterCode: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-950 p-3 font-mono text-xs text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700">Setup SQL (tablas de prueba)</label>
                  <textarea
                    rows={6}
                    value={editing.setupSql}
                    onChange={(e) => setEditing({ ...editing, setupSql: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-950 p-3 font-mono text-xs text-sky-200"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={savingChallenge}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-bold text-white hover:bg-sky-500"
                >
                  <Save className="h-4 w-4" />
                  {savingChallenge ? 'Guardando...' : 'Guardar cambios'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700"
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}

          {tcChallengeId && (
            <form
              onSubmit={handleAddTestCase}
              className="space-y-3 rounded-2xl border border-indigo-300 bg-indigo-50/50 p-6 shadow-sm"
            >
              <h3 className="text-base font-bold text-slate-900">
                Agregar caso de prueba automático (Reto #{tcChallengeId})
              </h3>
              <div className="grid gap-3 md:grid-cols-2">
                <input
                  type="text"
                  required
                  placeholder="Descripción del caso de prueba"
                  value={tcDesc}
                  onChange={(e) => setTcDesc(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                />
                <select
                  value={tcType}
                  onChange={(e) => setTcType(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
                >
                  <option value="SQL_EQUALS">SQL_EQUALS (valor escalar exacto)</option>
                  <option value="SQL_ROWS_COUNT">SQL_ROWS_COUNT (cantidad de filas)</option>
                  <option value="SQL_THROWS_STATE">SQL_THROWS_STATE (excepción SQLSTATE)</option>
                  <option value="CATALOG_EXISTS">CATALOG_EXISTS (verificación pg_proc/pg_trigger)</option>
                  <option value="NOTICE_CONTAINS">NOTICE_CONTAINS (contiene texto en RAISE NOTICE)</option>
                </select>
              </div>
              <textarea
                rows={3}
                placeholder="SQL de verificación (ej. SELECT calcular_iva(200);)"
                value={tcSql}
                onChange={(e) => setTcSql(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-950 p-3 font-mono text-xs text-sky-200"
              />
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="text"
                  required
                  placeholder="Valor esperado (ej. 30.00 o P0001 o true)"
                  value={tcExpected}
                  onChange={(e) => setTcExpected(e.target.value)}
                  className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                />
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={tcWeight}
                  onChange={(e) => setTcWeight(Number(e.target.value))}
                  className="w-24 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                />
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={tcHidden}
                    onChange={(e) => setTcHidden(e.target.checked)}
                  />
                  Oculto
                </label>
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500"
                >
                  Guardar caso de prueba
                </button>
                <button
                  type="button"
                  onClick={() => setTcChallengeId(null)}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700"
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            {challenges.map((ch) => (
              <div
                key={ch.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                    <span className="rounded bg-slate-900 px-2 py-0.5 font-mono text-sky-300">
                      {ch.moduleCode} · {ch.challengeType}
                    </span>
                    <span className="text-slate-500">{ch.testCasesCount} casos de prueba</span>
                  </div>
                  <h4 className="mt-2 font-bold text-slate-900">{ch.title}</h4>
                  <p className="mt-1 line-clamp-3 text-xs text-slate-600">{ch.prompt}</p>
                </div>

                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditing(ch)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    Editar reto
                  </button>
                  <button
                    type="button"
                    onClick={() => setTcChallengeId(ch.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-800 hover:bg-indigo-100"
                  >
                    <Plus className="h-3.5 w-3.5" /> Agregar test SQL
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
