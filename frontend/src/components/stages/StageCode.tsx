import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Code2, Database, HelpCircle } from 'lucide-react';
import { api } from '../../services/api';
import type { CodeContent, ExecuteResponse } from '../../types/api';
import { SqlEditorPanel } from '../editor/SqlEditorPanel';

interface Props {
  lessonId: number;
  content: CodeContent;
  alreadyUnlockedNext: boolean;
  onComplete: () => Promise<void>;
}

export const StageCode: React.FC<Props> = ({
  lessonId,
  content,
  alreadyUnlockedNext,
  onComplete,
}) => {
  const [code, setCode] = useState(content.starterCode);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<ExecuteResponse | null>(null);
  const [succeededOnce, setSucceededOnce] = useState(false);
  const [revealedHints, setRevealedHints] = useState(0);
  const [showSetup, setShowSetup] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleRun = async () => {
    setRunning(true);
    try {
      const res = await api.executeSql(code, content.setupSql || '', lessonId);
      setResult(res);
      if (res.success) {
        setSucceededOnce(true);
      }
    } catch (err) {
      setResult({
        success: false,
        executionMs: 0,
        notices: [],
        resultTables: [],
        error: {
          sqlState: 'CLIENT',
          message: err instanceof Error ? err.message : 'Error al ejecutar código',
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
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sky-700">
            <Code2 className="h-5 w-5" />
            <h3 className="text-lg font-bold">Práctica guiada en PostgreSQL real</h3>
          </div>
          <div className="flex items-center gap-2">
            {content.setupSql && (
              <button
                type="button"
                onClick={() => setShowSetup((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                <Database className="h-3.5 w-3.5 text-sky-600" />
                {showSetup ? 'Ocultar tablas' : 'Ver tablas precargadas'}
              </button>
            )}
            {content.hints.length > 0 && (
              <button
                type="button"
                onClick={() => setRevealedHints((n) => Math.min(n + 1, content.hints.length))}
                disabled={revealedHints >= content.hints.length}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-50"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                Pista ({revealedHints}/{content.hints.length})
              </button>
            )}
          </div>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-slate-700">{content.instruction}</p>
        <p className="mt-2 text-xs font-medium text-slate-500">
          Objetivo: {content.goalSummary}
          {content.sampleExpectedNotice && (
            <span className="ml-2 rounded bg-emerald-50 px-2 py-0.5 font-mono text-emerald-700">
              Referencia esperada: {content.sampleExpectedNotice}
            </span>
          )}
        </p>

        {showSetup && content.setupSql && (
          <pre className="mt-4 overflow-x-auto rounded-xl bg-slate-900 p-4 text-xs text-sky-200">
            <code>{content.setupSql}</code>
          </pre>
        )}

        {revealedHints > 0 && (
          <div className="mt-4 space-y-1.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
            {content.hints.slice(0, revealedHints).map((h, i) => (
              <div key={i}>
                <strong>Pista {i + 1}:</strong> <code className="rounded bg-amber-100 px-1.5 py-0.5">{h}</code>
              </div>
            ))}
          </div>
        )}
      </div>

      <SqlEditorPanel
        code={code}
        onChange={setCode}
        onRun={handleRun}
        onReset={() => {
          setCode(content.starterCode);
          setResult(null);
        }}
        running={running}
        notices={result?.notices ?? []}
        resultTables={result?.resultTables ?? []}
        error={result?.error ?? null}
        executionMs={result?.executionMs ?? null}
        success={result ? result.success : null}
        adaptiveTip={result?.adaptiveTip ?? null}
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <span className="text-xs text-slate-600">
          {succeededOnce || alreadyUnlockedNext ? (
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              ¡Código ejecutado sin errores en PostgreSQL! Ya puedes pasar al reto evaluado.
            </span>
          ) : (
            'Ejecuta tu solución sin errores en el sandbox para desbloquear la Etapa 5 (Reto).'
          )}
        </span>

        {(succeededOnce || alreadyUnlockedNext) && (
          <button
            type="button"
            disabled={saving}
            onClick={handleAdvance}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-500 disabled:opacity-60"
          >
            {saving ? 'Guardando...' : 'Ir a Etapa 5: Demuestra lo aprendido'}
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
};
