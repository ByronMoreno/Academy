import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Code2,
  Eye,
  Lock,
  Puzzle,
} from 'lucide-react';
import { api } from '../services/api';
import type {
  ChallengeStageContent,
  CodeContent,
  CompleteContent,
  LearnContent,
  LessonDetail,
  ObserveContent,
} from '../types/api';
import { StageLearn } from '../components/stages/StageLearn';
import { StageObserve } from '../components/stages/StageObserve';
import { StageComplete } from '../components/stages/StageComplete';
import { StageCode } from '../components/stages/StageCode';
import { StageChallenge } from '../components/stages/StageChallenge';

const stageMeta = [
  { num: 1, label: 'Aprende', icon: BookOpen },
  { num: 2, label: 'Observa', icon: Eye },
  { num: 3, label: 'Completa', icon: Puzzle },
  { num: 4, label: 'Programa', icon: Code2 },
  { num: 5, label: 'Demuestra', icon: Award },
];

export const LessonPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [lesson, setLesson] = useState<LessonDetail | null>(null);
  const [activeStage, setActiveStage] = useState<number>(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadLesson = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    try {
      const data = await api.getLesson(slug);
      setLesson(data);
      setActiveStage(Math.min(Math.max(data.highestStage, 1), 5));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo cargar la lección.');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadLesson();
  }, [loadLesson]);

  const handleStageComplete = async (stageNum: number) => {
    if (!lesson) return;
    const res = await api.completeStage(lesson.id, stageNum);
    setLesson((prev) =>
      prev ? { ...prev, highestStage: res.highestStage, completed: res.completed } : prev
    );
    setActiveStage(Math.min(stageNum + 1, 5));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-16 text-center text-sm text-slate-500">
        Cargando lección interactiva...
      </div>
    );
  }

  if (error || !lesson) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-12 space-y-4">
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
          {error ?? 'Lección no encontrada.'}
        </div>
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-sky-700">
          <ArrowLeft className="h-4 w-4" /> Volver a la ruta de aprendizaje
        </Link>
      </div>
    );
  }

  const currentStep = lesson.steps.find((s) => s.stageNumber === activeStage);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      {/* Cabecera de la lección */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Volver a los módulos
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-slate-900 px-2 py-0.5 font-mono text-[11px] font-bold text-sky-300">
              {lesson.moduleCode} · Lección {lesson.orderIndex}
            </span>
            <span className="text-xs font-medium text-slate-500">{lesson.moduleTitle}</span>
            {lesson.completed && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                <CheckCircle2 className="h-3.5 w-3.5" /> Completada ({lesson.bestScore} pts)
              </span>
            )}
          </div>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900">{lesson.title}</h1>
          <p className="mt-1 text-sm text-slate-600">{lesson.objective}</p>
        </div>
      </div>

      {/* Stepper de las 5 etapas obligatorias */}
      <nav className="grid grid-cols-5 gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
        {stageMeta.map((st) => {
          const unlocked = st.num <= lesson.highestStage;
          const isCurrent = st.num === activeStage;
          const isDone = st.num < lesson.highestStage || (st.num === 5 && lesson.completed);
          const Icon = st.icon;

          return (
            <button
              key={st.num}
              type="button"
              disabled={!unlocked}
              onClick={() => unlocked && setActiveStage(st.num)}
              className={`flex flex-col items-center justify-center gap-1 rounded-xl px-2 py-2.5 text-xs font-semibold transition sm:flex-row sm:gap-2 ${
                isCurrent
                  ? 'bg-sky-600 text-white shadow-sm'
                  : isDone
                    ? 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                    : unlocked
                      ? 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                      : 'cursor-not-allowed bg-slate-50/50 text-slate-400'
              }`}
            >
              {!unlocked ? (
                <Lock className="h-4 w-4" />
              ) : isDone && !isCurrent ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              ) : (
                <Icon className="h-4 w-4" />
              )}
              <span className="hidden md:inline">
                {st.num}. {st.label}
              </span>
              <span className="md:hidden">{st.num}</span>
            </button>
          );
        })}
      </nav>

      {/* Contenido de la etapa activa */}
      {currentStep && (
        <div>
          {activeStage === 1 && (
            <StageLearn
              key={`${lesson.id}-1`}
              content={currentStep.content as LearnContent}
              alreadyUnlockedNext={lesson.highestStage > 1}
              onComplete={() => handleStageComplete(1)}
            />
          )}
          {activeStage === 2 && (
            <StageObserve
              key={`${lesson.id}-2`}
              lessonId={lesson.id}
              content={currentStep.content as ObserveContent}
              alreadyUnlockedNext={lesson.highestStage > 2}
              onComplete={() => handleStageComplete(2)}
            />
          )}
          {activeStage === 3 && (
            <StageComplete
              key={`${lesson.id}-3`}
              lessonId={lesson.id}
              content={currentStep.content as CompleteContent}
              alreadyUnlockedNext={lesson.highestStage > 3}
              onComplete={() => handleStageComplete(3)}
            />
          )}
          {activeStage === 4 && (
            <StageCode
              key={`${lesson.id}-4`}
              lessonId={lesson.id}
              content={currentStep.content as CodeContent}
              alreadyUnlockedNext={lesson.highestStage > 4}
              onComplete={() => handleStageComplete(4)}
            />
          )}
          {activeStage === 5 && lesson.challenge && (
            <StageChallenge
              key={`${lesson.id}-5`}
              challenge={lesson.challenge}
              stageContent={currentStep.content as ChallengeStageContent}
              nextLessonSlug={lesson.nextLessonSlug}
              onChallengePassed={() =>
                setLesson((prev) => (prev ? { ...prev, completed: true, bestScore: 100 } : prev))
              }
            />
          )}
        </div>
      )}
    </div>
  );
};
