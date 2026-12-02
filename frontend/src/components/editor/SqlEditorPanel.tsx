import React, { useEffect, useRef } from 'react';
import Editor, { type OnMount } from '@monaco-editor/react';
import type * as Monaco from 'monaco-editor';
import { AlertCircle, CheckCircle2, Clock, Play, RotateCcw, Terminal } from 'lucide-react';
import type { AdaptiveTip, ResultTable, SqlErrorInfo } from '../../types/api';
import { AdaptiveTipCard } from './AdaptiveTipCard';

interface Props {
  code: string;
  onChange: (value: string) => void;
  onRun: () => void;
  onReset: () => void;
  running: boolean;
  runLabel?: string;
  secondaryAction?: React.ReactNode;
  height?: string;
  notices?: string[];
  resultTables?: ResultTable[];
  error?: SqlErrorInfo | null;
  executionMs?: number | null;
  success?: boolean | null;
  adaptiveTip?: AdaptiveTip | null;
}

export const SqlEditorPanel: React.FC<Props> = ({
  code,
  onChange,
  onRun,
  onReset,
  running,
  runLabel = 'Ejecutar en PostgreSQL',
  secondaryAction,
  height = '320px',
  notices = [],
  resultTables = [],
  error = null,
  executionMs = null,
  success = null,
  adaptiveTip = null,
}) => {
  const editorRef = useRef<Monaco.editor.IStandaloneCodeEditor | null>(null);
  const monacoRef = useRef<typeof Monaco | null>(null);

  const handleMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
  };

  // Resaltar línea exacta del error devuelto por PostgreSQL en Monaco
  useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    if (!editor || !monaco) return;
    const model = editor.getModel();
    if (!model) return;

    if (error && error.line) {
      const lineNum = Math.min(error.line, model.getLineCount());
      const colNum = error.column ?? 1;
      monaco.editor.setModelMarkers(model, 'postgresql', [
        {
          startLineNumber: lineNum,
          startColumn: colNum,
          endLineNumber: lineNum,
          endColumn: model.getLineMaxColumn(lineNum),
          message: `[${error.sqlState ?? 'SQL'}] ${error.message}`,
          severity: monaco.MarkerSeverity.Error,
        },
      ]);
    } else {
      monaco.editor.setModelMarkers(model, 'postgresql', []);
    }
  }, [error]);

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950 shadow-lg">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900 px-4 py-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
            <Terminal className="h-4 w-4 text-sky-400" />
            <span>Editor PL/pgSQL</span>
            <span className="rounded bg-sky-500/15 px-2 py-0.5 text-[11px] font-medium text-sky-300">
              PostgreSQL 16 Sandbox
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onReset}
              disabled={running}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700 disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reiniciar
            </button>
            <button
              type="button"
              onClick={onRun}
              disabled={running}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-sky-500 disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5" />
              {running ? 'Ejecutando...' : runLabel}
            </button>
            {secondaryAction}
          </div>
        </div>

        {/* Monaco Editor */}
        <Editor
          height={height}
          defaultLanguage="pgsql"
          theme="vs-dark"
          value={code}
          onChange={(v) => onChange(v ?? '')}
          onMount={handleMount}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            lineNumbers: 'on',
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 4,
            padding: { top: 12, bottom: 12 },
            wordWrap: 'on',
          }}
        />

        {/* Consola de salida PostgreSQL */}
        {(success !== null || error || notices.length > 0 || resultTables.length > 0) && (
          <div className="border-t border-slate-800 bg-slate-950 p-4 text-xs">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2 font-semibold">
                {success ? (
                  <span className="inline-flex items-center gap-1.5 text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" />
                    Ejecución exitosa en PostgreSQL
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-rose-400">
                    <AlertCircle className="h-4 w-4" />
                    Error de ejecución {error?.sqlState ? `(SQLSTATE ${error.sqlState})` : ''}
                  </span>
                )}
              </div>
              {executionMs !== null && (
                <span className="inline-flex items-center gap-1 text-slate-400">
                  <Clock className="h-3.5 w-3.5" />
                  {executionMs} ms
                </span>
              )}
            </div>

            {error && (
              <div className="mb-3 rounded-lg border border-rose-500/40 bg-rose-950/50 p-3 text-rose-200">
                <p className="font-mono font-semibold">
                  {error.line ? `Línea ${error.line}, Col ${error.column ?? 1}: ` : ''}
                  {error.message}
                </p>
                {error.detail && <p className="mt-1 text-rose-300/90">Detalle: {error.detail}</p>}
                {error.hint && <p className="mt-1 text-amber-300">Sugerencia PG: {error.hint}</p>}
              </div>
            )}

            {notices.length > 0 && (
              <div className="mb-3 space-y-1 rounded-lg border border-emerald-500/20 bg-slate-900 p-3 font-mono">
                <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Mensajes RAISE NOTICE
                </div>
                {notices.map((n, idx) => (
                  <div key={idx} className="text-emerald-300">
                    <span className="text-slate-500">NOTICE:</span> {n}
                  </div>
                ))}
              </div>
            )}

            {resultTables.map((table, tIdx) => (
              <div key={tIdx} className="mb-3 overflow-x-auto rounded-lg border border-slate-800">
                <table className="min-w-full divide-y divide-slate-800 text-left font-mono text-xs">
                  <thead className="bg-slate-900 text-sky-300">
                    <tr>
                      {table.columns.map((col, cIdx) => (
                        <th key={cIdx} className="px-3 py-2 font-semibold">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 bg-slate-950 text-slate-200">
                    {table.rows.length === 0 ? (
                      <tr>
                        <td
                          colSpan={table.columns.length}
                          className="px-3 py-2 italic text-slate-500"
                        >
                          (0 filas)
                        </td>
                      </tr>
                    ) : (
                      table.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-slate-900/60">
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className="px-3 py-1.5">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
                {table.truncated && (
                  <div className="bg-slate-900 px-3 py-1 text-[11px] text-amber-400">
                    Salida truncada al límite máximo de filas del sandbox.
                  </div>
                )}
              </div>
            ))}

            {success && notices.length === 0 && resultTables.length === 0 && (
              <p className="font-mono text-slate-400">
                Sentencia ejecutada sin filas ni mensajes NOTICE.
              </p>
            )}
          </div>
        )}
      </div>

      {adaptiveTip && <AdaptiveTipCard tip={adaptiveTip} />}
    </div>
  );
};
