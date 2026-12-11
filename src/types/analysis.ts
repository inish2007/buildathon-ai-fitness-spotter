export type HeelLiftStatus = 'YES' | 'NO' | 'UNKNOWN';

export type MetricStatus = 'normal' | 'caution' | 'unusual' | 'unavailable';

export type TrendDirection = 'up' | 'down' | 'stable' | 'none';

export type SquatPhase =
  | 'STANDING'
  | 'DESCENDING'
  | 'BOTTOM'
  | 'ASCENDING'
  | 'COMPLETED_REP';

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export type AiMode = 'mock' | 'api';

export type ExerciseIconType =
  | 'wall-squat'
  | 'dead-bug'
  | 'ankle-mobility'
  | 'goblet-hold'
  | 'glute-bridge'
  | 'thoracic-opener';

export interface CorrectiveExercise {
  id: string;
  name: string;
  description: string;
  duration: string;
  iconType: ExerciseIconType;
  targetArea: string;
  cues: string[];
}

export interface BiomechanicalMetrics {
  kneeAngle: number | null;
  torsoLean: number | null;
  hipAngle: number | null;
  heelLift: HeelLiftStatus;
  confidence: number;
  activeSide: 'left' | 'right' | null;
  timestamp: number;
}

export interface SquatAnalysisRequest {
  kneeAngle: number;
  torsoLean: number;
  hipAngle: number;
  heelLifted: boolean;
  phase?: SquatPhase;
  confidence?: number;
}

export interface CoachingResponse {
  riskLevel: RiskLevel;
  explanation: string;
  exercises: [CorrectiveExercise, CorrectiveExercise];
  source: AiMode;
  timestamp: number;
  issueCategory?: string;
}

export interface RepRecord {
  repNumber: number;
  minKneeAngle: number;
  maxTorsoLean: number;
  minHipAngle: number;
  heelLifted: boolean;
  riskLevel: RiskLevel;
  durationMs: number;
  timestamp: number;
}

export interface RiskDistribution {
  LOW: number;
  MEDIUM: number;
  HIGH: number;
}

export interface SessionSummaryData {
  totalReps: number;
  durationSeconds: number;
  averageKneeAngle: number | null;
  averageTorsoLean: number | null;
  averageHipAngle: number | null;
  heelLiftEvents: number;
  riskDistribution: RiskDistribution;
  mostFrequentIssue: string;
  recommendedExercises: [CorrectiveExercise, CorrectiveExercise];
  repHistory: RepRecord[];
  endedEarly: boolean;
}
