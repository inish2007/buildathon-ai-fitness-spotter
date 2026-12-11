import React from 'react';
import { AlertOctagon, AlertTriangle, CheckCircle2, HelpCircle } from 'lucide-react';
import { AiMode, RiskLevel } from '../../types/analysis';

interface RiskBadgeProps {
  riskLevel: RiskLevel | null;
  aiMode: AiMode;
  isTrackingAvailable: boolean;
}

const RISK_STYLES: Record<
  RiskLevel,
  {
    label: string;
    container: string;
    dot: string;
    text: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  LOW: {
    label: 'LOW RISK',
    container: 'bg-emerald-500/12 border-emerald-500/35',
    dot: 'bg-emerald-400',
    text: 'text-emerald-300',
    icon: CheckCircle2,
  },
  MEDIUM: {
    label: 'MEDIUM RISK',
    container: 'bg-amber-500/12 border-amber-500/35',
    dot: 'bg-amber-400',
    text: 'text-amber-300',
    icon: AlertTriangle,
  },
  HIGH: {
    label: 'HIGH RISK',
    container: 'bg-rose-500/12 border-rose-500/35',
    dot: 'bg-rose-400',
    text: 'text-rose-300',
    icon: AlertOctagon,
  },
};

export const RiskBadge: React.FC<RiskBadgeProps> = ({
  riskLevel,
  aiMode,
  isTrackingAvailable,
}) => {
  if (!isTrackingAvailable || !riskLevel) {
    return (
      <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <HelpCircle className="h-5 w-5 text-zinc-500" />
          <div>
            <p className="text-xs font-semibold tracking-wide text-zinc-300">
              AWAITING POSE LOCK
            </p>
            <p className="text-[11px] text-zinc-500">
              {aiMode === 'mock' ? 'Mock AI Demo Logic' : 'Adaption AI Engine'}
            </p>
          </div>
        </div>
        <span className="rounded-full bg-white/[0.05] px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-zinc-400">
          Standby
        </span>
      </div>
    );
  }

  const style = RISK_STYLES[riskLevel];
  const Icon = style.icon;

  return (
    <div
      className={`flex items-center justify-between rounded-xl border px-4 py-3 transition-colors duration-300 ${style.container}`}
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-3">
        <Icon className={`h-5 w-5 shrink-0 ${style.text}`} />
        <div>
          <div className="flex items-center gap-2">
            <span className={`h-2 w-2 rounded-full ${style.dot}`} />
            <span className={`text-sm font-bold tracking-wider ${style.text}`}>
              {style.label}
            </span>
          </div>
          <p className="text-[11px] text-zinc-400 mt-0.5">
            {aiMode === 'mock'
              ? 'Demo heuristic coaching (Mock AI Mode)'
              : 'Assessed via Adaption API'}
          </p>
        </div>
      </div>

      <span className="rounded-full border border-white/10 bg-black/30 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-300">
        {aiMode === 'mock' ? 'MOCK' : 'LIVE API'}
      </span>
    </div>
  );
};
