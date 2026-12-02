import React, { useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Copy, Check, XCircle } from 'lucide-react';
import type { LearnContent } from '../../types/api';

interface Props {
  content: LearnContent;
  alreadyUnlockedNext: boolean;
  onComplete: () => Promise<void>;
}

export const StageLearn: React.FC<Props> = ({ content, alreadyUnlockedNext, onComplete }) => {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [checked, setChecked] = useState(false);
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);

  const allAnswered = content.quiz.every((q) => answers[q.id] !== undefined);
  const allCorrect =
    content.quiz.length === 0 ||
    content.quiz.every((q) => answers[q.id] === q.correctIndex);

  const handleCopy = () => {
    navigator.clipboard.writeText(content.syntaxCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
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
      {/* Explicación principal */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-3 flex items-center gap-2 text-sky-700">
          <BookOpen className="h-5 w-5" />
          <h3 className="text-lg font-bold">Concepto clave en PostgreSQL</h3>
        </div>
        <p className="leading-relaxed text-slate-700">{content.summary}</p>

        {content.whenToUse?.length > 0 && (
          <div className="mt-5">
            <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              ¿Cuándo se utiliza?
            </h4>
            <ul className="space-y-1.5 text-sm text-slate-700">
              {content.whenToUse.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Bloque de sintaxis */}
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 shadow-md">
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-4 py-2.5">
          <span className="text-xs font-semibold text-sky-300">Sintaxis estándar PL/pgSQL</span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-md bg-slate-800 px-2.5 py-1 text-xs text-slate-300 hover:bg-slate-700"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copiado' : 'Copiar'}
          </button>
        </div>
        <pre className="overflow-x-auto p-5 text-sm leading-relaxed text-slate-100">
          <code>{content.syntaxCode}</code>
        </pre>
      </div>

      {/* Tarjetas de partes clave */}
      <div className="grid gap-3 sm:grid-cols-2">
        {content.keyPoints.map((kp, i) => (
          <div key={i} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="inline-block rounded-md bg-sky-50 px-2.5 py-0.5 font-mono text-xs font-bold text-sky-800">
              {kp.label}
            </div>
            <p className="mt-2 text-sm text-slate-600">{kp.detail}</p>
          </div>
        ))}
      </div>

      {/* Micro-quiz de comprobación */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-base font-bold text-slate-900">
          Comprueba tu comprensión antes de pasar a la Etapa 2
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Responde correctamente todas las preguntas para desbloquear el ejemplo guiado paso a paso.
        </p>

        <div className="mt-5 space-y-5">
          {content.quiz.map((q, qIdx) => {
            const selected = answers[q.id];
            const isCorrect = selected === q.correctIndex;
            return (
              <div key={q.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <p className="font-semibold text-slate-900">
                  {qIdx + 1}. {q.question}
                </p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt, optIdx) => {
                    const chosen = selected === optIdx;
                    let cls =
                      'border-slate-200 bg-white text-slate-800 hover:border-sky-400 hover:bg-sky-50/40';
                    if (checked && chosen && isCorrect) {
                      cls = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold';
                    } else if (checked && chosen && !isCorrect) {
                      cls = 'border-rose-400 bg-rose-50 text-rose-900';
                    } else if (chosen) {
                      cls = 'border-sky-600 bg-sky-50 text-sky-900 font-semibold ring-1 ring-sky-500';
                    }
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => {
                          setAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
                          setChecked(false);
                        }}
                        className={`rounded-lg border px-3.5 py-2.5 text-left text-sm transition ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {checked && selected !== undefined && (
                  <div
                    className={`mt-3 flex items-start gap-2 rounded-lg p-2.5 text-xs ${
                      isCorrect
                        ? 'bg-emerald-100/80 text-emerald-900'
                        : 'bg-rose-100/80 text-rose-900'
                    }`}
                  >
                    {isCorrect ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    ) : (
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                    )}
                    <span>
                      {isCorrect ? q.explanation : 'Respuesta incorrecta. Revisa la sintaxis e inténtalo de nuevo.'}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={!allAnswered}
            onClick={() => setChecked(true)}
            className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-40"
          >
            Comprobar respuestas
          </button>

          {((checked && allCorrect) || alreadyUnlockedNext) && (
            <button
              type="button"
              disabled={saving}
              onClick={handleAdvance}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-500 disabled:opacity-60"
            >
              {saving ? 'Guardando...' : 'Continuar a Etapa 2: Observa'}
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
