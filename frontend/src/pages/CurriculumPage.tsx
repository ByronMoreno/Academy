import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Code2,
  Lock,
  Terminal,
  Zap,
} from 'lucide-react';
import { api } from '../services/api';
import type { ModuleWithLessons } from '../types/api';

const levelColors: Record<string, string> = {
  PRINCIPIANTE: 'bg-emerald-100 text-emerald-800',
  INTERMEDIO: 'bg-sky-100 text-sky-800',
  AVANZADO: 'bg-indigo-100 text-indigo-800',
};

const moduleIcons: Record<string, React.FC<{ className?: string }>> = {
  terminal: Terminal,
  'function-square': Code2,
  zap: Zap,
};

export const CurriculumPage: React.FC = () => {
  const [modules, setModules] = useState<ModuleWithLessons[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getModules()
      .then(setModules)
      .catch((e) => setError(e instanceof Error ? e.message : 'Error cargando módulos'))
      .finally(() => setLoading(false));
  }, []);

  const totalLessons = modules.reduce((acc, m) => acc + m.totalLessons, 0);
  const completedLessons = modules.reduce((acc, m) => acc + m.completedLessons, 0);
  const overallPct = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
  const avgMastery =
    modules.length > 0
      ? Math.round(modules.reduce((acc, m) => acc + m.masteryPercent, 0) / modules.length)
      : 0;

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-6 py-16 text-center text-sm text-slate-500">
        Cargando tu ruta de aprendizaje en PostgreSQL...
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-12">
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
      {/* Banner superior de progreso */}
      <section className="rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-sky-950 p-6 text-white shadow-xl sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-2xl">
            <span className="inline-block rounded-full bg-sky-500/20 px-3 py-1 text-xs font-semibold text-sky-300">
              Ruta Interactiva MVP · 3 Módulos Esenciales
            </span>
            <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">
              Domina PL/pgSQL paso a paso en PostgreSQL real
            </h1>
            <p className="mt-2 text-sm text-slate-300">
              Cada lección consta de 5 etapas obligatorias: <strong>Aprende → Observa → Completa → Programa → Demuestra</strong>. Supera el reto evaluado para desbloquear la siguiente lección.
            </p>
          </div>

          <div className="flex items-center gap-5 rounded-2xl border border-white/10 bg-white/5 px-6 py-4">
            <div>
              <div className="text-xs text-slate-400">Avance total</div>
              <div className="text-2xl font-extrabold text-sky-400">{overallPct}%</div>
              <div className="text-[11px] text-slate-400">
                {completedLessons}/{totalLessons} lecciones
              </div>
            </div>
            <div className="h-10 w-px bg-white/10" />
            <div>
              <div className="text-xs text-slate-400">Dominio</div>
              <div className="text-2xl font-extrabold text-emerald-400">{avgMastery}%</div>
              <div className="text-[11px] text-slate-400">Promedio retos</div>
            </div>
          </div>
        </div>

        <div className="mt-6 h-2.5 overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all duration-500"
            style={{ width: `${overallPct}%` }}
          />
        </div>
      </section>

      {/* Lista de los 3 módulos */}
      <div className="space-y-6">
        {modules.map((mod) => {
          const Icon = moduleIcons[mod.icon] ?? Terminal;
          return (
            <section
              key={mod.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              <div className="border-b border-slate-100 bg-slate-50/70 p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-sky-400 shadow">
                      <Icon className="h-6 w-6" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-500">
                          {mod.code}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            levelColors[mod.level] ?? 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {mod.level}
                        </span>
                      </div>
                      <h2 className="mt-1 text-xl font-bold text-slate-900">{mod.title}</h2>
                      <p className="mt-1 text-sm text-slate-600">{mod.description}</p>
                    </div>
                  </div>

                  <div className="min-w-[150px] text-right">
                    <div className="text-xs font-semibold text-slate-500">
                      Dominio del módulo
                    </div>
                    <div className="text-xl font-extrabold text-slate-900">
                      {mod.masteryPercent}%
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-sky-600"
                        style={{ width: `${mod.masteryPercent}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="divide-y divide-slate-100">
                {mod.lessons.map((lesson) => (
                  <div
                    key={lesson.id}
                    className={`flex flex-wrap items-center justify-between gap-4 px-6 py-4 transition ${
                      lesson.unlocked ? 'hover:bg-slate-50/80' : 'bg-slate-50/40 opacity-65'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                          lesson.completed
                            ? 'bg-emerald-100 text-emerald-700'
                            : lesson.unlocked
                              ? 'bg-sky-100 text-sky-700'
                              : 'bg-slate-200 text-slate-500'
                        }`}
                      >
                        {lesson.completed ? (
                          <CheckCircle2 className="h-5 w-5" />
                        ) : lesson.unlocked ? (
                          lesson.orderIndex
                        ) : (
                          <Lock className="h-4 w-4" />
                        )}
                      </div>

                      <div>
                        <h3 className="font-bold text-slate-900">{lesson.title}</h3>
                        <p className="mt-0.5 text-xs text-slate-600">{lesson.objective}</p>
                        <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] font-medium text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" /> {lesson.estimatedMinutes} min
                          </span>
                          <span>Etapa {lesson.highestStage}/5</span>
                          {lesson.bestScore > 0 && (
                            <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                              <Award className="h-3.5 w-3.5" /> {lesson.bestScore}/100 pts
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div>
                      {lesson.unlocked ? (
                        <Link
                          to={`/leccion/${lesson.slug}`}
                          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                            lesson.completed
                              ? 'border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                              : 'bg-sky-600 text-white shadow-sm hover:bg-sky-500'
                          }`}
                        >
                          {lesson.completed ? 'Repasar' : lesson.highestStage > 1 ? 'Continuar' : 'Comenzar'}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-500">
                          <Lock className="h-3.5 w-3.5" /> Bloqueada
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
