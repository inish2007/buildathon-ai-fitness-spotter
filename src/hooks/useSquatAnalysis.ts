import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AdaptionApiError,
  analyzeSquatForm,
  getAdaptionConfig,
} from '../services/adaptionApi';
import { EXERCISE_LIBRARY } from '../services/mockAiService';
import {
  AiMode,
  BiomechanicalMetrics,
  CoachingResponse,
  RepRecord,
  RiskDistribution,
  SessionSummaryData,
  SquatPhase,
  TrendDirection,
} from '../types/analysis';
import { LandmarkPoint, TrackingStatus } from '../types/pose';
import {
  computeBiomechanicalMetrics,
  HeelLiftDetector,
} from '../utils/biomechanics';
import { selectActiveSide } from '../utils/poseHelpers';
import { SquatStateMachine } from '../utils/squatStateMachine';

export interface MetricTrends {
  kneeAngle: TrendDirection;
  torsoLean: TrendDirection;
  hipAngle: TrendDirection;
}

export interface UseSquatAnalysisOptions {
  landmarks: LandmarkPoint[] | null;
  trackingStatus: TrackingStatus;
  videoDimensions: { width: number; height: number };
  isActive: boolean;
  isPaused: boolean;
}

export interface UseSquatAnalysisReturn {
  metrics: BiomechanicalMetrics;
  trends: MetricTrends;
  squatPhase: SquatPhase;
  repCount: number;
  sessionSeconds: number;
  coaching: CoachingResponse | null;
  aiLoading: boolean;
  aiError: string | null;
  aiMode: AiMode;
  setAiMode: (mode: AiMode) => void;
  repHistory: RepRecord[];
  buildSummary: (endedEarly?: boolean) => SessionSummaryData;
  resetSession: () => void;
}

const DEFAULT_METRICS: BiomechanicalMetrics = {
  kneeAngle: null,
  torsoLean: null,
  hipAngle: null,
  heelLift: 'UNKNOWN',
  confidence: 0,
  activeSide: null,
  timestamp: Date.now(),
};

const API_THROTTLE_MS = 1400;
const MIN_AI_CONFIDENCE = 0.55;

function computeTrend(prev: number | null, next: number | null): TrendDirection {
  if (prev === null || next === null) return 'none';
  const diff = next - prev;
  if (Math.abs(diff) < 1.2) return 'stable';
  return diff > 0 ? 'up' : 'down';
}

