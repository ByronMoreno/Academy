import React from 'react';
import { AlertTriangle, Lightbulb, Sparkles } from 'lucide-react';
import type { AdaptiveTip } from '../../types/api';

interface Props {
  tip: AdaptiveTip;
}

export const AdaptiveTipCard: React.FC<Props> = ({ tip }) => {
  const escalated = tip.escalated;

  return (
    <div
      className={`rounded-xl border p-4 shadow-sm ${
        escalated
          ? 'border-amber-400 bg-amber-50/90 text-amber-950'
          : 'border-sky-200 bg-sky-50/90 text-slate-900'
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
            escalated ? 'bg-amber-500 text-white' : 'bg-sky-600 text-white'
          }`}
        >
          {escalated ? <AlertTriangle className="h-4 w-4" /> : <Lightbulb className="h-4 w-4" />}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${
                escalated
                  ? 'bg-amber-200 text-amber-900'
                  : 'bg-sky-200 text-sky-900'
              }`}
            >
              <Sparkles className="h-3 w-3" />
              {escalated
                ? `Refuerzo adaptativo PostgreSQL (${tip.occurrences} intentos)`
                : 'Diagnóstico PostgreSQL'}
            </span>
            <h4 className="text-sm font-bold">{tip.title}</h4>
          </div>

          <p className="text-sm leading-relaxed opacity-90">{tip.explanation}</p>

          {tip.syntaxExample && (
            <pre className="overflow-x-auto rounded-lg bg-slate-900 p-3 text-xs leading-relaxed text-sky-200">
              <code>{tip.syntaxExample}</code>
            </pre>
          )}

          <p className="text-xs font-semibold">
            Siguiente paso sugerido: <span className="font-normal">{tip.nextStepHint}</span>
          </p>
        </div>
      </div>
    </div>
  );
};
