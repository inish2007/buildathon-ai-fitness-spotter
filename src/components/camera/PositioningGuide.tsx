import React from 'react';
import {
  CheckCircle2,
  CircleDashed,
  Eye,
  Maximize2,
  Ruler,
  Sun,
  UserCheck,
} from 'lucide-react';
import { TrackingStatus } from '../../types/pose';

interface PositioningGuideProps {
  trackingStatus: TrackingStatus;
  cameraReady: boolean;
}

export const PositioningGuide: React.FC<PositioningGuideProps> = ({
  trackingStatus,
  cameraReady,
}) => {
  const checks = [
    {
      label: 'Full Body Visibility',
      detail: 'Head to heels inside frame',
      passed: cameraReady && trackingStatus.fullBodyVisible,
      icon: Maximize2,
    },
    {
      label: 'Side-View Orientation',
      detail: 'Stand ~90° sideways to camera',
      passed:
        cameraReady && trackingStatus.hasPose && trackingStatus.sideViewAligned,
      icon: UserCheck,
    },
    {
      label: 'Lighting & Confidence',
      detail:
        trackingStatus.confidence > 0
          ? `${Math.round(trackingStatus.confidence * 100)}% pose lock`
          : 'Await pose lock',
      passed: cameraReady && trackingStatus.confidence >= 0.55,
      icon: Eye,
    },
  ];

  const tips = [
    {
      icon: UserCheck,
      title: 'Stand sideways to the camera',
      desc: 'A side profile lets MediaPipe measure knee flexion, hip fold, torso lean, and heel lift accurately.',
    },
    {
      icon: Maximize2,
      title: 'Keep your full body visible',
      desc: 'Step 2–3 meters back so shoulders, hips, knees, ankles, and feet never clip out of frame.',
    },
    {
      icon: Sun,
      title: 'Ensure balanced lighting',
      desc: 'Avoid bright windows directly behind you so joint silhouettes remain sharp.',
    },
    {
      icon: Ruler,
      title: 'Position camera at hip height',
      desc: 'Prop your phone or laptop near waist/hip level to minimize vertical perspective distortion.',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Live Automated Framing Readiness */}
      <div className="surface-card rounded-2xl p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <h2 className="text-sm font-semibold text-white">
            Live Positioning Check
          </h2>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
              trackingStatus.isReady
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                trackingStatus.isReady ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
            />
            {trackingStatus.isReady ? 'Positioned' : 'Adjust Framing'}
          </span>
        </div>

        <div className="space-y-2.5">
          {checks.map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5"
            >
              <div className="flex items-center gap-2.5">
                <item.icon className="h-4 w-4 text-zinc-400" />
                <div>
                  <p className="text-xs font-medium text-zinc-100">
                    {item.label}
                  </p>
                  <p className="text-[11px] text-zinc-500">{item.detail}</p>
                </div>
              </div>
              {item.passed ? (
                <CheckCircle2 className="h-4 w-4 text-[#A3FF12] shrink-0" />
              ) : (
                <CircleDashed className="h-4 w-4 text-zinc-600 shrink-0" />
              )}
            </div>
          ))}
        </div>

        <p className="mt-3 text-xs text-zinc-400 leading-relaxed">
          {cameraReady
            ? trackingStatus.guidanceMessage
            : 'Enable camera access to run automated body framing checks.'}
        </p>
      </div>

      {/* Assessment Setup Instructions */}
      <div className="surface-card rounded-2xl p-4 sm:p-5">
        <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-zinc-400 mb-3">
          Capture Guidelines
        </h3>
        <div className="space-y-3">
          {tips.map((tip) => (
            <div key={tip.title} className="flex items-start gap-3">
              <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#A3FF12]/10 border border-[#A3FF12]/20 text-[#A3FF12]">
                <tip.icon className="h-3.5 w-3.5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-zinc-100">
                  {tip.title}
                </p>
                <p className="mt-0.5 text-[11px] text-zinc-400 leading-relaxed">
                  {tip.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