export function useSquatAnalysis({
  landmarks,
  trackingStatus,
  videoDimensions,
  isActive,
  isPaused,
}: UseSquatAnalysisOptions): UseSquatAnalysisReturn {
  const heelDetectorRef = useRef(new HeelLiftDetector());
  const stateMachineRef = useRef(new SquatStateMachine());

  const prevSmoothedRef = useRef<{
    knee: number | null;
    torso: number | null;
    hip: number | null;
  }>({ knee: null, torso: null, hip: null });

  const inFlightRef = useRef(false);
  const lastAiRequestAtRef = useRef(0);
  const lastPhaseSentRef = useRef<SquatPhase>('STANDING');

  // Session accumulators for summary statistics
  const statsRef = useRef({
    kneeSum: 0,
    torsoSum: 0,
    hipSum: 0,
    sampleCount: 0,
    heelLiftEvents: 0,
    prevHeelState: 'NO' as 'YES' | 'NO' | 'UNKNOWN',
    riskCounts: { LOW: 0, MEDIUM: 0, HIGH: 0 } as RiskDistribution,
    issueFrequency: new Map<string, number>(),
  });

  const [metrics, setMetrics] = useState<BiomechanicalMetrics>(DEFAULT_METRICS);
  const [trends, setTrends] = useState<MetricTrends>({
    kneeAngle: 'none',
    torsoLean: 'none',
    hipAngle: 'none',
  });
  const [squatPhase, setSquatPhase] = useState<SquatPhase>('STANDING');
  const [repCount, setRepCount] = useState(0);
  const [sessionSeconds, setSessionSeconds] = useState(0);

  const [aiMode, setAiMode] = useState<AiMode>(() => getAdaptionConfig().mode);
  const [coaching, setCoaching] = useState<CoachingResponse | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [repHistory, setRepHistory] = useState<RepRecord[]>([]);

  // Session duration timer (pauses cleanly when session is paused)
  useEffect(() => {
    if (!isActive || isPaused) return;

    const interval = window.setInterval(() => {
      setSessionSeconds((s) => s + 1);
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isActive, isPaused]);

  // Process pose landmarks -> biomechanics -> squat state machine -> throttled AI analysis
  useEffect(() => {
    if (!isActive || isPaused) return;

    if (!landmarks || !trackingStatus.hasPose) {
      setMetrics((prev) => ({
        ...DEFAULT_METRICS,
        timestamp: Date.now(),
        confidence: trackingStatus.confidence,
        activeSide: prev.activeSide,
      }));
      setTrends({ kneeAngle: 'none', torsoLean: 'none', hipAngle: 'none' });
      return;
    }

    const aspectRatio =
      videoDimensions.height > 0
        ? videoDimensions.width / videoDimensions.height
        : 16 / 9;

    const selected = selectActiveSide(landmarks, trackingStatus.activeSide);
    const rawMetrics = computeBiomechanicalMetrics(
      selected?.sideLandmarks ?? null,
      trackingStatus.confidence,
      heelDetectorRef.current,
      aspectRatio
    );

    const machineOut = stateMachineRef.current.update(rawMetrics);

    const displayMetrics: BiomechanicalMetrics = {
      ...rawMetrics,
      kneeAngle: machineOut.smoothedKneeAngle ?? rawMetrics.kneeAngle,
      torsoLean: machineOut.smoothedTorsoLean ?? rawMetrics.torsoLean,
      hipAngle: machineOut.smoothedHipAngle ?? rawMetrics.hipAngle,
    };

    setTrends({
      kneeAngle: computeTrend(
        prevSmoothedRef.current.knee,
        displayMetrics.kneeAngle
      ),
      torsoLean: computeTrend(
        prevSmoothedRef.current.torso,
        displayMetrics.torsoLean
      ),
      hipAngle: computeTrend(
        prevSmoothedRef.current.hip,
        displayMetrics.hipAngle
      ),
    });

    prevSmoothedRef.current = {
      knee: displayMetrics.kneeAngle,
      torso: displayMetrics.torsoLean,
      hip: displayMetrics.hipAngle,
    };

    setMetrics(displayMetrics);
    setSquatPhase(machineOut.phase);
    setRepCount(machineOut.repCount);

    // Track session averages while user is moving or standing with solid confidence
    if (
      trackingStatus.confidence >= MIN_AI_CONFIDENCE &&
      displayMetrics.kneeAngle !== null &&
      displayMetrics.torsoLean !== null &&
      displayMetrics.hipAngle !== null
    ) {
      if (
        machineOut.phase === 'DESCENDING' ||
        machineOut.phase === 'BOTTOM' ||
        machineOut.phase === 'ASCENDING'
      ) {
        statsRef.current.kneeSum += displayMetrics.kneeAngle;
        statsRef.current.torsoSum += displayMetrics.torsoLean;
        statsRef.current.hipSum += displayMetrics.hipAngle;
        statsRef.current.sampleCount += 1;
      }

      if (
        displayMetrics.heelLift === 'YES' &&
        statsRef.current.prevHeelState !== 'YES'
      ) {
        statsRef.current.heelLiftEvents += 1;
      }
      statsRef.current.prevHeelState = displayMetrics.heelLift;
    }

    if (machineOut.completedRep) {
      setRepHistory((prev) => [...prev, machineOut.completedRep!]);
    }

    // Throttled / phase-triggered AI request (confidence gated, non-overlapping)
    const now = Date.now();
    const meaningfulPhaseChange =
      machineOut.phase !== lastPhaseSentRef.current &&
      (machineOut.phase === 'BOTTOM' || machineOut.phase === 'COMPLETED_REP');
    const throttleElapsed = now - lastAiRequestAtRef.current >= API_THROTTLE_MS;

    const canRequestAi =
      !inFlightRef.current &&
      trackingStatus.confidence >= MIN_AI_CONFIDENCE &&
      displayMetrics.kneeAngle !== null &&
      displayMetrics.torsoLean !== null &&
      displayMetrics.hipAngle !== null &&
      (meaningfulPhaseChange || throttleElapsed);

    if (canRequestAi) {
      inFlightRef.current = true;
      lastAiRequestAtRef.current = now;
      lastPhaseSentRef.current = machineOut.phase;
      setAiLoading(true);
      setAiError(null);

      void analyzeSquatForm(
        {
          kneeAngle: displayMetrics.kneeAngle!,
          torsoLean: displayMetrics.torsoLean!,
          hipAngle: displayMetrics.hipAngle!,
          heelLifted: displayMetrics.heelLift === 'YES',
          phase: machineOut.phase,
          confidence: trackingStatus.confidence,
        },
        { mode: aiMode }
      )
        .then((res) => {
          setCoaching(res);
          stateMachineRef.current.setLatestRiskLevel(res.riskLevel);
          statsRef.current.riskCounts[res.riskLevel] += 1;
          if (res.issueCategory && res.riskLevel !== 'LOW') {
            statsRef.current.issueFrequency.set(
              res.issueCategory,
              (statsRef.current.issueFrequency.get(res.issueCategory) ?? 0) + 1
            );
          }
        })
        .catch((err) => {
          if (err instanceof AdaptionApiError) {
            setAiError(err.message);
          } else {
            setAiError('Coaching service unavailable. Switch to Mock AI Mode to continue.');
          }
        })
        .finally(() => {
          inFlightRef.current = false;
          setAiLoading(false);
        });
    }
  }, [
    landmarks,
    trackingStatus,
    videoDimensions,
    isActive,
    isPaused,
    aiMode,
  ]);

  const resetSession = useCallback(() => {
    heelDetectorRef.current.reset();
    stateMachineRef.current.reset();
    prevSmoothedRef.current = { knee: null, torso: null, hip: null };
    inFlightRef.current = false;
    lastAiRequestAtRef.current = 0;
    lastPhaseSentRef.current = 'STANDING';
    statsRef.current = {
      kneeSum: 0,
      torsoSum: 0,
      hipSum: 0,
      sampleCount: 0,
      heelLiftEvents: 0,
      prevHeelState: 'NO',
      riskCounts: { LOW: 0, MEDIUM: 0, HIGH: 0 },
      issueFrequency: new Map<string, number>(),
    };
    setMetrics(DEFAULT_METRICS);
    setTrends({ kneeAngle: 'none', torsoLean: 'none', hipAngle: 'none' });
    setSquatPhase('STANDING');
    setRepCount(0);
    setSessionSeconds(0);
    setCoaching(null);
    setAiError(null);
    setRepHistory([]);
  }, []);

  const buildSummary = useCallback(
    (endedEarly = false): SessionSummaryData => {
      const stats = statsRef.current;
      const count = stats.sampleCount;

      let mostFrequentIssue = 'None detected — consistent alignment';
      let maxFreq = 0;
      stats.issueFrequency.forEach((freq, issue) => {
        if (freq > maxFreq) {
          maxFreq = freq;
          mostFrequentIssue = issue;
        }
      });

      return {
        totalReps: repCount,
        durationSeconds: sessionSeconds,
        averageKneeAngle:
          count > 0 ? Math.round((stats.kneeSum / count) * 10) / 10 : null,
        averageTorsoLean:
          count > 0 ? Math.round((stats.torsoSum / count) * 10) / 10 : null,
        averageHipAngle:
          count > 0 ? Math.round((stats.hipSum / count) * 10) / 10 : null,
        heelLiftEvents: stats.heelLiftEvents,
        riskDistribution: { ...stats.riskCounts },
        mostFrequentIssue,
        recommendedExercises: coaching?.exercises ?? [
          EXERCISE_LIBRARY.wallSquat,
          EXERCISE_LIBRARY.deadBug,
        ],
        repHistory,
        endedEarly,
      };
    },
    [coaching, repCount, repHistory, sessionSeconds]
  );

  return {
    metrics,
    trends,
    squatPhase,
    repCount,
    sessionSeconds,
    coaching,
    aiLoading,
    aiError,
    aiMode,
    setAiMode,
    repHistory,
    buildSummary,
    resetSession,
  };
}
