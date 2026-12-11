import {
  BodySide,
  LandmarkPoint,
  POSE_LANDMARK_INDEX,
  SideLandmarks,
  TrackingStatus,
} from '../types/pose';

export const MIN_LANDMARK_VISIBILITY = 0.5;
export const MIN_FOOT_VISIBILITY = 0.4;
export const MIN_OVERALL_CONFIDENCE = 0.55;

export interface SkeletonSegment {
  from: number;
  to: number;
  emphasis: 'primary' | 'secondary';
}

/**
 * Pose connections tailored for biomechanical squat analysis.
 * Lower-body and torso segments are emphasized; upper-body arms/face stay subtle.
 */
export const SQUAT_SKELETON_SEGMENTS: SkeletonSegment[] = [
  // Primary biomechanical chain (left & right)
  { from: POSE_LANDMARK_INDEX.LEFT_SHOULDER, to: POSE_LANDMARK_INDEX.LEFT_HIP, emphasis: 'primary' },
  { from: POSE_LANDMARK_INDEX.RIGHT_SHOULDER, to: POSE_LANDMARK_INDEX.RIGHT_HIP, emphasis: 'primary' },
  { from: POSE_LANDMARK_INDEX.LEFT_HIP, to: POSE_LANDMARK_INDEX.LEFT_KNEE, emphasis: 'primary' },
  { from: POSE_LANDMARK_INDEX.RIGHT_HIP, to: POSE_LANDMARK_INDEX.RIGHT_KNEE, emphasis: 'primary' },
  { from: POSE_LANDMARK_INDEX.LEFT_KNEE, to: POSE_LANDMARK_INDEX.LEFT_ANKLE, emphasis: 'primary' },
  { from: POSE_LANDMARK_INDEX.RIGHT_KNEE, to: POSE_LANDMARK_INDEX.RIGHT_ANKLE, emphasis: 'primary' },
  { from: POSE_LANDMARK_INDEX.LEFT_ANKLE, to: POSE_LANDMARK_INDEX.LEFT_HEEL, emphasis: 'primary' },
  { from: POSE_LANDMARK_INDEX.RIGHT_ANKLE, to: POSE_LANDMARK_INDEX.RIGHT_HEEL, emphasis: 'primary' },
  { from: POSE_LANDMARK_INDEX.LEFT_HEEL, to: POSE_LANDMARK_INDEX.LEFT_FOOT_INDEX, emphasis: 'primary' },
  { from: POSE_LANDMARK_INDEX.RIGHT_HEEL, to: POSE_LANDMARK_INDEX.RIGHT_FOOT_INDEX, emphasis: 'primary' },
  { from: POSE_LANDMARK_INDEX.LEFT_ANKLE, to: POSE_LANDMARK_INDEX.LEFT_FOOT_INDEX, emphasis: 'primary' },
  { from: POSE_LANDMARK_INDEX.RIGHT_ANKLE, to: POSE_LANDMARK_INDEX.RIGHT_FOOT_INDEX, emphasis: 'primary' },
  // Secondary structural segments
  { from: POSE_LANDMARK_INDEX.LEFT_SHOULDER, to: POSE_LANDMARK_INDEX.RIGHT_SHOULDER, emphasis: 'secondary' },
  { from: POSE_LANDMARK_INDEX.LEFT_HIP, to: POSE_LANDMARK_INDEX.RIGHT_HIP, emphasis: 'secondary' },
  { from: POSE_LANDMARK_INDEX.LEFT_SHOULDER, to: POSE_LANDMARK_INDEX.LEFT_ELBOW, emphasis: 'secondary' },
  { from: POSE_LANDMARK_INDEX.LEFT_ELBOW, to: POSE_LANDMARK_INDEX.LEFT_WRIST, emphasis: 'secondary' },
  { from: POSE_LANDMARK_INDEX.RIGHT_SHOULDER, to: POSE_LANDMARK_INDEX.RIGHT_ELBOW, emphasis: 'secondary' },
  { from: POSE_LANDMARK_INDEX.RIGHT_ELBOW, to: POSE_LANDMARK_INDEX.RIGHT_WRIST, emphasis: 'secondary' },
];

