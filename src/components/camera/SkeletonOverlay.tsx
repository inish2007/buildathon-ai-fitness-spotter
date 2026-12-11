import React, { useEffect, useRef } from 'react';
import { BodySide, LandmarkPoint, POSE_LANDMARK_INDEX } from '../../types/pose';
import {
  isLandmarkValid,
  MIN_FOOT_VISIBILITY,
  MIN_LANDMARK_VISIBILITY,
  SQUAT_SKELETON_SEGMENTS,
  TRACKED_CORE_INDICES,
} from '../../utils/poseHelpers';

interface SkeletonOverlayProps {
  landmarks: LandmarkPoint[] | null;
  activeSide: BodySide | null;
  width: number;
  height: number;
  isMirrored: boolean;
  isPaused?: boolean;
}

function drawAngleArc(
  ctx: CanvasRenderingContext2D,
  center: { x: number; y: number },
  p1: { x: number; y: number },
  p2: { x: number; y: number },
  radius: number,
  strokeStyle: string
) {
  const a1 = Math.atan2(p1.y - center.y, p1.x - center.x);
  const a2 = Math.atan2(p2.y - center.y, p2.x - center.x);
  let diff = a2 - a1;
  while (diff <= -Math.PI) diff += Math.PI * 2;
  while (diff > Math.PI) diff -= Math.PI * 2;

  ctx.save();
  ctx.beginPath();
  ctx.arc(center.x, center.y, radius, a1, a1 + diff, diff < 0);
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

export const SkeletonOverlay: React.FC<SkeletonOverlayProps> = ({
  landmarks,
  activeSide,
  width,
  height,
  isMirrored,
  isPaused = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!landmarks || landmarks.length < 33 || isPaused) {
      return;
    }

    const toPx = (lm: LandmarkPoint) => ({
      x: lm.x * canvas.width,
      y: lm.y * canvas.height,
    });

    // Draw vertical reference plumb line from active hip to visualize torso lean convention
    if (activeSide) {
      const hipIdx =
        activeSide === 'left'
          ? POSE_LANDMARK_INDEX.LEFT_HIP
          : POSE_LANDMARK_INDEX.RIGHT_HIP;
      const shoulderIdx =
        activeSide === 'left'
          ? POSE_LANDMARK_INDEX.LEFT_SHOULDER
          : POSE_LANDMARK_INDEX.RIGHT_SHOULDER;
      const kneeIdx =
        activeSide === 'left'
          ? POSE_LANDMARK_INDEX.LEFT_KNEE
          : POSE_LANDMARK_INDEX.RIGHT_KNEE;
      const ankleIdx =
        activeSide === 'left'
          ? POSE_LANDMARK_INDEX.LEFT_ANKLE
          : POSE_LANDMARK_INDEX.RIGHT_ANKLE;

      const hipLm = landmarks[hipIdx];
      const shoulderLm = landmarks[shoulderIdx];
      const kneeLm = landmarks[kneeIdx];
      const ankleLm = landmarks[ankleIdx];

      if (isLandmarkValid(hipLm) && isLandmarkValid(shoulderLm)) {
        const hipPx = toPx(hipLm);
        const shoulderPx = toPx(shoulderLm);
        const torsoLen = Math.hypot(
          shoulderPx.x - hipPx.x,
          shoulderPx.y - hipPx.y
        );

        ctx.save();
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(hipPx.x, hipPx.y);
        ctx.lineTo(hipPx.x, hipPx.y - torsoLen * 0.92);
        ctx.stroke();
        ctx.restore();

        // Torso lean arc relative to vertical axis
        drawAngleArc(
          ctx,
          hipPx,
          { x: hipPx.x, y: hipPx.y - torsoLen },
          shoulderPx,
          Math.max(18, Math.min(34, torsoLen * 0.25)),
          'rgba(163, 255, 18, 0.7)'
        );
      }

      // Knee angle arc
      if (
        isLandmarkValid(hipLm) &&
        isLandmarkValid(kneeLm) &&
        isLandmarkValid(ankleLm)
      ) {
        drawAngleArc(
          ctx,
          toPx(kneeLm),
          toPx(hipLm),
          toPx(ankleLm),
          22,
          'rgba(163, 255, 18, 0.7)'
        );
      }
    }

    // Draw skeleton segments
    for (const seg of SQUAT_SKELETON_SEGMENTS) {
      const fromLm = landmarks[seg.from];
      const toLm = landmarks[seg.to];

      const minVis =
        seg.from >= 29 || seg.to >= 29
          ? MIN_FOOT_VISIBILITY
          : MIN_LANDMARK_VISIBILITY;

      if (!isLandmarkValid(fromLm, minVis) || !isLandmarkValid(toLm, minVis)) {
        continue;
      }

      const p1 = toPx(fromLm);
      const p2 = toPx(toLm);

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);

      if (seg.emphasis === 'primary') {
        ctx.strokeStyle = 'rgba(163, 255, 18, 0.88)';
        ctx.lineWidth = 3.5;
        ctx.shadowColor = 'rgba(163, 255, 18, 0.35)';
        ctx.shadowBlur = 8;
      } else {
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.32)';
        ctx.lineWidth = 2;
      }

      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();
    }

    // Draw joint landmarks
    landmarks.forEach((lm, index) => {
      if (!TRACKED_CORE_INDICES.has(index)) return;
      const minVis = index >= 29 ? MIN_FOOT_VISIBILITY : MIN_LANDMARK_VISIBILITY;
      if (!isLandmarkValid(lm, minVis)) return;

      const { x, y } = toPx(lm);
      const isFoot = index >= 29;
      const outerRadius = isFoot ? 4.5 : 6;
      const innerRadius = isFoot ? 2 : 2.8;

      ctx.save();
      // Dark contrast ring
      ctx.beginPath();
      ctx.arc(x, y, outerRadius + 2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(8, 9, 11, 0.85)';
      ctx.fill();

      // Electric lime joint ring
      ctx.beginPath();
      ctx.arc(x, y, outerRadius, 0, Math.PI * 2);
      ctx.fillStyle = '#A3FF12';
      ctx.fill();

      // White center dot
      ctx.beginPath();
      ctx.arc(x, y, innerRadius, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.restore();
    });
  }, [landmarks, activeSide, width, height, isPaused]);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none absolute inset-0 h-full w-full ${
        isMirrored ? '-scale-x-100' : ''
      }`}
      aria-hidden="true"
    />
  );
};
