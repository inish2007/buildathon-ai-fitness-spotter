import {
  BiomechanicalMetrics,
  HeelLiftStatus,
  MetricStatus,
} from '../types/analysis';
import { LandmarkPoint, SideLandmarks } from '../types/pose';
import {
  isLandmarkValid,
  MIN_FOOT_VISIBILITY,
  MIN_LANDMARK_VISIBILITY,
} from './poseHelpers';

/**
 * Configurable coaching heuristics (NOT medically validated injury thresholds).
 * Exposed as constants so future calibration or API-driven thresholds can replace them cleanly.
 */
export const COACHING_HEURISTICS = {
  kneeAngle: {
    parallelTargetMax: 105, // Typical bottom-of-squat flexion zone
    shallowCautionMin: 115,
    deepCompressionCaution: 65,
  },
  torsoLean: {
    uprightOptimalMax: 35, // Degrees from vertical (0° = completely upright)
    moderateCautionMax: 48, // Beyond 48° triggers elevated caution heuristic
  },
  hipAngle: {
    balancedMin: 65,
    balancedMax: 175,
    excessiveFoldThreshold: 60, // Sharp torso-thigh closure
  },
  heelLift: {
    // Normalized elevation delta relative to lower-leg length (shin length)
    liftRatioDeltaThreshold: 0.055,
    releaseRatioDeltaThreshold: 0.032,
    requiredConsecutiveFrames: 4,
  },
} as const;

interface Point2D {
  x: number;
  y: number;
}

function toAspectCorrected2D(pt: LandmarkPoint, aspectRatio: number): Point2D {
  return {
    x: pt.x * aspectRatio,
    y: pt.y,
  };
}

function distance2D(a: Point2D, b: Point2D): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}

/**
 * Computes the interior angle (in degrees, 0–180) at vertex B formed by A -> B -> C
 * using 2D vector geometry with aspect-ratio correction so non-square frames do not skew angles.
 */
export function calculateJointAngle(
  a: LandmarkPoint | undefined,
  b: LandmarkPoint | undefined,
  c: LandmarkPoint | undefined,
  aspectRatio = 16 / 9,
  minVisibility = MIN_LANDMARK_VISIBILITY
): number | null {
  if (
    !isLandmarkValid(a, minVisibility) ||
    !isLandmarkValid(b, minVisibility) ||
    !isLandmarkValid(c, minVisibility)
  ) {
    return null;
  }

  const pa = toAspectCorrected2D(a, aspectRatio);
  const pb = toAspectCorrected2D(b, aspectRatio);
  const pc = toAspectCorrected2D(c, aspectRatio);

  const ba = { x: pa.x - pb.x, y: pa.y - pb.y };
  const bc = { x: pc.x - pb.x, y: pc.y - pb.y };

  const magBA = Math.hypot(ba.x, ba.y);
  const magBC = Math.hypot(bc.x, bc.y);

  if (magBA < 1e-5 || magBC < 1e-5) {
    return null;
  }

  const dot = ba.x * bc.x + ba.y * bc.y;
  const cosTheta = Math.max(-1, Math.min(1, dot / (magBA * magBC)));
  const angleDeg = (Math.acos(cosTheta) * 180) / Math.PI;

  return Number.isFinite(angleDeg) ? Math.round(angleDeg * 10) / 10 : null;
}

/**
 * Metric 1: Knee Angle (Hip -> Knee -> Ankle) in degrees.
 * ~170–180° when standing straight, ~80–100° at parallel squat depth.
 */
export function calculateKneeAngle(
  side: SideLandmarks,
  aspectRatio = 16 / 9
): number | null {
  return calculateJointAngle(side.hip, side.knee, side.ankle, aspectRatio);
}

/**
 * Metric 2: Torso Lean in degrees.
 * Angle Convention:
 *   - Reference axis: Upward vertical unit vector (0, -1) in image space.
 *   - Torso vector: Hip -> Shoulder (aspect-ratio corrected).
 *   - 0° = completely upright vertical torso.
 *   - Increasing positive values (0° to 90°+) = greater forward (or backward) inclination from vertical.
 */
export function calculateTorsoLean(
  side: SideLandmarks,
  aspectRatio = 16 / 9
): number | null {
  if (
    !isLandmarkValid(side.shoulder, MIN_LANDMARK_VISIBILITY) ||
    !isLandmarkValid(side.hip, MIN_LANDMARK_VISIBILITY)
  ) {
    return null;
  }

  const shoulder = toAspectCorrected2D(side.shoulder, aspectRatio);
  const hip = toAspectCorrected2D(side.hip, aspectRatio);

  // Vector from hip to shoulder
  const vx = shoulder.x - hip.x;
  const vy = shoulder.y - hip.y;
  const mag = Math.hypot(vx, vy);

  if (mag < 1e-5) return null;

  // Dot product with upward vertical vector (0, -1) is simply -vy
  const cosTheta = Math.max(-1, Math.min(1, -vy / mag));
  const angleDeg = (Math.acos(cosTheta) * 180) / Math.PI;

  return Number.isFinite(angleDeg) ? Math.round(angleDeg * 10) / 10 : null;
}

/**
 * Metric 3: Hip Angle (Shoulder -> Hip -> Knee) in degrees.
 * ~170–180° when standing tall; decreases as the torso folds toward the thighs.
 */
export function calculateHipAngle(
  side: SideLandmarks,
  aspectRatio = 16 / 9
): number | null {
  return calculateJointAngle(side.shoulder, side.hip, side.knee, aspectRatio);
}

