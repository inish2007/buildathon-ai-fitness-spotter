import React from 'react';
import { Activity, Cpu, Sparkles } from 'lucide-react';
import { AiMode } from '../../types/analysis';

export type AppRoute = 'landing' | 'setup' | 'analysis' | 'summary';

interface NavbarProps {
  currentRoute: AppRoute;
  aiMode: AiMode;
  onToggleAiMode?: (mode: AiMode) => void;
  onNavigateHome: () => void;
}

const STEPS: { id: AppRoute; label: string }[] = [
  { id: 'setup', label: 'Camera Setup' },
  { id: 'analysis', label: 'Live Analysis' },
  { id: 'summary', label: 'Summary' },
];

export const Navbar: React.FC<NavbarProps> = ({
  currentRoute,
  aiMode,
  onToggleAiMode,
  onNavigateHome,
}) => {
  return (
    <header className="sticky top-0 z-40 h-16 border-b border-white/[0.07] bg-[#08090B]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={onNavigateHome}
          className="group flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A3FF12] rounded-lg px-1 py-1"
          aria-label="FORM AI Home"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#A3FF12]/10 border border-[#A3FF12]/30 text-[#A3FF12] transition-colors group-hover:bg-[#A3FF12]/20">
            <Activity className="h-4 w-4 stroke-[2.25]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-semibold tracking-[0.08em] text-white">
              FORM <span className="text-[#A3FF12]">AI</span>
            </span>
            <span className="hidden sm:inline-block text-[11px] font-medium text-[#6B7280] tracking-wide">
              BIOMECHANICS
            </span>
          </div>
        </button>

        {/* Step Indicator on active flow pages */}
        {currentRoute !== 'landing' && (
          <nav
            aria-label="Session Progress"
            className="hidden md:flex items-center gap-1.5 rounded-full border border-white/[0.06] bg-white/[0.02] px-2 py-1"
          >
            {STEPS.map((step, index) => {
              const isActive = step.id === currentRoute;
              const currentIdx = STEPS.findIndex((s) => s.id === currentRoute);
              const isPast = index < currentIdx;

              return (
                <React.Fragment key={step.id}>
                  <div
                    className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-[#A3FF12]/15 text-[#B8FF3B] border border-[#A3FF12]/30'
                        : isPast
                          ? 'text-zinc-300'
                          : 'text-zinc-500'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isActive
                          ? 'bg-[#A3FF12]'
                          : isPast
                            ? 'bg-emerald-400'
                            : 'bg-zinc-600'
                      }`}
                    />
                    {step.label}
                  </div>
                  {index < STEPS.length - 1 && (
                    <span className="text-zinc-700 text-xs">/</span>
                  )}
                </React.Fragment>
              );
            })}
          </nav>
        )}

        {/* AI Engine Mode Indicator / Switcher */}
        <div className="flex items-center gap-2">
          {onToggleAiMode ? (
            <button
              type="button"
              onClick={() => onToggleAiMode(aiMode === 'mock' ? 'api' : 'mock')}
              title="Switch between local Mock AI Mode and Adaption API Mode"
              className="flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-zinc-300 hover:border-white/20 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A3FF12]"
            >
              {aiMode === 'mock' ? (
                <>
                  <Sparkles className="h-3.5 w-3.5 text-[#A3FF12]" />
                  <span>Mock AI Mode</span>
                </>
              ) : (
                <>
                  <Cpu className="h-3.5 w-3.5 text-sky-400" />
                  <span>Adaption API</span>
                </>
              )}
            </button>
          ) : (
            <div className="flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-zinc-400">
              <span className="h-1.5 w-1.5 rounded-full bg-[#A3FF12]" />
              <span>{aiMode === 'mock' ? 'Mock AI Ready' : 'API Connected'}</span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
