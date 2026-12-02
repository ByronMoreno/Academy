import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Database,
  EyeOff,
  History,
  Send,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { api } from '../../services/api';
import type {
  ChallengeDetail,
  ChallengeStageContent,
  ExecuteResponse,
  SubmissionHistoryItem,
  SubmitChallengeResponse,
} from '../../types/api';
import { SqlEditorPanel } from '../editor/SqlEditorPanel';

interface Props {
  challenge: ChallengeDetail;
  stageContent: ChallengeStageContent;
  nextLessonSlug: string | null;
  onChallengePassed: () => void;
}

export const StageChallenge: React.FC<Props> = ({
  challenge,
  stageContent,
  nextLessonSlug,
  onChallengePassed,
}) => {
  const [code, setCode] = useState(challenge.starterCode);
  const [busy, setBusy] = useState(false);
  const [dryRun, setDryRun] = useState<ExecuteResponse | null>(null);
  const [submission, setSubmission] = useState<SubmitChallengeResponse | null>(null);
  const [history, setHistory] = useState<SubmissionHistoryItem[]>([]);
  const [showSchema, setShowSchema] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const loadHistory = () => {
    api
      .getChallengeSubmissions(challenge.id)
      .then(setHistory)
      .catch(() => setHistory([]));
  };

  useEffect(() => {
    setCode(challenge.starterCode);
    setDryRun(null);
    setSubmission(null);
    loadHistory();
  }, [challenge.id]);

  const handleDryRun = async () => {
    setBusy(true);
    setSubmission(null);
    try {
      const res = await api.executeSql(code, challenge.setupSql || '');
      setDryRun(res);
    } catch (err) {
      setDryRun({
        success: false,
        executionMs: 0,
        notices: [],
        resultTables: [],
        error: {
          sqlState: 'CLIENT',
          message: err instanceof Error ? err.message : 'Error de conexión',
          detail: null,
          hint: null,
          position: null,
          line: null,
          column: null,
        },
        adaptiveTip: null,
      });
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async () => {
    setBusy(true);
    setDryRun(null);
    try {
      const res = await api.submitChallenge(challenge.id, code);
      setSubmission(res);
      loadHistory();
      if (res.passed) {
        onChallengePassed();
      }
    } catch (err) {
      setDryRun({
        success: false,
        executionMs: 0,
        notices: [],
        resultTables: [],
        error: {
          sqlState: 'CLIENT',
          message: err instanceof Error ? err.message : 'Error al evaluar el reto',
          detail: null,
          hint: null,
          position: null,
          line: null,
          column: null,
        },
        adaptiveTip: null,
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Enunciado del reto */}
      <div className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-white to-indigo-50/40 p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-0.5 text-xs font-bold text-indigo-800">
              <Award className="h-3.5 w-3.5" />
              Reto Evaluado Automáticamente · {challenge.maxScore} pts
            </span>
            <h3 className="mt-2 text-xl font-bold text-slate-900">{challenge.title}</h3>
          </div>

          <div className="flex flex-wrap gap-2">
            {challenge.setupSql && (
              <button
                type="button"
                onClick={() => setShowSchema((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Database className="h-3.5 w-3.5 text-sky-600" />
                {showSchema ? 'Ocultar esquema SQL' : 'Ver esquema de tablas'}
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowHistory((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <History className="h-3.5 w-3.5 text-indigo-600" />
              Intentos ({history.length})
            </button>
            {challenge.solutionReference && (
              <button
                type="button"
                onClick={() => setShowSolution((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800"
              >
                {showSolution ? 'Ocultar solución docente' : 'Solución docente'}
              </button>
            )}
          </div>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-slate-700">{challenge.prompt}</p>

        {stageContent?.rubric?.length > 0 && (
          <div className="mt-4 rounded-xl border border-slate-200 bg-white/80 p-4">
            <div className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              Criterios de evaluación en PostgreSQL
            </div>
            <ul className="space-y-1 text-xs text-slate-700">
              {stageContent.rubric.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {showSchema && challenge.setupSql && (
          <pre className="mt-4 overflow-x-auto rounded-xl bg-slate-900 p-4 text-xs text-sky-200">
            <code>{challenge.setupSql}</code>
          </pre>
        )}

        {showSolution && challenge.solutionReference && (
          <pre className="mt-4 overflow-x-auto rounded-xl bg-emerald-950 p-4 text-xs text-emerald-200">
            <code>{challenge.solutionReference}</code>
          </pre>
        )}
      </div>

      {/* Editor + Botón de Evaluación */}
      <SqlEditorPanel
        code={code}
        onChange={setCode}
        onRun={handleDryRun}
        onReset={() => {
          setCode(challenge.starterCode);
          setDryRun(null);
          setSubmission(null);
        }}
        running={busy}
        runLabel="Probar código"
        height="340px"
        notices={submission?.notices ?? dryRun?.notices ?? []}
        resultTables={dryRun?.resultTables ?? []}
        error={submission?.error ?? dryRun?.error ?? null}
        executionMs={submission?.executionMs ?? dryRun?.executionMs ?? null}
        success={
          submission ? submission.error === null : dryRun ? dryRun.success : null
        }
        adaptiveTip={submission?.adaptiveTip ?? dryRun?.adaptiveTip ?? null}
        secondaryAction={
          <button
            type="button"
            disabled={busy}
            onClick={handleSubmit}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-500 disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            {busy ? 'Evaluando...' : 'Evaluar y enviar reto'}
          </button>
        }
      />

      {/* Resultados de los casos de prueba automáticos */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-base font-bold text-slate-900">
            Casos de prueba automáticos ({challenge.testCases.length})
          </h4>
          {submission && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold ${
                submission.passed
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-rose-100 text-rose-800'
              }`}
            >
              {submission.passed ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : (
                <XCircle className="h-4 w-4" />
              )}
              Puntaje: {submission.score} / {submission.maxScore}
            </span>
          )}
        </div>

        <div className="mt-4 space-y-2.5">
          {submission
            ? submission.testResults.map((tr) => (
                <div
                  key={tr.testCaseId}
                  className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 ${
                    tr.passed
                      ? 'border-emerald-200 bg-emerald-50/70'
                      : 'border-rose-200 bg-rose-50/70'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {tr.passed ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    ) : (
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                    )}
                    <div>
                      <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                        <span>{tr.description}</span>
                        {tr.hidden && (
                          <span className="inline-flex items-center gap-1 rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
                            <EyeOff className="h-3 w-3" /> Oculto
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600">{tr.detail}</p>
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-xs font-bold text-slate-600">
                    {tr.passed ? `+${tr.weight}` : `0/${tr.weight}`}
                  </span>
                </div>
              ))
            : challenge.testCases.map((tc) => (
                <div
                  key={tc.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm"
                >
                  <div className="flex items-center gap-2 text-slate-700">
                    <span className="h-2 w-2 rounded-full bg-slate-400" />
                    <span>{tc.description}</span>
                    {tc.hidden && (
                      <span className="inline-flex items-center gap-1 rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                        <EyeOff className="h-3 w-3" /> Caso límite oculto
                      </span>
                    )}
                  </div>
                  <span className="font-mono text-xs text-slate-500">{tc.weight} pts</span>
                </div>
              ))}
        </div>

        {/* Banner de éxito + desbloqueo de siguiente lección */}
        {submission?.passed && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-300 bg-emerald-50 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-white">
                <Award className="h-5 w-5" />
              </div>
              <div>
                <h5 className="font-bold text-emerald-950">¡Reto superado al 100%!</h5>
                <p className="text-xs text-emerald-800">
                  Has demostrado dominio práctico en PostgreSQL y desbloqueado el siguiente nivel.
                </p>
              </div>
            </div>
            {nextLessonSlug ? (
              <Link
                to={`/leccion/${nextLessonSlug}`}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-500"
              >
                Siguiente lección
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-500"
              >
                Volver al mapa de módulos
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        )}
      </div>

      {/* Historial de intentos del estudiante */}
      {showHistory && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h4 className="mb-3 text-sm font-bold text-slate-900">Tus últimos intentos</h4>
          {history.length === 0 ? (
            <p className="text-xs text-slate-500">Aún no has enviado intentos para este reto.</p>
          ) : (
            <div className="space-y-2">
              {history.map((h) => (
                <div
                  key={h.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 font-bold ${
                        h.passed
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {h.passed ? 'APROBADO' : `${h.score} pts`}
                    </span>
                    <span className="text-slate-600">
                      {new Date(h.createdAt).toLocaleString()}
                    </span>
                    {h.sqlState && (
                      <span className="font-mono text-rose-700">SQLSTATE {h.sqlState}</span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setCode(h.submittedCode)}
                    className="font-semibold text-sky-700 hover:underline"
                  >
                    Cargar en editor
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
