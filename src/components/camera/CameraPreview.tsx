import React, { useEffect } from 'react';
import {
  AlertTriangle,
  Camera,
  CameraOff,
  Loader2,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import { CameraStatus } from '../../hooks/useCamera';
import {
  LandmarkPoint,
  MediaPipeInitStatus,
  TrackingStatus,
} from '../../types/pose';
import { SkeletonOverlay } from './SkeletonOverlay';

interface CameraPreviewProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  stream: MediaStream | null;
  cameraStatus: CameraStatus;
  cameraError: string | null;
  isMirrored: boolean;
  landmarks: LandmarkPoint[] | null;
  trackingStatus: TrackingStatus;
  mediaPipeStatus: MediaPipeInitStatus;
  mediaPipeError: string | null;
  videoDimensions: { width: number; height: number };
  fps?: number;
  sessionTimerText?: string;
  onRetryCamera: () => void;
  onRetryPoseModel: () => void;
  showGuideFrame?: boolean;
  compactHud?: boolean;
}

export const CameraPreview: React.FC<CameraPreviewProps> = ({
  videoRef,
  stream,
  cameraStatus,
  cameraError,
  isMirrored,
  landmarks,
  trackingStatus,
  mediaPipeStatus,
  mediaPipeError,
  videoDimensions,
  fps = 0,
  sessionTimerText,
  onRetryCamera,
  onRetryPoseModel,
  showGuideFrame = false,
  compactHud = false,
}) => {
  const isPaused = cameraStatus === 'paused';
  const hasStream = cameraStatus === 'active' || cameraStatus === 'paused';
  const confidencePct = Math.round(trackingStatus.confidence * 100);
  const showGuidanceBanner =
    hasStream && !isPaused && mediaPipeStatus === 'ready' && !trackingStatus.isReady;

  // Ensure the mounted <video> element always binds to the active MediaStream across page transitions
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (stream) {
      if (video.srcObject !== stream) {
        video.srcObject = stream;
      }
      if (cameraStatus === 'active') {
        void video.play().catch(() => {});
      }
    } else {
      video.srcObject = null;
    }
  }, [videoRef, stream, cameraStatus]);

  return (
    <div className="relative flex w-full items-center justify-center overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0B0D11] shadow-card min-h-[280px] sm:min-h-[380px] lg:min-h-[460px]">
      {/* Aspect-locked Video + Canvas container so normalized coordinates map 1:1 with zero cropping */}
      <div
        className="relative w-full mx-auto flex items-center justify-center"
        style={{
          aspectRatio: `${videoDimensions.width} / ${videoDimensions.height}`,
          maxWidth: `calc(68vh * ${videoDimensions.width / (videoDimensions.height || 1)})`,
        }}
      >
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`h-full w-full object-fill ${
            isMirrored ? '-scale-x-100' : ''
          } ${hasStream ? 'opacity-100' : 'opacity-0'}`}
        />

        {hasStream && mediaPipeStatus === 'ready' && (
          <SkeletonOverlay
            landmarks={landmarks}
            activeSide={trackingStatus.activeSide}
            width={videoDimensions.width}
            height={videoDimensions.height}
            isMirrored={isMirrored}
            isPaused={isPaused}
          />
        )}

        {/* Setup Framing Guide Silhouette */}
        {showGuideFrame && hasStream && (
          <div className="pointer-events-none absolute inset-4 rounded-xl border border-dashed border-white/20 flex items-end justify-center pb-3">
            {!showGuidanceBanner && (
              <span className="rounded-full bg-black/65 px-3 py-1 text-[11px] font-medium text-zinc-300 backdrop-blur-md border border-white/10">
                Keep head-to-heel silhouette inside dashed zone
              </span>
            )}
          </div>
        )}
      </div>

      {/* Top HUD Bar */}
      {hasStream && (
        <div className="pointer-events-none absolute inset-x-3 top-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {/* Camera Status Pill */}
            <div className="flex items-center gap-1.5 rounded-full bg-black/70 px-2.5 py-1 text-xs font-medium text-zinc-200 backdrop-blur-md border border-white/10">
              <span
                className={`h-2 w-2 rounded-full ${
                  isPaused
                    ? 'bg-amber-400'
                    : trackingStatus.hasPose
                      ? 'bg-[#A3FF12] animate-pulse'
                      : 'bg-zinc-400'
                }`}
              />
              <span>{isPaused ? 'Paused' : 'Live Feed'}</span>
              {!compactHud && fps > 0 && !isPaused && (
                <span className="text-zinc-500 font-mono text-[11px]">
                  {fps} FPS
                </span>
              )}
            </div>

            {/* Tracking Confidence Pill */}
            <div className="flex items-center gap-1.5 rounded-full bg-black/70 px-2.5 py-1 text-xs font-medium backdrop-blur-md border border-white/10">
              <span className="text-zinc-400">Confidence</span>
              <span
                className={`font-mono tabular-nums font-semibold ${
                  confidencePct >= 75
                    ? 'text-[#A3FF12]'
                    : confidencePct >= 55
                      ? 'text-amber-400'
                      : 'text-rose-400'
                }`}
              >
                {trackingStatus.hasPose ? `${confidencePct}%` : '—'}
              </span>
              {trackingStatus.activeSide && (
                <span className="ml-0.5 rounded bg-white/10 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-zinc-200">
                  {trackingStatus.activeSide}
                </span>
              )}
            </div>
          </div>

          {/* Live Session Timer */}
          {sessionTimerText && (
            <div className="rounded-full bg-black/70 px-3 py-1 font-mono text-xs font-semibold tabular-nums text-white backdrop-blur-md border border-white/10">
              {sessionTimerText}
            </div>
          )}
        </div>
      )}

      {/* Bottom Tracking Guidance Banner (when tracking is low / incomplete) */}
      {showGuidanceBanner && (
          <div className="pointer-events-none absolute inset-x-3 bottom-3 flex justify-center">
            <div className="flex items-center gap-2 rounded-xl border border-amber-400/30 bg-black/80 px-3.5 py-2 text-xs font-medium text-amber-200 backdrop-blur-md shadow-lg max-w-md text-center">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
              <span>
                {!trackingStatus.hasPose
                  ? 'Tracking unavailable — step into frame'
                  : trackingStatus.guidanceMessage}
              </span>
            </div>
          </div>
        )}

      {/* MediaPipe Loading Banner */}
      {hasStream && mediaPipeStatus === 'loading' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/55 backdrop-blur-sm p-6 text-center">
          <Loader2 className="h-7 w-7 animate-spin text-[#A3FF12] mb-3" />
          <p className="text-sm font-medium text-white">
            Initializing MediaPipe Pose Engine
          </p>
          <p className="mt-1 text-xs text-zinc-400 max-w-xs">
            Loading browser-based computer vision landmarks…
          </p>
        </div>
      )}

      {/* MediaPipe Error Banner */}
      {hasStream && mediaPipeStatus === 'error' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-md p-6 text-center">
          <AlertTriangle className="h-8 w-8 text-rose-400 mb-3" />
          <p className="text-sm font-semibold text-white">
            Pose Detection Initialization Failed
          </p>
          <p className="mt-1.5 text-xs text-zinc-400 max-w-sm">
            {mediaPipeError || 'Unable to load pose tracking model.'}
          </p>
          <button
            type="button"
            onClick={onRetryPoseModel}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#A3FF12] px-4 py-2 text-xs font-semibold text-black hover:bg-[#B8FF3B] transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry Pose Engine
          </button>
        </div>
      )}

      {/* Paused Overlay */}
      {isPaused && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/65 backdrop-blur-sm p-6 text-center">
          <div className="rounded-full bg-white/10 p-3 mb-3 border border-white/15">
            <Camera className="h-6 w-6 text-zinc-200" />
          </div>
          <p className="text-sm font-semibold text-white">Session Paused</p>
          <p className="mt-1 text-xs text-zinc-400">
            Resume camera to continue real-time biomechanical tracking.
          </p>
        </div>
      )}

      {/* Camera Requesting / Denied / Unavailable / Disconnected States */}
      {!hasStream && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0B0D11] p-6 text-center">
          {cameraStatus === 'requesting' ? (
            <>
              <Loader2 className="h-8 w-8 animate-spin text-[#A3FF12] mb-3" />
              <p className="text-sm font-medium text-white">
                Requesting Camera Access…
              </p>
              <p className="mt-1 text-xs text-zinc-400 max-w-xs">
                Approve the browser permission prompt to enable live pose analysis.
              </p>
            </>
          ) : cameraStatus === 'permission-denied' ? (
            <>
              <div className="rounded-full bg-rose-500/10 p-3.5 mb-3 border border-rose-500/25">
                <ShieldAlert className="h-7 w-7 text-rose-400" />
              </div>
              <p className="text-base font-semibold text-white">
                Camera Permission Denied
              </p>
              <p className="mt-1.5 text-xs text-zinc-400 max-w-sm leading-relaxed">
                {cameraError}
              </p>
              <button
                type="button"
                onClick={onRetryCamera}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#A3FF12] px-4 py-2.5 text-xs font-semibold text-black hover:bg-[#B8FF3B] transition-colors"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry Permission
              </button>
            </>
          ) : (
            <>
              <div className="rounded-full bg-white/[0.05] p-3.5 mb-3 border border-white/10">
                <CameraOff className="h-7 w-7 text-zinc-400" />
              </div>
              <p className="text-base font-semibold text-white">
                {cameraStatus === 'disconnected'
                  ? 'Camera Disconnected'
                  : cameraStatus === 'unavailable'
                    ? 'No Camera Available'
                    : 'Camera Inactive'}
              </p>
              <p className="mt-1.5 text-xs text-zinc-400 max-w-sm leading-relaxed">
                {cameraError ||
                  'Enable your device camera to start real-time squat posture tracking.'}
              </p>
              <button
                type="button"
                onClick={onRetryCamera}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/15 border border-white/10 transition-colors"
              >
                <Camera className="h-3.5 w-3.5" />
                Connect Camera
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};
