import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, Play, Terminal } from 'lucide-react';
import { api } from '../../services/api';
import type { ExecuteResponse, ObserveContent } from '../../types/api';

interface Props {
  lessonId: number;
  content: ObserveContent;
  alreadyUnlockedNext: boolean;
  onComplete: () => Promise<void>;
}

export const StageObserve: React.FC<Props> = ({
  lessonId,
  content,
  alreadyUnlockedNext,
  onComplete,
}) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [reachedEnd, setReachedEnd] = useState(content.lineExplanations.length <= 1);
  const [running, setRunning] = useState(false);
  const [execResult, setExecResult] = useState<ExecuteResponse | null>(null);
  const [saving, setSaving] = useState(false);

  const lines = content.code.split('\n');
  const current = content.lineExplanations[stepIdx] ?? content.lineExplanations[0];

  const goStep = (next: number) => {
    const clamped = Math.max(0, Math.min(next, content.lineExplanations.length - 1));
    setStepIdx(clamped);
    if (clamped === content.lineExplanations.length - 1) {
      setReachedEnd(true);
    }
  };

  const handleRunLive = async () => {
    setRunning(true);
    try {
      const res = await api.executeSql(content.code, content.setupSql || '', lessonId);
      setExecResult(res);
    } catch (err) {
      setExecResult({
        success: false,
        executionMs: 0,
        notices: [],
        resultTables: [],
        error: {
          sqlState: 'NETWORK',
          message: err instanceof Error ? err.message : 'Error de conexión con el sandbox',
          detail: null,
          hint: null,
          position: null,
          line: null,
          column: null,
        },
        adaptiveTip: null,
      });
    } finally {
      setRunning(false);
    }
  };

  const handleAdvance = async () => {
    setSaving(true);
    try {
      await onComplete();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-indigo-700">
            <Eye className="h-5 w-5" />
            <h3 className="text-lg font-bold">Ejemplo guiado línea por línea</h3>
          </div>
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            Paso {stepIdx + 1} de {content.lineExplanations.length}
          </span>
        </div>
        <p className="mt-2 text-sm text-slate-600">{content.intro}</p>

        {/* Código interactivo con resaltado de líneas activas */}
        <div className="mt-5 grid gap-5 lg:grid-cols-5">
          <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950 lg:col-span-3">
            <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-4 py-2 text-xs text-slate-300">
              <span className="font-semibold">Código PL/pgSQL</span>
              <button
                type="button"
                onClick={handleRunLive}
                disabled={running}
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1 text-xs font-semibold text-white hover:bg-sky-500 disabled:opacity-50"
              >
                <Play className="h-3.5 w-3.5" />
                {running ? 'Ejecutando...' : 'Ejecutar en vivo'}
              </button>
            </div>
            <div className="overflow-x-auto py-3 font-mono text-sm">
              {lines.map((line, i) => {
                const lineNum = i + 1;
                const active =
                  current && lineNum >= current.lineStart && lineNum <= current.lineEnd;
                return (
                  <div
                    key={i}
                    className={`flex px-4 py-0.5 transition-colors ${
                      active
                        ? 'border-l-4 border-sky-400 bg-sky-500/20 text-white'
                        : 'border-l-4 border-transparent text-slate-400'
                    }`}
                  >
                    <span className="mr-4 w-6 shrink-0 select-none text-right text-xs text-slate-500">
                      {lineNum}
                    </span>
                    <span className="whitespace-pre">{line || ' '}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Panel de explicación del paso actual */}
          <div className="flex flex-col justify-between rounded-xl border border-indigo-200 bg-indigo-50/60 p-5 lg:col-span-2">
            {current && (
              <div className="space-y-3">
                <span className="inline-block rounded-md bg-indigo-600 px-2.5 py-0.5 text-xs font-bold text-white">
                  Líneas {current.lineStart}
                  {current.lineEnd > current.lineStart ? `–${current.lineEnd}` : ''}
                </span>
                <h4 className="text-base font-bold text-slate-900">{current.title}</h4>
                <p className="text-sm leading-relaxed text-slate-700">{current.explanation}</p>

                <div className="rounded-lg border border-indigo-200 bg-white p-3">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                    Estado en PostgreSQL
                  </div>
                  <div className="mt-1 font-mono text-xs text-slate-800">
                    {current.stateSnapshot}
                  </div>
                </div>
              </div>
            )}

            <div className="mt-5 flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={stepIdx === 0}
                onClick={() => goStep(stepIdx - 1)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Anterior
              </button>
              <button
                type="button"
                disabled={stepIdx === content.lineExplanations.length - 1}
                onClick={() => goStep(stepIdx + 1)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-40"
              >
                Siguiente paso
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Salida esperada o salida real en vivo */}
        <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-slate-200">
          <div className="mb-2 flex items-center gap-2 text-sky-400">
            <Terminal className="h-4 w-4" />
            <span className="font-sans font-semibold">
              {execResult ? `Salida real de PostgreSQL (${execResult.executionMs} ms)` : 'Salida esperada de PostgreSQL'}
            </span>
          </div>

          {!execResult ? (
            <pre className="whitespace-pre-wrap text-emerald-300">{content.expectedOutput}</pre>
          ) : execResult.success ? (
            <div className="space-y-2">
              {execResult.notices.map((n, i) => (
                <div key={i} className="text-emerald-300">
                  NOTICE: {n}
                </div>
              ))}
              {execResult.resultTables.map((t, ti) => (
                <div key={ti} className="overflow-x-auto">
                  <table className="min-w-full border border-slate-800 text-left">
                    <thead className="bg-slate-900 text-sky-300">
                      <tr>
                        {t.columns.map((c, ci) => (
                          <th key={ci} className="px-2.5 py-1.5">{c}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {t.rows.map((r, ri) => (
                        <tr key={ri} className="border-t border-slate-800">
                          {r.map((cell, ci) => (
                            <td key={ci} className="px-2.5 py-1">{cell}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-rose-400">{execResult.error?.message}</div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-between">
          <p className="text-xs text-slate-500">
            {reachedEnd || alreadyUnlockedNext ? (
              <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                Recorrido guiado completado.
              </span>
            ) : (
              'Avanza hasta el último paso para desbloquear la Etapa 3.'
            )}
          </p>

          {(reachedEnd || alreadyUnlockedNext) && (
            <button
              type="button"
              disabled={saving}
              onClick={handleAdvance}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-500 disabled:opacity-60"
            >
              {saving ? 'Guardando...' : 'Continuar a Etapa 3: Completa'}
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
