import React from 'react';
import { AlertCircle, Loader2, Sparkles } from 'lucide-react';
import {
  AiMode,
  CoachingResponse,
  CorrectiveExercise,
} from '../../types/analysis';
import { EXERCISE_LIBRARY } from '../../services/mockAiService';
import { ExerciseCard } from './ExerciseCard';
import { RiskBadge } from './RiskBadge';

interface CoachingPanelProps {
  coaching: CoachingResponse | null;
  aiLoading: boolean;
  aiError: string | null;
  aiMode: AiMode;
  isTrackingAvailable: boolean;
  onSwitchToMock: () => void;
  onLearnExercise: (exercise: CorrectiveExercise) => void;
}

export const CoachingPanel: React.FC<CoachingPanelProps> = ({
  coaching,
  aiLoading,
  aiError,
  aiMode,
  isTrackingAvailable,
  onSwitchToMock,
  onLearnExercise,
}) => {
  const exercises: [CorrectiveExercise, CorrectiveExercise] =
    coaching?.exercises ?? [
      EXERCISE_LIBRARY.wallSquat,
      EXERCISE_LIBRARY.deadBug,
    ];

  return (
    <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#A3FF12]" />
          <h2 className="text-sm font-semibold text-white">
            AI Form Coaching
          </h2>
        </div>

        {aiLoading && (
          <span className="inline-flex items-center gap-1.5 text-[11px] text-zinc-400">
            <Loader2 className="h-3 w-3 animate-spin text-[#A3FF12]" />
            Updating
          </span>
        )}
      </div>

      {/* Risk Level Badge */}
      <RiskBadge
        riskLevel={coaching?.riskLevel ?? null}
        aiMode={aiMode}
        isTrackingAvailable={isTrackingAvailable}
      />

      {/* API Error Alert if Adaption API fails or is unconfigured */}
      {aiError && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
          <div className="flex items-start gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
            <div className="flex-1">
              <p className="font-medium">{aiError}</p>
              {aiMode === 'api' && (
                <button
                  type="button"
                  onClick={onSwitchToMock}
                  className="mt-2 inline-flex items-center rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-white/20 transition-colors"
                >
                  Use Mock AI Mode
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* AI Explanation */}
      <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.07em] text-zinc-500 mb-1.5">
          Real-Time Form Feedback
        </p>

        {!isTrackingAvailable ? (
          <p className="text-xs text-zinc-400 leading-relaxed">
            Tracking unavailable — position your full side profile in view to receive biomechanical feedback.
          </p>
        ) : coaching ? (
          <p className="text-xs sm:text-[13px] text-zinc-100 leading-relaxed">
            {coaching.explanation}
          </p>
        ) : (
          <div className="space-y-2 py-0.5">
            <div className="h-3 w-11/12 rounded bg-white/10 animate-pulse" />
            <div className="h-3 w-3/4 rounded bg-white/10 animate-pulse" />
          </div>
        )}
      </div>

      {/* Exactly Two Corrective Exercises */}
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.07em] text-zinc-400">
            Recommended Corrective Drills
          </h3>
          <span className="text-[10px] text-zinc-500">2 Targeted</span>
        </div>

        <div className="space-y-2.5">
          <ExerciseCard exercise={exercises[0]} onLearnMore={onLearnExercise} />
          <ExerciseCard exercise={exercises[1]} onLearnMore={onLearnExercise} />
        </div>
      </div>
    </div>
  );
};
