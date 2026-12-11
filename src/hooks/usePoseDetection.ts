import { FilesetResolver, PoseLandmarker } from '@mediapipe/tasks-vision';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BodySide,
  LandmarkPoint,
  MediaPipeInitStatus,
  TrackingStatus,
} from '../types/pose';
import { evaluateTrackingStatus } from '../utils/poseHelpers';

const DEFAULT_WASM_PATH =
  (import.meta.env.VITE_MEDIAPIPE_WASM_URL as string | undefined)?.trim() ||
  `${import.meta.env.BASE_URL}mediapipe/wasm`;

const DEFAULT_MODEL_URL =
  (import.meta.env.VITE_MEDIAPIPE_MODEL_URL as string | undefined)?.trim() ||
  'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';

export interface UsePoseDetectionOptions {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  enabled: boolean;
  isCameraActive: boolean;
}

export interface UsePoseDetectionReturn {
  landmarks: LandmarkPoint[] | null;
  trackingStatus: TrackingStatus;
  mediaPipeStatus: MediaPipeInitStatus;
  mediaPipeError: string | null;
  videoDimensions: { width: number; height: number };
  fps: number;
  retryInit: () => void;
}

const EMPTY_TRACKING: TrackingStatus = {
  isReady: false,
  hasPose: false,
  fullBodyVisible: false,
  sideViewAligned: false,
  confidence: 0,
  activeSide: null,
  guidanceMessage: 'Waiting for pose tracking initialization…',
};

export function usePoseDetection({
  videoRef,
  enabled,
  isCameraActive,
}: UsePoseDetectionOptions): UsePoseDetectionReturn {
  const landmarkerRef = useRef<PoseLandmarker | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastVideoTimeRef = useRef<number>(-1);
  const lastTimestampRef = useRef<number>(0);
  const previousSideRef = useRef<BodySide | null>(null);
  const frameCounterRef = useRef<{ count: number; windowStart: number }>({
    count: 0,
    windowStart: performance.now(),
  });

  const [mediaPipeStatus, setMediaPipeStatus] =
    useState<MediaPipeInitStatus>('idle');
  const [mediaPipeError, setMediaPipeError] = useState<string | null>(null);
  const [initAttempt, setInitAttempt] = useState(0);

  const [landmarks, setLandmarks] = useState<LandmarkPoint[] | null>(null);
  const [trackingStatus, setTrackingStatus] =
    useState<TrackingStatus>(EMPTY_TRACKING);
  const [videoDimensions, setVideoDimensions] = useState({
    width: 1280,
    height: 720,
  });
  const [fps, setFps] = useState(0);

  const retryInit = useCallback(() => {
    setInitAttempt((prev) => prev + 1);
  }, []);

  // Initialize MediaPipe PoseLandmarker
  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;

    async function initPoseLandmarker() {
      setMediaPipeStatus('loading');
      setMediaPipeError(null);

      try {
        const vision = await FilesetResolver.forVisionTasks(DEFAULT_WASM_PATH);
        if (cancelled) return;

        let landmarker: PoseLandmarker | null = null;
        try {
          landmarker = await PoseLandmarker.createFromOptions(vision, {
            baseOptions: {
              modelAssetPath: DEFAULT_MODEL_URL,
              delegate: 'GPU',
            },
            runningMode: 'VIDEO',
            numPoses: 1,
            minPoseDetectionConfidence: 0.5,
            minPosePresenceConfidence: 0.5,
            minTrackingConfidence: 0.5,
          });
        } catch {
          // Graceful CPU fallback when WebGL/GPU delegate is unavailable
          landmarker = await PoseLandmarker.createFromOptions(vision, {
            baseOptions: {
              modelAssetPath: DEFAULT_MODEL_URL,
              delegate: 'CPU',
            },
            runningMode: 'VIDEO',
            numPoses: 1,
            minPoseDetectionConfidence: 0.5,
            minPosePresenceConfidence: 0.5,
            minTrackingConfidence: 0.5,
          });
        }

        if (cancelled) {
          landmarker.close();
          return;
        }

        landmarkerRef.current = landmarker;
        setMediaPipeStatus('ready');
      } catch (err) {
        if (cancelled) return;
        setMediaPipeStatus('error');
        setMediaPipeError(
          err instanceof Error
            ? `Pose model failed to load: ${err.message}`
            : 'Unable to initialize MediaPipe Pose Landmarker. Check your internet connection for model download and retry.'
        );
      }
    }

    void initPoseLandmarker();

    return () => {
      cancelled = true;
      if (landmarkerRef.current) {
        try {
          landmarkerRef.current.close();
        } catch {
          // Ignore disposal errors
        }
        landmarkerRef.current = null;
      }
    };
  }, [enabled, initAttempt]);

  // Continuous requestAnimationFrame pose inference loop
  useEffect(() => {
    if (!enabled || !isCameraActive || mediaPipeStatus !== 'ready') {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (!isCameraActive) {
        setLandmarks(null);
        setFps(0);
      }
      return;
    }

    let running = true;

    const tick = () => {
      if (!running) return;

      const video = videoRef.current;
      const landmarker = landmarkerRef.current;

      if (
        video &&
        landmarker &&
        video.readyState >= 2 &&
        video.videoWidth > 0 &&
        video.videoHeight > 0
      ) {
        setVideoDimensions((prev) =>
          prev.width === video.videoWidth && prev.height === video.videoHeight
            ? prev
            : { width: video.videoWidth, height: video.videoHeight }
        );

        if (video.currentTime !== lastVideoTimeRef.current) {
          lastVideoTimeRef.current = video.currentTime;

          // MediaPipe requires strictly increasing timestamps in ms
          const now = performance.now();
          const ts =
            now <= lastTimestampRef.current ? lastTimestampRef.current + 1 : now;
          lastTimestampRef.current = ts;

          try {
            const result = landmarker.detectForVideo(video, ts);
            const detected = result.landmarks?.[0] ?? null;
            const mapped: LandmarkPoint[] | null = detected
              ? detected.map((lm) => ({
                  x: lm.x,
                  y: lm.y,
                  z: lm.z,
                  visibility: lm.visibility,
                }))
              : null;

            const status = evaluateTrackingStatus(
              mapped,
              previousSideRef.current
            );
            if (status.activeSide) {
              previousSideRef.current = status.activeSide;
            }

            setLandmarks(mapped);
            setTrackingStatus(status);

            // Calculate smoothed inference FPS
            frameCounterRef.current.count += 1;
            const elapsed = now - frameCounterRef.current.windowStart;
            if (elapsed >= 1000) {
              setFps(Math.round((frameCounterRef.current.count * 1000) / elapsed));
              frameCounterRef.current.count = 0;
              frameCounterRef.current.windowStart = now;
            }
          } catch {
            // Keep loop alive if a transient frame error occurs
          }
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      running = false;
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [enabled, isCameraActive, mediaPipeStatus, videoRef]);

  return {
    landmarks,
    trackingStatus,
    mediaPipeStatus,
    mediaPipeError,
    videoDimensions,
    fps,
    retryInit,
  };
}