/**
 * Metric 4: Temporal Heel Lift Detector.
 * Uses normalized landmark coordinates (heel-to-footIndex vertical separation divided by
 * shin length) plus standing baseline calibration and temporal frame persistence, avoiding
 * brittle pixel thresholds that break when camera distance or resolution changes.
 */
export class HeelLiftDetector {
  private baselineRatio: number | null = null;
  private consecutiveLiftFrames = 0;
  private consecutiveFlatFrames = 0;
  private activeLift = false;

  reset(): void {
    this.baselineRatio = null;
    this.consecutiveLiftFrames = 0;
    this.consecutiveFlatFrames = 0;
    this.activeLift = false;
  }

  evaluate(
    side: SideLandmarks,
    kneeAngle: number | null,
    aspectRatio = 16 / 9
  ): HeelLiftStatus {
    const valid =
      isLandmarkValid(side.heel, MIN_FOOT_VISIBILITY) &&
      isLandmarkValid(side.footIndex, MIN_FOOT_VISIBILITY) &&
      isLandmarkValid(side.ankle, MIN_FOOT_VISIBILITY) &&
      isLandmarkValid(side.knee, MIN_LANDMARK_VISIBILITY);

    if (!valid) {
      this.consecutiveLiftFrames = 0;
      return 'UNKNOWN';
    }

    const knee = toAspectCorrected2D(side.knee, aspectRatio);
    const ankle = toAspectCorrected2D(side.ankle, aspectRatio);
    const shinLength = distance2D(knee, ankle);

    // Guard against degenerate geometry
    if (shinLength < 0.04) {
      return 'UNKNOWN';
    }

    // In normalized image coordinates, Y increases downward.
    // When the heel lifts up relative to the forefoot, heel.y decreases relative to footIndex.y,
    // so (footIndex.y - heel.y) becomes larger (more positive).
    const normalizedElevationRatio = (side.footIndex.y - side.heel.y) / shinLength;

    // Calibrate flat-foot baseline while standing upright (kneeAngle >= 158°)
    if (kneeAngle !== null && kneeAngle >= 158) {
      if (this.baselineRatio === null) {
        this.baselineRatio = normalizedElevationRatio;
      } else {
        // Slow EMA update only when not actively lifted
        this.baselineRatio =
          this.baselineRatio * 0.9 + normalizedElevationRatio * 0.1;
      }
      this.activeLift = false;
      this.consecutiveLiftFrames = 0;
      this.consecutiveFlatFrames = 0;
      return 'NO';
    }

    // If user entered the frame mid-squat without standing calibration, initialize conservatively
    if (this.baselineRatio === null) {
      this.baselineRatio = normalizedElevationRatio;
    }

    const deltaFromBaseline = normalizedElevationRatio - this.baselineRatio;

    if (deltaFromBaseline >= COACHING_HEURISTICS.heelLift.liftRatioDeltaThreshold) {
      this.consecutiveLiftFrames += 1;
      this.consecutiveFlatFrames = 0;
      if (
        this.consecutiveLiftFrames >=
        COACHING_HEURISTICS.heelLift.requiredConsecutiveFrames
      ) {
        this.activeLift = true;
      }
    } else if (
      deltaFromBaseline <= COACHING_HEURISTICS.heelLift.releaseRatioDeltaThreshold
    ) {
      this.consecutiveFlatFrames += 1;
      this.consecutiveLiftFrames = 0;
      if (this.consecutiveFlatFrames >= 3) {
        this.activeLift = false;
      }
    }

    return this.activeLift ? 'YES' : 'NO';
  }
}

export function computeBiomechanicalMetrics(
  side: SideLandmarks | null,
  confidence: number,
  heelDetector: HeelLiftDetector,
  aspectRatio = 16 / 9
): BiomechanicalMetrics {
  const timestamp = Date.now();
  if (!side || confidence < 0.45) {
    return {
      kneeAngle: null,
      torsoLean: null,
      hipAngle: null,
      heelLift: 'UNKNOWN',
      confidence,
      activeSide: side?.side ?? null,
      timestamp,
    };
  }

  const kneeAngle = calculateKneeAngle(side, aspectRatio);
  const torsoLean = calculateTorsoLean(side, aspectRatio);
  const hipAngle = calculateHipAngle(side, aspectRatio);
  const heelLift = heelDetector.evaluate(side, kneeAngle, aspectRatio);

  return {
    kneeAngle,
    torsoLean,
    hipAngle,
    heelLift,
    confidence,
    activeSide: side.side,
    timestamp,
  };
}

export function getKneeHeuristicStatus(angle: number | null): MetricStatus {
  if (angle === null) return 'unavailable';
  if (angle < COACHING_HEURISTICS.kneeAngle.deepCompressionCaution) return 'caution';
  return 'normal';
}

export function getTorsoHeuristicStatus(angle: number | null): MetricStatus {
  if (angle === null) return 'unavailable';
  if (angle > COACHING_HEURISTICS.torsoLean.moderateCautionMax) return 'unusual';
  if (angle > COACHING_HEURISTICS.torsoLean.uprightOptimalMax) return 'caution';
  return 'normal';
}

export function getHipHeuristicStatus(angle: number | null): MetricStatus {
  if (angle === null) return 'unavailable';
  if (angle < COACHING_HEURISTICS.hipAngle.excessiveFoldThreshold) return 'unusual';
  if (angle < 75) return 'caution';
  return 'normal';
}

export function getHeelHeuristicStatus(status: HeelLiftStatus): MetricStatus {
  if (status === 'UNKNOWN') return 'unavailable';
  if (status === 'YES') return 'unusual';
  return 'normal';
}
