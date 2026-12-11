import React from 'react';
import {
  Activity,
  ArrowUpRight,
  Clock,
  Footprints,
  Layers,
  Shield,
  Target,
} from 'lucide-react';
import { CorrectiveExercise, ExerciseIconType } from '../../types/analysis';

interface ExerciseCardProps {
  exercise: CorrectiveExercise;
  onLearnMore: (exercise: CorrectiveExercise) => void;
}

const EXERCISE_ICONS: Record<
  ExerciseIconType,
  React.ComponentType<{ className?: string }>
> = {
  'wall-squat': Target,
  'dead-bug': Shield,
  'ankle-mobility': Footprints,
  'goblet-hold': Layers,
  'glute-bridge': Activity,
  'thoracic-opener': Activity,
};

export const ExerciseCard: React.FC<ExerciseCardProps> = ({
  exercise,
  onLearnMore,
}) => {
  const Icon = EXERCISE_ICONS[exercise.iconType] ?? Activity;

  return (
    <div className="group rounded-xl border border-white/[0.07] bg-white/[0.025] p-3.5 transition-all hover:border-[#A3FF12]/35 hover:bg-white/[0.04]">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#A3FF12]/10 border border-[#A3FF12]/25 text-[#A3FF12]">
          <Icon className="h-4 w-4" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h4 className="text-xs font-semibold text-white leading-snug">
              {exercise.name}
            </h4>
            <button
              type="button"
              onClick={() => onLearnMore(exercise)}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1 text-[10px] font-medium text-zinc-300 hover:border-[#A3FF12]/40 hover:text-[#B8FF3B] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A3FF12]"
            >
              <span>Learn</span>
              <ArrowUpRight className="h-3 w-3" />
            </button>
          </div>

          <p className="mt-1 text-[11px] text-zinc-400 leading-relaxed">
            {exercise.description}
          </p>

          <div className="mt-2 flex items-center gap-1.5 text-[11px] font-mono font-medium text-[#B8FF3B]">
            <Clock className="h-3 w-3 text-[#A3FF12]" />
            <span>{exercise.duration}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
