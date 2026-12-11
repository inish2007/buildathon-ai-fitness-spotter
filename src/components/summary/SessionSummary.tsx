import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Clock,
  Footprints,
  Repeat,
  RotateCcw,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CorrectiveExercise, SessionSummaryData } from '../../types/analysis';
import { ExerciseCard } from '../analysis/ExerciseCard';
import { ExerciseModal } from '../analysis/ExerciseModal';

interface SessionSummaryProps {
  summary: SessionSummaryData;
  onStartNewSession: () => void;
  onBackHome: () => void;
}

export function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const SessionSummary: React.FC<SessionSummaryProps> = ({
  summary,
  onStartNewSession,
  onBackHome,
}) => {
  const [selectedExercise, setSelectedExercise] =
    useState<CorrectiveExercise | null>(null);

  const totalRiskSamples =
    summary.riskDistribution.LOW +
    summary.riskDistribution.MEDIUM +
    summary.riskDistribution.HIGH;

  const riskChartData = [
    {
      name: 'Low Risk',
      count: summary.riskDistribution.LOW,
      color: '#22C55E',
    },
    {
      name: 'Medium Risk',
      count: summary.riskDistribution.MEDIUM,
      color: '#F59E0B',
    },
    {
      name: 'High Risk',
      count: summary.riskDistribution.HIGH,
      color: '#EF4444',
    },
  ];

  const primaryStats = [
    {
      label: 'Total Squat Reps',
      value: String(summary.totalReps),
      unit: 'reps',
      icon: Repeat,
    },
    {
      label: 'Session Duration',
      value: formatDuration(summary.durationSeconds),
      unit: 'mm:ss',
      icon: Clock,
    },
    {
      label: 'Heel-Lift Events',
      value: String(summary.heelLiftEvents),
      unit: summary.heelLiftEvents === 1 ? 'event' : 'events',
      icon: Footprints,
    },
    {
      label: 'Avg Knee Angle',
      value:
        summary.averageKneeAngle !== null
          ? `${summary.averageKneeAngle.toFixed(1)}°`
          : '—',
      unit: 'active ROM',
      icon: Activity,
    },
  ];

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A3FF12]/30 bg-[#A3FF12]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#B8FF3B]">
            Session Complete
          </span>
          <h1 className="mt-3 text-2xl sm:text-3xl font-semibold tracking-tight text-white">
            Biomechanical Assessment Summary
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            {summary.endedEarly && summary.totalReps === 0
              ? 'Session ended early before completing a full repetition.'
              : 'Review your average joint angles, risk distribution, and targeted drills.'}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBackHome}
            className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-zinc-300 hover:bg-white/[0.08] transition-colors"
          >
            Home
          </button>
          <button
            type="button"
            onClick={onStartNewSession}
            className="inline-flex items-center gap-2 rounded-xl bg-[#A3FF12] px-5 py-2.5 text-xs font-semibold text-black hover:bg-[#B8FF3B] shadow-glow transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Start New Session
          </button>
        </div>
      </div>

      {/* Top KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {primaryStats.map((stat) => (
          <div key={stat.label} className="surface-card rounded-2xl p-4 sm:p-5">
            <div className="flex items-center justify-between text-zinc-400">
              <span className="text-[11px] font-semibold uppercase tracking-[0.07em]">
                {stat.label}
              </span>
              <stat.icon className="h-4 w-4 text-[#A3FF12]" />
            </div>
            <p className="mt-3 font-mono text-2xl sm:text-3xl font-bold tabular-nums text-white">
              {stat.value}
            </p>
            <p className="mt-1 text-[11px] text-zinc-500">{stat.unit}</p>
          </div>
        ))}
      </div>

      {/* Middle Row: Joint Averages + Risk Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        {/* Joint Averages & Most Frequent Form Issue */}
        <div className="lg:col-span-6 space-y-4">
          <div className="surface-card rounded-2xl p-5">
            <h2 className="text-sm font-semibold text-white mb-4">
              Average Biomechanical Telemetry
            </h2>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                <p className="text-[11px] text-zinc-400">Avg Knee</p>
                <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-white">
                  {summary.averageKneeAngle !== null
                    ? `${summary.averageKneeAngle.toFixed(1)}°`
                    : '—'}
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                <p className="text-[11px] text-zinc-400">Avg Torso Lean</p>
                <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-white">
                  {summary.averageTorsoLean !== null
                    ? `${summary.averageTorsoLean.toFixed(1)}°`
                    : '—'}
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                <p className="text-[11px] text-zinc-400">Avg Hip</p>
                <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-white">
                  {summary.averageHipAngle !== null
                    ? `${summary.averageHipAngle.toFixed(1)}°`
                    : '—'}
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-white/[0.07] bg-white/[0.025] p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-zinc-300">
                <AlertTriangle className="h-4 w-4 text-amber-400" />
                <span>Most Frequent Form Issue</span>
              </div>
              <p className="mt-1.5 text-sm font-medium text-white">
                {summary.mostFrequentIssue}
              </p>
            </div>
          </div>
        </div>

        {/* Risk-Level Distribution */}
        <div className="lg:col-span-6 surface-card rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="text-sm font-semibold text-white">
                Risk-Level Distribution
              </h2>
              <span className="text-[11px] text-zinc-500">
                {totalRiskSamples} coaching checkpoints
              </span>
            </div>

            {totalRiskSamples > 0 ? (
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={riskChartData}
                    layout="vertical"
                    margin={{ top: 4, right: 16, left: 8, bottom: 4 }}
                  >
                    <XAxis
                      type="number"
                      allowDecimals={false}
                      stroke="#6B7280"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      stroke="#D1D5DB"
                      fontSize={12}
                      width={90}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                      contentStyle={{
                        backgroundColor: '#12151A',
                        borderColor: 'rgba(255,255,255,0.12)',
                        borderRadius: '10px',
                        fontSize: '12px',
                        color: '#F4F6F8',
                      }}
                    />
                    <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={20}>
                      {riskChartData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex h-36 items-center justify-center rounded-xl border border-dashed border-white/10 text-xs text-zinc-500">
                Not enough tracked movement frames to chart risk distribution.
              </div>
            )}
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 py-1.5">
              <span className="block text-[10px] text-emerald-300 font-semibold">
                LOW
              </span>
              <span className="font-mono text-sm font-bold text-white">
                {summary.riskDistribution.LOW}
              </span>
            </div>
            <div className="rounded-lg bg-amber-500/10 border border-amber-500/20 py-1.5">
              <span className="block text-[10px] text-amber-300 font-semibold">
                MEDIUM
              </span>
              <span className="font-mono text-sm font-bold text-white">
                {summary.riskDistribution.MEDIUM}
              </span>
            </div>
            <div className="rounded-lg bg-rose-500/10 border border-rose-500/20 py-1.5">
              <span className="block text-[10px] text-rose-300 font-semibold">
                HIGH
              </span>
              <span className="font-mono text-sm font-bold text-white">
                {summary.riskDistribution.HIGH}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Recommended Corrective Exercises */}
      <div className="surface-card rounded-2xl p-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-sm font-semibold text-white">
              Recommended Corrective Plan
            </h2>
            <p className="text-xs text-zinc-400">
              Selected based on your session telemetry. Click Learn for execution cues.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <ExerciseCard
            exercise={summary.recommendedExercises[0]}
            onLearnMore={setSelectedExercise}
          />
          <ExerciseCard
            exercise={summary.recommendedExercises[1]}
            onLearnMore={setSelectedExercise}
          />
        </div>
      </div>

      <ExerciseModal
        exercise={selectedExercise}
        onClose={() => setSelectedExercise(null)}
      />
    </div>
  );
};
