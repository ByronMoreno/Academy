import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, HelpCircle, Play, Puzzle, XCircle } from 'lucide-react';
import { api } from '../../services/api';
import type { CompleteContent, ExecuteResponse } from '../../types/api';

interface Props {
  lessonId: number;
  content: CompleteContent;
  alreadyUnlockedNext: boolean;
  onComplete: () => Promise<void>;
}

export const StageComplete: React.FC<Props> = ({
  lessonId,
  content,
  alreadyUnlockedNext,
  onComplete,
}) => {
  const [inputs, setInputs] = useState<Record<number, string>>({});
  const [checked, setChecked] = useState(false);
  const [showHints, setShowHints] = useState(false);
  const [execResult, setExecResult] = useState<ExecuteResponse | null>(null);
  const [running, setRunning] = useState(false);
  const [saving, setSaving] = useState(false);

  const blankCorrectness = useMemo(() => {
    const map: Record<number, boolean> = {};
    for (const b of content.blanks) {
      const userVal = (inputs[b.index] ?? '').trim().replace(/\s+/g, ' ');
      map[b.index] = b.acceptedAnswers.some(
        (acc) => acc.trim().replace(/\s+/g, ' ').toLowerCase() === userVal.toLowerCase()
      );
    }
    return map;
  }, [content.blanks, inputs]);

  const allCorrect = content.blanks.every((b) => blankCorrectness[b.index]);

  const assembledCode = useMemo(() => {
    let sql = content.template;
    for (const b of content.blanks) {
      sql = sql.replace(`{{${b.index}}}`, (inputs[b.index] ?? '').trim());
    }
    return sql;
  }, [content.template, content.blanks, inputs]);

  const handleVerify = async () => {
    setChecked(true);
    if (allCorrect && content.runAfterComplete) {
      setRunning(true);
      try {
        const res = await api.executeSql(assembledCode, content.setupSql || '', lessonId);
        setExecResult(res);
      } catch {
        setExecResult(null);
      } finally {
        setRunning(false);
      }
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

  // Separar la plantilla en segmentos de texto y placeholders {{0}}, {{1}}...
  const parts = content.template.split(/(\{\{\d+\}\})/g);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-amber-700">
            <Puzzle className="h-5 w-5" />
            <h3 className="text-lg font-bold">Completa el código PL/pgSQL</h3>
          </div>
          <button
            type="button"
            onClick={() => setShowHints((s) => !s)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            {showHints ? 'Ocultar pistas' : 'Ver pistas'}
          </button>
        </div>

        <p className="mt-2 text-sm text-slate-600">{content.instruction}</p>

        {/* Bloque de código con inputs inline */}
        <div className="mt-5 overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-5 font-mono text-sm leading-loose text-slate-100">
          <pre className="whitespace-pre-wrap">
            {parts.map((part, idx) => {
              const match = part.match(/^\{\{(\d+)\}\}$/);
              if (!match) {
                return <React.Fragment key={idx}>{part}</React.Fragment>;
              }
              const blankIndex = Number(match[1]);
              const blankDef = content.blanks.find((b) => b.index === blankIndex);
              const val = inputs[blankIndex] ?? '';
              const isOk = blankCorrectness[blankIndex];
              let borderCls = 'border-sky-400/70 bg-slate-800 text-sky-200 focus:border-sky-300';
              if (checked && isOk) {
                borderCls = 'border-emerald-400 bg-emerald-950/80 text-emerald-200';
              } else if (checked && !isOk) {
                borderCls = 'border-rose-400 bg-rose-950/80 text-rose-200';
              }
              return (
                <input
                  key={idx}
                  type="text"
                  value={val}
                  placeholder={blankDef?.placeholder ?? '___'}
                  onChange={(e) => {
                    setInputs((prev) => ({ ...prev, [blankIndex]: e.target.value }));
                    setChecked(false);
                  }}
                  style={{ width: `${Math.max(10, (val.length || 8) + 3)}ch` }}
                  className={`mx-1 inline-block rounded border px-2 py-0.5 font-mono text-sm outline-none transition ${borderCls}`}
                />
              );
            })}
          </pre>
        </div>

        {/* Pistas */}
        {showHints && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
            <div className="mb-2 font-bold uppercase tracking-wide text-amber-800">Pistas</div>
            <ul className="space-y-1">
              {content.blanks.map((b) => (
                <li key={b.index}>
                  <strong>Espacio {b.index + 1} ({b.placeholder}):</strong> {b.hint}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Resultado de verificación */}
        {checked && (
          <div
            className={`mt-4 flex items-center gap-2 rounded-xl border p-3.5 text-sm font-medium ${
              allCorrect
                ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                : 'border-rose-300 bg-rose-50 text-rose-900'
            }`}
          >
            {allCorrect ? (
              <>
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                <span>¡Excelente! Completaste correctamente todas las partes del bloque.</span>
              </>
            ) : (
              <>
                <XCircle className="h-5 w-5 text-rose-600" />
                <span>Alguno de los espacios no coincide. Revisa las pistas y vuelve a comprobar.</span>
              </>
            )}
          </div>
        )}

        {/* Salida real en PostgreSQL tras completar */}
        {execResult && (
          <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-emerald-300">
            <div className="mb-1 text-[11px] font-bold uppercase text-sky-400">
              Ejecutado en PostgreSQL Sandbox ({execResult.executionMs} ms)
            </div>
            {execResult.notices.map((n, i) => (
              <div key={i}>NOTICE: {n}</div>
            ))}
            {execResult.resultTables.map((t, ti) => (
              <div key={ti} className="mt-2 text-slate-200">
                {t.columns.join(' | ')} → {t.rows.map((r) => r.join(' | ')).join(' ; ')}
              </div>
            ))}
            {execResult.error && <div className="text-rose-400">{execResult.error.message}</div>}
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={running}
            onClick={handleVerify}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            <Play className="h-4 w-4" />
            {running ? 'Verificando en PostgreSQL...' : 'Verificar y ejecutar'}
          </button>

          {((checked && allCorrect) || alreadyUnlockedNext) && (
            <button
              type="button"
              disabled={saving}
              onClick={handleAdvance}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-500 disabled:opacity-60"
            >
              {saving ? 'Guardando...' : 'Continuar a Etapa 4: Programa'}
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
