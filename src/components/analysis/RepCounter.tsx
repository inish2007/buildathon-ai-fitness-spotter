import React from 'react';
import { Repeat } from 'lucide-react';

interface RepCounterProps {
  repCount: number;
  sessionTimerText: string;
}

export const RepCounter: React.FC<RepCounterProps> = ({
  repCount,
  sessionTimerText,
}) => {
  return (
    <div className="surface-card rounded-2xl p-3.5 sm:p-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#A3FF12]/10 border border-[#A3FF12]/25 text-[#A3FF12]">
          <Repeat className="h-4 w-4" />
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.07em] text-zinc-400">
            Completed Reps
          </p>
          <p className="font-mono text-2xl font-bold tabular-nums text-white leading-none mt-1">
            {repCount}
          </p>
        </div>
      </div>

      <div className="text-right">
        <p className="text-[11px] font-semibold uppercase tracking-[0.07em] text-zinc-400">
          Duration
        </p>
        <p className="font-mono text-lg font-semibold tabular-nums text-zinc-200 mt-1">
          {sessionTimerText}
        </p>
      </div>
    </div>
  );
};
