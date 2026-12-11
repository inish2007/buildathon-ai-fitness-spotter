import React from 'react';
import { SquatPhase } from '../../types/analysis';
import { formatSquatPhaseLabel } from '../../utils/squatStateMachine';

interface SquatPhaseIndicatorProps {
  phase: SquatPhase;
  isTrackingAvailable: boolean;
}

const PHASE_STEPS: { id: SquatPhase; short: string }[] = [
  { id: 'STANDING', short: 'Stand' },
  { id: 'DESCENDING', short: 'Descend' },
  { id: 'BOTTOM', short: 'Bottom' },
  { id: 'ASCENDING', short: 'Ascend' },
  { id: 'COMPLETED_REP', short: 'Done' },
];

export const SquatPhaseIndicator: React.FC<SquatPhaseIndicatorProps> = ({
  phase,
  isTrackingAvailable,
}) => {
  return (
    <div className="surface-card rounded-2xl p-3.5 sm:p-4">
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <span className="text-[11px] font-semibold uppercase tracking-[0.07em] text-zinc-400">
          Squat Phase
        </span>
        <span
          className={`text-xs font-semibold ${
            !isTrackingAvailable
              ? 'text-zinc-500'
              : phase === 'BOTTOM' || phase === 'COMPLETED_REP'
                ? 'text-[#B8FF3B]'
                : 'text-white'
          }`}
        >
          {isTrackingAvailable ? formatSquatPhaseLabel(phase) : 'Reposition'}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-1.5">
        {PHASE_STEPS.map((step) => {
          const active = isTrackingAvailable && step.id === phase;
          return (
            <div key={step.id} className="flex flex-col items-center gap-1">
              <div
                className={`h-1.5 w-full rounded-full transition-colors duration-200 ${
                  active
                    ? step.id === 'COMPLETED_REP'
                      ? 'bg-emerald-400'
                      : 'bg-[#A3FF12]'
                    : 'bg-white/[0.08]'
                }`}
              />
              <span
                className={`text-[10px] font-medium ${
                  active ? 'text-white' : 'text-zinc-500'
                }`}
              >
                {step.short}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
