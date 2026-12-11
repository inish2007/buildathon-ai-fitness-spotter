import React, { useState } from 'react';
import { Info } from 'lucide-react';
import { CoachingPanel } from '../components/analysis/CoachingPanel';
import { ExerciseModal } from '../components/analysis/ExerciseModal';
import { MetricCard } from '../components/analysis/MetricCard';
import { RepCounter } from '../components/analysis/RepCounter';
import { SquatPhaseIndicator } from '../components/analysis/SquatPhaseIndicator';
import { CameraControls } from '../components/camera/CameraControls';
import { CameraPreview } from '../components/camera/CameraPreview';
import { formatDuration } from '../components/summary/SessionSummary';
import { UseCameraReturn } from '../hooks/useCamera';
import { UsePoseDetectionReturn } from '../hooks/usePoseDetection';
import { UseSquatAnalysisReturn } from '../hooks/useSquatAnalysis';
import { CorrectiveExercise } from '../types/analysis';
import {
  getHeelHeuristicStatus,
  getHipHeuristicStatus,
  getKneeHeuristicStatus,
  getTorsoHeuristicStatus,
} from '../utils/biomechanics';

interface AnalysisPageProps {
  camera: UseCameraReturn;
  pose: UsePoseDetectionReturn;
  analysis: UseSquatAnalysisReturn;
  onEndSession: () => void;
}

export const AnalysisPage: React.FC<AnalysisPageProps> = ({
  camera,
  pose,
  analysis,
  onEndSession,
}) => {
  const [selectedExercise, setSelectedExercise] =
    useState<CorrectiveExercise | null>(null);

  const sessionTimerText = formatDuration(analysis.sessionSeconds);
  const isTrackingAvailable =
    camera.status === 'active' &&
    pose.mediaPipeStatus === 'ready' &&
    pose.trackingStatus.hasPose &&
    pose.trackingStatus.confidence >= 0.45;

  const { metrics, trends } = analysis;

  const kneeValue =
    isTrackingAvailable && metrics.kneeAngle !== null
      ? metrics.kneeAngle.toFixed(1)
      : '—';
  const torsoValue =
    isTrackingAvailable && metrics.torsoLean !== null
      ? metrics.torsoLean.toFixed(1)
      : '—';
  const hipValue =
    isTrackingAvailable && metrics.hipAngle !== null
      ? metrics.hipAngle.toFixed(1)
      : '—';
  const heelValue = isTrackingAvailable ? metrics.heelLift : 'UNKNOWN';

  const handlePauseResume = () => {
    if (camera.status === 'paused') {
      camera.resumeCamera();
    } else {
      camera.pauseCamera();
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] px-3 py-4 sm:px-6 lg:px-8 lg:py-5 pb-24 lg:pb-6">
      {/*
        Desktop Layout (~65% left camera + controls, ~35% right coaching + metrics)
        Mobile Layout: Camera top -> 2-col Metrics -> Phase/Reps -> Coaching & Exercises -> One-hand bottom bar
      */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-start">
        {/* LEFT COLUMN (~65% on desktop = 8 of 12 cols) */}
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
            sessionTimerText={sessionTimerText}
            onRetryCamera={() => void camera.startCamera()}
            onRetryPoseModel={pose.retryInit}
            compactHud
          />

          {/* Desktop Controls (hidden on mobile; mobile uses sticky bottom bar for one-hand use) */}
          <div className="hidden lg:block">
            <CameraControls
              mode="analysis"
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
              onPauseResume={handlePauseResume}
              onEndSession={onEndSession}
            />
          </div>

          {/* Squat Movement Phase & Rep Counter */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-7">
              <SquatPhaseIndicator
                phase={analysis.squatPhase}
                isTrackingAvailable={isTrackingAvailable}
              />
            </div>
            <div className="sm:col-span-5">
              <RepCounter
                repCount={analysis.repCount}
                sessionTimerText={sessionTimerText}
              />
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (~35% on desktop = 4 of 12 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-3.5">
          {/* On mobile, Metrics appear above Coaching; on desktop, Coaching sits prominently at top of right column */}
          <div className="order-2 lg:order-1">
            <CoachingPanel
              coaching={analysis.coaching}
              aiLoading={analysis.aiLoading}
              aiError={analysis.aiError}
              aiMode={analysis.aiMode}
              isTrackingAvailable={isTrackingAvailable}
              onSwitchToMock={() => analysis.setAiMode('mock')}
              onLearnExercise={setSelectedExercise}
            />
          </div>

          {/* Four Live Biomechanical Metric Cards (2x2 grid on both desktop and mobile) */}
          <div className="order-1 lg:order-2 space-y-2.5">
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
              <MetricCard
                label="Knee Angle"
                value={kneeValue}
                unit="°"
                sublabel="Hip → Knee → Ankle"
                status={
                  isTrackingAvailable
                    ? getKneeHeuristicStatus(metrics.kneeAngle)
                    : 'unavailable'
                }
                trend={trends.kneeAngle}
              />
              <MetricCard
                label="Torso Lean"
                value={torsoValue}
                unit="°"
                sublabel="0° = upright vertical"
                status={
                  isTrackingAvailable
                    ? getTorsoHeuristicStatus(metrics.torsoLean)
                    : 'unavailable'
                }
                trend={trends.torsoLean}
              />
              <MetricCard
                label="Hip Angle"
                value={hipValue}
                unit="°"
                sublabel="Shoulder → Hip → Knee"
                status={
                  isTrackingAvailable
                    ? getHipHeuristicStatus(metrics.hipAngle)
                    : 'unavailable'
                }
                trend={trends.hipAngle}
              />
              <MetricCard
                label="Heel Lift"
                value={heelValue}
                sublabel={
                  heelValue === 'YES'
                    ? 'Heel lift detected'
                    : heelValue === 'NO'
                      ? 'No heel lift detected'
                      : 'Insufficient confidence'
                }
                status={
                  isTrackingAvailable
                    ? getHeelHeuristicStatus(metrics.heelLift)
                    : 'unavailable'
                }
              />
            </div>

            <div className="flex items-start gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-[11px] text-zinc-500">
              <Info className="h-3.5 w-3.5 shrink-0 text-zinc-500 mt-0.5" />
              <span>
                Metric status indicators reflect configurable coaching heuristics, not medical thresholds.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky One-Hand Control Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/[0.08] bg-[#08090B]/95 p-3 backdrop-blur-xl lg:hidden">
        <CameraControls
          mode="analysis"
          cameraStatus={camera.status}
          devices={camera.devices}
          selectedDeviceId={camera.selectedDeviceId}
          facingMode={camera.facingMode}
          isMirrored={camera.isMirrored}
          canSwitchFacing={camera.canSwitchFacing}
          onSelectDevice={(id) => void camera.selectDevice(id)}
          onToggleFacing={() => void camera.toggleFacingMode()}
          onToggleMirror={() => camera.setMirroredOverride(!camera.isMirrored)}
          onPauseResume={handlePauseResume}
          onEndSession={onEndSession}
        />
      </div>

      <ExerciseModal
        exercise={selectedExercise}
        onClose={() => setSelectedExercise(null)}
      />
    </div>
  );
};
