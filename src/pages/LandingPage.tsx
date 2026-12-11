import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  Brain,
  Camera,
  CheckCircle2,
  Dumbbell,
  Play,
  ScanLine,
  ShieldCheck,
  X,
} from 'lucide-react';

interface LandingPageProps {
  onStartAnalysis: () => void;
}

const FEATURES = [
  {
    icon: ScanLine,
    title: 'Real-Time Pose Tracking',
    description:
      'Browser-native MediaPipe landmark detection maps lower-body and torso kinematics at live camera frame rates.',
  },
  {
    icon: Brain,
    title: 'Intelligent Form Analysis',
    description:
      'Vector geometry computes knee flexion, torso lean, hip angle, and heel elevation across every squat phase.',
  },
  {
    icon: Dumbbell,
    title: 'Personalized Exercise Coaching',
    description:
      'Instant risk classification paired with targeted corrective drills and execution cues tailored to your movement.',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Position Your Camera Sideways',
    detail:
      'Place your phone or laptop at hip height and stand in a ~90° side profile with your full body visible.',
  },
  {
    step: '02',
    title: 'On-Device Computer Vision',
    detail:
      'MediaPipe Pose Landmarker tracks 12 key torso and lower-body joints directly in your browser — no video leaves your device.',
  },
  {
    step: '03',
    title: 'Live Biomechanical Telemetry',
    detail:
      'Continuous vector calculations measure knee angle, torso lean from vertical, hip angle, and temporal heel lift.',
  },
  {
    step: '04',
    title: 'Actionable Risk & Corrective Drills',
    detail:
      'Receive real-time form feedback, rep-by-rep phase detection, and two tailored corrective exercises after your set.',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  onStartAnalysis,
}) => {
  const [showHowItWorks, setShowHowItWorks] = useState(false);

  return (
    <div className="relative flex-1 overflow-hidden">
      {/* Subtle ambient grid + top radial highlight */}
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            'radial-gradient(circle at 72% 28%, rgba(163, 255, 18, 0.08), transparent 46%)',
        }}
      />

      <div className="relative mx-auto max-w-[1280px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Hero Copy */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#A3FF12]/25 bg-[#A3FF12]/[0.08] px-3.5 py-1.5 text-xs font-medium text-[#B8FF3B]">
              <Activity className="h-3.5 w-3.5" />
              <span>FORM AI · Real-Time Squat Biomechanics</span>
            </div>

            <div className="space-y-4">
              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-semibold tracking-tight text-white leading-[1.08]">
                Move Better.{' '}
                <span className="text-[#A3FF12]">Train Smarter.</span>
              </h1>
              <p className="max-w-xl text-base sm:text-lg text-zinc-400 leading-relaxed">
                Turn your phone or laptop camera into an intelligent squat
                assessment lab. Track joint angles in real time, detect risky
                movement patterns early, and get personalized corrective drills.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onStartAnalysis}
                className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#A3FF12] px-6 py-3.5 text-sm font-semibold text-black shadow-glow hover:bg-[#B8FF3B] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A3FF12] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08090B]"
              >
                <Camera className="h-4 w-4" />
                <span>Start Analysis</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setShowHowItWorks(true)}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.03] px-6 py-3.5 text-sm font-semibold text-zinc-200 hover:bg-white/[0.07] hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A3FF12]"
              >
                <Play className="h-3.5 w-3.5 text-[#A3FF12]" />
                <span>How It Works</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs text-zinc-500">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                Runs locally in browser
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#A3FF12]" />
                No account or hardware sensors needed
              </span>
            </div>
          </motion.div>

          {/* Right Hero: Anatomical Skeleton-Inspired Biomechanical Graphic */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.08, ease: 'easeOut' }}
            className="lg:col-span-5"
          >
            <div className="surface-card relative overflow-hidden rounded-3xl p-5 sm:p-6">
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-3.5">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#A3FF12]" />
                  <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-zinc-300">
                    Kinematic Side Profile
                  </span>
                </div>
                <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                  LOW RISK
                </span>
              </div>

              {/* Vector Anatomical Skeleton Diagram */}
              <div className="relative my-4 flex items-center justify-center">
                <svg
                  viewBox="0 0 360 320"
                  className="w-full max-w-[340px] h-auto"
                  role="img"
                  aria-label="Anatomical squat skeleton vector diagram showing shoulder, hip, knee, ankle, and heel landmarks"
                >
                  {/* Subtle calibrated background grid */}
                  <defs>
                    <pattern
                      id="grid"
                      width="24"
                      height="24"
                      patternUnits="userSpaceOnUse"
                    >
                      <path
                        d="M 24 0 L 0 0 0 24"
                        fill="none"
                        stroke="rgba(255,255,255,0.035)"
                        strokeWidth="1"
                      />
                    </pattern>
                  </defs>
                  <rect width="360" height="320" fill="url(#grid)" rx="16" />

                  {/* Floor plane */}
                  <line
                    x1="40"
                    y1="278"
                    x2="320"
                    y2="278"
                    stroke="rgba(255,255,255,0.14)"
                    strokeWidth="1.5"
                  />

                  {/* Vertical reference plumb line from hip */}
                  <line
                    x1="138"
                    y1="194"
                    x2="138"
                    y2="62"
                    stroke="rgba(255,255,255,0.28)"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                  />

                  {/* Torso lean angle arc */}
                  <path
                    d="M 138 148 A 46 46 0 0 1 162 154"
                    fill="none"
                    stroke="#A3FF12"
                    strokeWidth="2"
                    strokeOpacity="0.75"
                  />

                  {/* Knee angle arc */}
                  <path
                    d="M 212 182 A 30 30 0 0 1 215 215"
                    fill="none"
                    stroke="#A3FF12"
                    strokeWidth="2"
                    strokeOpacity="0.75"
                  />

                  {/* Subtle anatomical silhouette underlay */}
                  <circle
                    cx="196"
                    cy="58"
                    r="16"
                    fill="none"
                    stroke="rgba(255,255,255,0.22)"
                    strokeWidth="2"
                  />
                  {/* Neck */}
                  <line
                    x1="190"
                    y1="74"
                    x2="180"
                    y2="92"
                    stroke="rgba(255,255,255,0.22)"
                    strokeWidth="2"
                  />
                  {/* Arm reach forward counterbalance */}
                  <line
                    x1="180"
                    y1="92"
                    x2="244"
                    y2="112"
                    stroke="rgba(255,255,255,0.25)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <circle cx="244" cy="112" r="3.5" fill="rgba(255,255,255,0.4)" />

                  {/* Primary biomechanical segments */}
                  {/* Torso: Shoulder (180,92) -> Hip (138,194) */}
                  <line
                    x1="180"
                    y1="92"
                    x2="138"
                    y2="194"
                    stroke="#A3FF12"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  {/* Femur: Hip (138,194) -> Knee (232,196) */}
                  <line
                    x1="138"
                    y1="194"
                    x2="232"
                    y2="196"
                    stroke="#A3FF12"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  {/* Tibia: Knee (232,196) -> Ankle (194,264) */}
                  <line
                    x1="232"
                    y1="196"
                    x2="194"
                    y2="264"
                    stroke="#A3FF12"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  {/* Foot: Heel (182,276) -> Ankle (194,264) -> Toe (228,276) */}
                  <path
                    d="M 182 276 L 194 264 L 228 276 Z"
                    fill="rgba(163,255,18,0.16)"
                    stroke="#A3FF12"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />

                  {/* Joint Landmark Nodes */}
                  {[
                    { cx: 180, cy: 92, label: 'SHOULDER' },
                    { cx: 138, cy: 194, label: 'HIP' },
                    { cx: 232, cy: 196, label: 'KNEE' },
                    { cx: 194, cy: 264, label: 'ANKLE' },
                    { cx: 182, cy: 276, label: 'HEEL' },
                    { cx: 228, cy: 276, label: 'FOOT' },
                  ].map((node) => (
                    <g key={node.label}>
                      <circle cx={node.cx} cy={node.cy} r="7.5" fill="#08090B" />
                      <circle cx={node.cx} cy={node.cy} r="5.5" fill="#A3FF12" />
                      <circle cx={node.cx} cy={node.cy} r="2.2" fill="#FFFFFF" />
                    </g>
                  ))}

                  {/* Telemetry Callout Chips inside SVG */}
                  <g transform="translate(52, 108)">
                    <rect
                      width="76"
                      height="32"
                      rx="8"
                      fill="#12151B"
                      stroke="rgba(255,255,255,0.12)"
                    />
                    <text
                      x="10"
                      y="13"
                      fill="#8B92A0"
                      fontSize="8"
                      fontFamily="Inter, sans-serif"
                      fontWeight="600"
                    >
                      TORSO LEAN
                    </text>
                    <text
                      x="10"
                      y="25"
                      fill="#FFFFFF"
                      fontSize="11"
                      fontFamily="JetBrains Mono, monospace"
                      fontWeight="700"
                    >
                      23.8°
                    </text>
                  </g>

                  <g transform="translate(248, 178)">
                    <rect
                      width="76"
                      height="32"
                      rx="8"
                      fill="#12151B"
                      stroke="rgba(163,255,18,0.35)"
                    />
                    <text
                      x="10"
                      y="13"
                      fill="#8B92A0"
                      fontSize="8"
                      fontFamily="Inter, sans-serif"
                      fontWeight="600"
                    >
                      KNEE ANGLE
                    </text>
                    <text
                      x="10"
                      y="25"
                      fill="#B8FF3B"
                      fontSize="11"
                      fontFamily="JetBrains Mono, monospace"
                      fontWeight="700"
                    >
                      91.4°
                    </text>
                  </g>
                </svg>
              </div>

              <div className="grid grid-cols-3 gap-2 border-t border-white/[0.06] pt-3.5 text-center">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-zinc-500">
                    Hip Angle
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-semibold text-white">
                    78.2°
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-zinc-500">
                    Heel Lift
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-semibold text-emerald-300">
                    NO
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-zinc-500">
                    Landmarks
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-semibold text-[#B8FF3B]">
                    12 / 12
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Three Compact Feature Highlights */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.16, ease: 'easeOut' }}
          className="mt-12 lg:mt-16 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5"
        >
          {FEATURES.map((feat) => (
            <div
              key={feat.title}
              className="surface-card rounded-2xl p-5 transition-colors hover:border-white/[0.14]"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#A3FF12]/10 border border-[#A3FF12]/25 text-[#A3FF12]">
                <feat.icon className="h-4 w-4" />
              </div>
              <h2 className="mt-4 text-sm font-semibold text-white">
                {feat.title}
              </h2>
              <p className="mt-1.5 text-xs text-zinc-400 leading-relaxed">
                {feat.description}
              </p>
            </div>
          ))}
        </motion.div>
      </div>

      {/* How It Works Modal */}
      {showHowItWorks && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="how-it-works-title"
          onClick={() => setShowHowItWorks(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#12151B] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#B8FF3B]">
                  Assessment Pipeline
                </span>
                <h2
                  id="how-it-works-title"
                  className="mt-1 text-lg font-semibold text-white"
                >
                  How FORM AI Analyzes Your Squat
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowHowItWorks(false)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-3.5">
              {WORKFLOW_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="flex items-start gap-3.5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5"
                >
                  <span className="font-mono text-xs font-bold text-[#A3FF12] mt-0.5">
                    {item.step}
                  </span>
                  <div>
                    <h3 className="text-xs font-semibold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs text-zinc-400 leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowHowItWorks(false)}
                className="rounded-xl border border-white/10 px-4 py-2 text-xs font-semibold text-zinc-300 hover:bg-white/[0.06]"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowHowItWorks(false);
                  onStartAnalysis();
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-[#A3FF12] px-4 py-2 text-xs font-semibold text-black hover:bg-[#B8FF3B]"
              >
                <span>Open Camera Setup</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