export const TRACKED_CORE_INDICES = new Set<number>([
  POSE_LANDMARK_INDEX.LEFT_SHOULDER,
  POSE_LANDMARK_INDEX.RIGHT_SHOULDER,
  POSE_LANDMARK_INDEX.LEFT_HIP,
  POSE_LANDMARK_INDEX.RIGHT_HIP,
  POSE_LANDMARK_INDEX.LEFT_KNEE,
  POSE_LANDMARK_INDEX.RIGHT_KNEE,
  POSE_LANDMARK_INDEX.LEFT_ANKLE,
  POSE_LANDMARK_INDEX.RIGHT_ANKLE,
  POSE_LANDMARK_INDEX.LEFT_HEEL,
  POSE_LANDMARK_INDEX.RIGHT_HEEL,
  POSE_LANDMARK_INDEX.LEFT_FOOT_INDEX,
  POSE_LANDMARK_INDEX.RIGHT_FOOT_INDEX,
]);

export function isLandmarkValid(
  landmark: LandmarkPoint | undefined,
  minVisibility = MIN_LANDMARK_VISIBILITY
): landmark is LandmarkPoint {
  if (!landmark) return false;
  if (!Number.isFinite(landmark.x) || !Number.isFinite(landmark.y)) return false;
  const vis = landmark.visibility ?? 1;
  return vis >= minVisibility;
}

export function isLandmarkInFrame(landmark: LandmarkPoint, margin = 0.02): boolean {
  return (
    landmark.x >= margin &&
    landmark.x <= 1 - margin &&
    landmark.y >= margin &&
    landmark.y <= 1 - margin
  );
}

function getSideIndices(side: BodySide) {
  if (side === 'left') {
    return {
      shoulder: POSE_LANDMARK_INDEX.LEFT_SHOULDER,
      hip: POSE_LANDMARK_INDEX.LEFT_HIP,
      knee: POSE_LANDMARK_INDEX.LEFT_KNEE,
      ankle: POSE_LANDMARK_INDEX.LEFT_ANKLE,
      heel: POSE_LANDMARK_INDEX.LEFT_HEEL,
      footIndex: POSE_LANDMARK_INDEX.LEFT_FOOT_INDEX,
    };
  }
  return {
    shoulder: POSE_LANDMARK_INDEX.RIGHT_SHOULDER,
    hip: POSE_LANDMARK_INDEX.RIGHT_HIP,
    knee: POSE_LANDMARK_INDEX.RIGHT_KNEE,
    ankle: POSE_LANDMARK_INDEX.RIGHT_ANKLE,
    heel: POSE_LANDMARK_INDEX.RIGHT_HEEL,
    footIndex: POSE_LANDMARK_INDEX.RIGHT_FOOT_INDEX,
  };
}

export function getSideAverageVisibility(
  landmarks: LandmarkPoint[],
  side: BodySide
): number {
  const idx = getSideIndices(side);
  const points = [
    landmarks[idx.shoulder],
    landmarks[idx.hip],
    landmarks[idx.knee],
    landmarks[idx.ankle],
    landmarks[idx.heel],
    landmarks[idx.footIndex],
  ];
  const validCount = points.filter(Boolean).length;
  if (validCount === 0) return 0;

  const total = points.reduce((sum, pt) => sum + (pt?.visibility ?? 0), 0);
  return total / 6;
}

/**
 * Selects the more visible side of the body for side-view squat analysis.
 * Uses hysteresis when a previous side is provided to prevent mid-rep jitter.
 */
export function selectActiveSide(
  landmarks: LandmarkPoint[],
  previousSide: BodySide | null = null
): { sideLandmarks: SideLandmarks; confidence: number } | null {
  if (!landmarks || landmarks.length < 33) return null;

  const leftScore = getSideAverageVisibility(landmarks, 'left');
  const rightScore = getSideAverageVisibility(landmarks, 'right');

  let chosenSide: BodySide;
  if (previousSide === 'left') {
    chosenSide = rightScore > leftScore + 0.08 ? 'right' : 'left';
  } else if (previousSide === 'right') {
    chosenSide = leftScore > rightScore + 0.08 ? 'left' : 'right';
  } else {
    chosenSide = leftScore >= rightScore ? 'left' : 'right';
  }

  const chosenScore = chosenSide === 'left' ? leftScore : rightScore;
  const idx = getSideIndices(chosenSide);

  const shoulder = landmarks[idx.shoulder];
  const hip = landmarks[idx.hip];
  const knee = landmarks[idx.knee];
  const ankle = landmarks[idx.ankle];
  const heel = landmarks[idx.heel];
  const footIndex = landmarks[idx.footIndex];

  if (!shoulder || !hip || !knee || !ankle || !heel || !footIndex) {
    return null;
  }

  return {
    sideLandmarks: {
      side: chosenSide,
      shoulder,
      hip,
      knee,
      ankle,
      heel,
      footIndex,
    },
    confidence: chosenScore,
  };
}

