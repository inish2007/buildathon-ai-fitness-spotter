import React from 'react';
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import { MetricStatus, TrendDirection } from '../../types/analysis';

interface MetricCardProps {
  label: string;
  value: string;
  unit?: string;
  sublabel: string;
  status: MetricStatus;
  trend?: TrendDirection;
  heuristicNote?: string;
}

const STATUS_DOT: Record<MetricStatus, string> = {
  normal: 'bg-emerald-400',
  caution: 'bg-amber-400',
  unusual: 'bg-rose-400',
  unavailable: 'bg-zinc-600',
};

const STATUS_TEXT: Record<MetricStatus, string> = {
  normal: 'text-emerald-300',
  caution: 'text-amber-300',
  unusual: 'text-rose-300',
  unavailable: 'text-zinc-500',
};

const STATUS_LABEL: Record<MetricStatus, string> = {
  normal: 'Nominal',
  caution: 'Watch',
  unusual: 'Elevated',
  unavailable: 'No Signal',
};

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  unit,
  sublabel,
  status,
  trend = 'none',
  heuristicNote,
}) => {
  return (
    <div className="surface-card rounded-2xl p-3.5 sm:p-4 transition-colors hover:border-white/[0.14]">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.07em] text-zinc-400">
          {label}
        </span>

        <div className="flex items-center gap-1.5">
          {trend === 'up' && (
            <ArrowUpRight
              className="h-3.5 w-3.5 text-zinc-400"
              aria-label="Increasing"
            />
          )}
          {trend === 'down' && (
            <ArrowDownRight
              className="h-3.5 w-3.5 text-zinc-400"
              aria-label="Decreasing"
            />
          )}
          {trend === 'stable' && (
            <Minus className="h-3.5 w-3.5 text-zinc-500" aria-label="Stable" />
          )}

          <span
            className={`inline-flex items-center gap-1 rounded-full bg-white/[0.04] px-2 py-0.5 text-[10px] font-medium ${STATUS_TEXT[status]}`}
            title="Coaching heuristic indicator (not a medical boundary)"
          >
            <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[status]}`} />
            {STATUS_LABEL[status]}
          </span>
        </div>
      </div>

      <div className="mt-2.5 flex items-baseline gap-1">
        <span
          className={`font-mono text-2xl sm:text-[26px] font-semibold tracking-tight tabular-nums transition-all duration-150 ${
            status === 'unavailable'
              ? 'text-zinc-500'
              : status === 'unusual'
                ? 'text-rose-200'
                : 'text-white'
          }`}
        >
          {value}
        </span>
        {unit && status !== 'unavailable' && (
          <span className="font-mono text-sm text-zinc-400">{unit}</span>
        )}
      </div>

      <div className="mt-1.5 flex items-center justify-between gap-2">
        <p className="text-[11px] text-zinc-500 truncate">{sublabel}</p>
        {heuristicNote && (
          <span className="text-[10px] text-zinc-500 shrink-0">
            {heuristicNote}
          </span>
        )}
      </div>
    </div>
  );
};
