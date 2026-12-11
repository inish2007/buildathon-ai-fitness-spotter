export interface LandmarkPoint {
  x: number;
  y: number;
  z: number;
  visibility?: number;
}

export type BodySide = 'left' | 'right';

export const POSE_LANDMARK_INDEX = {
  NOSE: 0,
  LEFT_EAR: 7,
  RIGHT_EAR: 8,
  LEFT_SHOULDER: 11,
  RIGHT_SHOULDER: 12,
  LEFT_ELBOW: 13,
  RIGHT_ELBOW: 14,
  LEFT_WRIST: 15,
  RIGHT_WRIST: 16,
  LEFT_HIP: 23,
  RIGHT_HIP: 24,
  LEFT_KNEE: 25,
  RIGHT_KNEE: 26,
  LEFT_ANKLE: 27,
  RIGHT_ANKLE: 28,
  LEFT_HEEL: 29,
  RIGHT_HEEL: 30,
  LEFT_FOOT_INDEX: 31,
  RIGHT_FOOT_INDEX: 32,
} as const;

export interface SideLandmarks {
  side: BodySide;
  shoulder: LandmarkPoint;
  hip: LandmarkPoint;
  knee: LandmarkPoint;
  ankle: LandmarkPoint;
  heel: LandmarkPoint;
  footIndex: LandmarkPoint;
}

export interface TrackingStatus {
  isReady: boolean;
  hasPose: boolean;
  fullBodyVisible: boolean;
  sideViewAligned: boolean;
  confidence: number;
  activeSide: BodySide | null;
  guidanceMessage: string;
}

export type MediaPipeInitStatus = 'idle' | 'loading' | 'ready' | 'error';