/**
 * Evaluates full-body visibility, framing, confidence, and side-view alignment.
 */
export function evaluateTrackingStatus(
  landmarks: LandmarkPoint[] | null,
  previousSide: BodySide | null = null
): TrackingStatus {
  if (!landmarks || landmarks.length < 33) {
    return {
      isReady: false,
      hasPose: false,
      fullBodyVisible: false,
      sideViewAligned: false,
      confidence: 0,
      activeSide: null,
      guidanceMessage: 'Step into the camera frame so your full body is visible.',
    };
  }

  const selected = selectActiveSide(landmarks, previousSide);
  if (!selected) {
    return {
      isReady: false,
      hasPose: false,
      fullBodyVisible: false,
      sideViewAligned: false,
      confidence: 0,
      activeSide: null,
      guidanceMessage: 'Tracking unavailable — step back into frame.',
    };
  }

  const { sideLandmarks, confidence } = selected;
  const coreVisible =
    isLandmarkValid(sideLandmarks.shoulder) &&
    isLandmarkValid(sideLandmarks.hip) &&
    isLandmarkValid(sideLandmarks.knee) &&
    isLandmarkValid(sideLandmarks.ankle);

  const inFrame =
    isLandmarkInFrame(sideLandmarks.shoulder, 0.02) &&
    isLandmarkInFrame(sideLandmarks.hip, 0.02) &&
    isLandmarkInFrame(sideLandmarks.knee, 0.02) &&
    isLandmarkInFrame(sideLandmarks.ankle, 0.015);

  const fullBodyVisible = coreVisible && inFrame;

  // Estimate side-view alignment: in a clean profile view, left and right hips/shoulders
  // have much smaller horizontal separation than the vertical torso length.
  const leftShoulder = landmarks[POSE_LANDMARK_INDEX.LEFT_SHOULDER];
  const rightShoulder = landmarks[POSE_LANDMARK_INDEX.RIGHT_SHOULDER];
  const leftHip = landmarks[POSE_LANDMARK_INDEX.LEFT_HIP];
  const rightHip = landmarks[POSE_LANDMARK_INDEX.RIGHT_HIP];

  let sideViewAligned = true;
  if (
    isLandmarkValid(leftShoulder, 0.4) &&
    isLandmarkValid(rightShoulder, 0.4) &&
    isLandmarkValid(leftHip, 0.4) &&
    isLandmarkValid(rightHip, 0.4)
  ) {
    const torsoHeight = Math.abs(
      (leftShoulder.y + rightShoulder.y) / 2 - (leftHip.y + rightHip.y) / 2
    );
    const hipWidth = Math.abs(leftHip.x - rightHip.x);
    const shoulderWidth = Math.abs(leftShoulder.x - rightShoulder.x);
    const ratio = torsoHeight > 0.05 ? Math.max(hipWidth, shoulderWidth) / torsoHeight : 1;
    // When facing straight at the camera, shoulder/hip width is ~0.55-0.9x torso height.
    // In a ~45-90 degree side profile, width ratio drops well below ~0.52.
    sideViewAligned = ratio < 0.55;
  }

  const confidenceOk = confidence >= MIN_OVERALL_CONFIDENCE;

  let guidanceMessage = 'Full body locked — ready for squat analysis.';
  if (!coreVisible) {
    guidanceMessage = 'Reposition yourself so shoulder, hip, knee, and ankle are visible.';
  } else if (!inFrame) {
    guidanceMessage = 'Step slightly back so your head-to-foot silhouette fits inside the frame.';
  } else if (!confidenceOk) {
    guidanceMessage = 'Low tracking confidence — improve lighting or clear background clutter.';
  } else if (!sideViewAligned) {
    guidanceMessage = 'Rotate sideways (~90° profile) relative to the camera for accurate side analysis.';
  }

  return {
    isReady: fullBodyVisible && confidenceOk && sideViewAligned,
    hasPose: true,
    fullBodyVisible,
    sideViewAligned,
    confidence,
    activeSide: sideLandmarks.side,
    guidanceMessage,
  };
}
