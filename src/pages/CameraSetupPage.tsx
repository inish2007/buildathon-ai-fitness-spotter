import React, { useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { CameraControls } from '../components/camera/CameraControls';
import { CameraPreview } from '../components/camera/CameraPreview';
import { PositioningGuide } from '../components/camera/PositioningGuide';
import { UseCameraReturn } from '../hooks/useCamera';
import { UsePoseDetectionReturn } from '../hooks/usePoseDetection';

interface CameraSetupPageProps {
  camera: UseCameraReturn;
  pose: UsePoseDetectionReturn;
  onBeginAnalysis: () => void;
  onBack: () => void;
}

export const CameraSetupPage: React.FC<CameraSetupPageProps> = ({
  camera,
  pose,
  onBeginAnalysis,
  onBack,
}) => {
  const requestedRef = useRef(false);
  const { status, startCamera } = camera;

  useEffect(() => {
    if (!requestedRef.current && status === 'idle') {
      requestedRef.current = true;
      void startCamera();
    }
  }, [status, startCamera]);

  const cameraReady = camera.status === 'active';

  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-white transition-colors mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Home</span>
          </button>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-white">
            Camera & Framing Calibration
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-zinc-400">
            Verify full-body side visibility before launching your live squat coaching session.
          </p>
        </div>

        <button
          type="button"
          onClick={onBeginAnalysis}
          disabled={!cameraReady}
          className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs sm:text-sm font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A3FF12] ${
            cameraReady
              ? 'bg-[#A3FF12] text-black hover:bg-[#B8FF3B] shadow-glow'
              : 'cursor-not-allowed bg-white/10 text-zinc-500'
          }`}
        >
          {pose.trackingStatus.isReady && (
            <CheckCircle2 className="h-4 w-4 text-black" />
          )}
          <span>Begin Squat Analysis</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* Main Two-Column Setup Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 space-y-3">
          <CameraPreview
            videoRef={camera.videoRef}
            stream={camera.stream}
            cameraStatus={camera.status}
            cameraError={camera.errorMessage}
            isMirrored={camera.isMirrored}
            landmarks={pose.landmarks}
            trackingStatus={pose.trackingStatus}
            mediaPipeStatus={pose.mediaPipeStatus}
            mediaPipeError={pose.mediaPipeError}
            videoDimensions={pose.videoDimensions}
            fps={pose.fps}
            onRetryCamera={() => void camera.startCamera()}
            onRetryPoseModel={pose.retryInit}
            showGuideFrame
          />

          <CameraControls
            mode="setup"
            cameraStatus={camera.status}
            devices={camera.devices}
            selectedDeviceId={camera.selectedDeviceId}
            facingMode={camera.facingMode}
            isMirrored={camera.isMirrored}
            canSwitchFacing={camera.canSwitchFacing}
            onSelectDevice={(id) => void camera.selectDevice(id)}
            onToggleFacing={() => void camera.toggleFacingMode()}
            onToggleMirror={() =>
              camera.setMirroredOverride(!camera.isMirrored)
            }
            onRestartCamera={() => void camera.startCamera()}
          />
        </div>

        <div className="lg:col-span-4 space-y-4">
          <PositioningGuide
            trackingStatus={pose.trackingStatus}
            cameraReady={cameraReady}
          />
        </div>
      </div>
    </div>
  );
};
