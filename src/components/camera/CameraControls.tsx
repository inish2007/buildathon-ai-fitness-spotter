import React from 'react';
import {
  FlipHorizontal2,
  Pause,
  Play,
  RefreshCw,
  Square,
  SwitchCamera,
} from 'lucide-react';
import {
  CameraDeviceInfo,
  CameraFacingMode,
  CameraStatus,
} from '../../hooks/useCamera';

interface CameraControlsProps {
  cameraStatus: CameraStatus;
  devices: CameraDeviceInfo[];
  selectedDeviceId: string | null;
  facingMode: CameraFacingMode;
  isMirrored: boolean;
  canSwitchFacing: boolean;
  onSelectDevice: (deviceId: string) => void;
  onToggleFacing: () => void;
  onToggleMirror: () => void;
  onPauseResume?: () => void;
  onEndSession?: () => void;
  onRestartCamera?: () => void;
  mode: 'setup' | 'analysis';
}

export const CameraControls: React.FC<CameraControlsProps> = ({
  cameraStatus,
  devices,
  selectedDeviceId,
  facingMode,
  isMirrored,
  canSwitchFacing,
  onSelectDevice,
  onToggleFacing,
  onToggleMirror,
  onPauseResume,
  onEndSession,
  onRestartCamera,
  mode,
}) => {
  const isPaused = cameraStatus === 'paused';
  const isActiveOrPaused =
    cameraStatus === 'active' || cameraStatus === 'paused';

  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-white/[0.07] bg-[#111419] p-3">
      {/* Left: Device & Orientation Controls */}
      <div className="flex flex-wrap items-center gap-2">
        {devices.length > 1 && (
          <label className="flex items-center gap-2">
            <span className="sr-only">Select Camera</span>
            <select
              value={selectedDeviceId ?? ''}
              onChange={(e) => onSelectDevice(e.target.value)}
              aria-label="Select camera device"
              className="min-h-[40px] max-w-[200px] sm:max-w-[240px] rounded-xl border border-white/10 bg-[#171B22] px-3 py-1.5 text-xs font-medium text-zinc-200 focus:border-[#A3FF12] focus:outline-none"
            >
              {devices.map((device) => (
                <option key={device.deviceId} value={device.deviceId}>
                  {device.label}
                </option>
              ))}
            </select>
          </label>
        )}

        {canSwitchFacing && (
          <button
            type="button"
            onClick={onToggleFacing}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-medium text-zinc-200 hover:bg-white/[0.08] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A3FF12]"
          >
            <SwitchCamera className="h-3.5 w-3.5 text-[#A3FF12]" />
            <span>{facingMode === 'user' ? 'Rear Cam' : 'Front Cam'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onToggleMirror}
          aria-pressed={isMirrored}
          className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A3FF12] ${
            isMirrored
              ? 'border-[#A3FF12]/30 bg-[#A3FF12]/10 text-[#B8FF3B]'
              : 'border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08]'
          }`}
        >
          <FlipHorizontal2 className="h-3.5 w-3.5" />
          <span>Mirror</span>
        </button>

        {mode === 'setup' && onRestartCamera && (
          <button
            type="button"
            onClick={onRestartCamera}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-medium text-zinc-300 hover:bg-white/[0.08] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A3FF12]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh</span>
          </button>
        )}
      </div>

      {/* Right: Session Lifecycle Controls */}
      {mode === 'analysis' && (
        <div className="flex flex-1 sm:flex-initial items-center justify-end gap-2">
          {onPauseResume && isActiveOrPaused && (
            <button
              type="button"
              onClick={onPauseResume}
              className="inline-flex flex-1 sm:flex-initial min-h-[42px] items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-white hover:bg-white/[0.11] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A3FF12]"
            >
              {isPaused ? (
                <>
                  <Play className="h-3.5 w-3.5 text-[#A3FF12]" />
                  <span>Resume</span>
                </>
              ) : (
                <>
                  <Pause className="h-3.5 w-3.5 text-amber-400" />
                  <span>Pause</span>
                </>
              )}
            </button>
          )}

          {onEndSession && (
            <button
              type="button"
              onClick={onEndSession}
              className="inline-flex flex-1 sm:flex-initial min-h-[42px] items-center justify-center gap-2 rounded-xl bg-rose-500/15 border border-rose-500/35 px-4 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/25 hover:text-rose-200 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              <span>End Session</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
