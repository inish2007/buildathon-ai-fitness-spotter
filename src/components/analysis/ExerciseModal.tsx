import React, { useEffect } from 'react';
import { CheckCircle2, Clock, Target, X } from 'lucide-react';
import { CorrectiveExercise } from '../../types/analysis';

interface ExerciseModalProps {
  exercise: CorrectiveExercise | null;
  onClose: () => void;
}

export const ExerciseModal: React.FC<ExerciseModalProps> = ({
  exercise,
  onClose,
}) => {
  useEffect(() => {
    if (!exercise) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [exercise, onClose]);

  if (!exercise) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exercise-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-white/10 bg-[#12151B] p-5 sm:p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#A3FF12]/10 border border-[#A3FF12]/25 px-2.5 py-0.5 text-[11px] font-medium text-[#B8FF3B]">
              <Target className="h-3 w-3" />
              {exercise.targetArea}
            </span>
            <h3
              id="exercise-modal-title"
              className="mt-2.5 text-lg font-semibold text-white"
            >
              {exercise.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close exercise details"
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-2 text-xs text-zinc-300 leading-relaxed">
          {exercise.description}
        </p>

        <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-xs font-mono font-semibold text-[#B8FF3B]">
          <Clock className="h-3.5 w-3.5" />
          <span>Prescription: {exercise.duration}</span>
        </div>

        <div className="mt-5">
          <h4 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400 mb-2.5">
            Execution Cues
          </h4>
          <ul className="space-y-2.5">
            {exercise.cues.map((cue, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-xs text-zinc-200 leading-relaxed">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#A3FF12] mt-0.5" />
                <span>{cue}</span>
              </li>
            ))}
          </ul>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full rounded-xl bg-[#A3FF12] py-2.5 text-xs font-semibold text-black hover:bg-[#B8FF3B] transition-colors"
        >
          Got It
        </button>
      </div>
    </div>
  );
};
