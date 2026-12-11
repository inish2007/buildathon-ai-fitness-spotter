# FORM AI — Real-Time Squat Form & Injury Risk Coach

**Move Better. Train Smarter.**

FORM AI is a responsive React + TypeScript frontend for real-time squat biomechanics analysis powered by browser-based MediaPipe Pose Landmarker (`@mediapipe/tasks-vision`) and HTML5 camera streaming.

> **Frontend-Only Stage:** This repository contains the complete frontend experience with a clearly labeled **Mock AI Mode** and a decoupled integration layer (`src/services/adaptionApi.ts`) ready for connecting the trained Adaption AI backend when an API URL and key are provisioned.

---

## Tech Stack

- **Framework:** React 19 + TypeScript + Vite
- **Styling:** Tailwind CSS + Framer Motion
- **Computer Vision:** MediaPipe Tasks Vision (`PoseLandmarker`)
- **Camera & Rendering:** HTML5 `navigator.mediaDevices.getUserMedia` + synchronized HTML5 `<canvas>`
- **Charts & Icons:** Recharts + Lucide React

---

## Getting Started

### Prerequisites

- Node.js 18+ (tested with Node v24.1.0)
- npm 9+
- A device with a webcam or mobile camera (HTTPS or `localhost` is required by browsers for `getUserMedia`)

### Installation & Local Development

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

### Production Build Check

```bash
npm run build
npm run preview
```

---

## Environment Configuration

Copy `.env.example` to `.env.local` if you want to customize AI mode or MediaPipe asset paths:

```env
VITE_AI_MODE=mock
VITE_ADAPTION_API_URL=https://api.example.com/v1/squat/analyze
VITE_ADAPTION_API_KEY=your_api_key_placeholder
VITE_ADAPTION_API_TIMEOUT_MS=5000
```

> **Security Note for Production:** Never ship real API keys in client-side production builds. When connecting the live Adaption API in production, route requests from the frontend to a secure backend proxy that attaches the API key server-side.

---

## Biomechanical Metrics & Conventions

All kinematic calculations live in `src/utils/biomechanics.ts` using aspect-ratio-corrected 2D vector geometry on the most visible body side:

1. **Knee Angle (`°`)** — Interior angle formed by `Hip → Knee → Ankle`.
2. **Torso Lean (`°`)** — Angle between the `Hip → Shoulder` torso vector and the upward vertical axis `(0, -1)`. **`0°` = completely upright vertical torso**; larger angles indicate forward lean.
3. **Hip Angle (`°`)** — Interior angle formed by `Shoulder → Hip → Knee`.
4. **Heel Lift (`YES` / `NO` / `UNKNOWN`)** — Normalized vertical displacement between heel and forefoot (`footIndex`) relative to shin length (`knee → ankle`), calibrated against a rolling standing baseline and gated by consecutive-frame persistence to stay invariant to camera distance and resolution.

> **Disclaimer:** Heuristic status indicators (`Nominal`, `Watch`, `Elevated`) are configurable coaching heuristics, not medically validated injury boundaries or diagnoses.

---

## Project Structure

```text
src/
  components/
    layout/       # Navbar, AppShell
    camera/       # CameraPreview, SkeletonOverlay, CameraControls, PositioningGuide
    analysis/     # MetricCard, RiskBadge, CoachingPanel, ExerciseCard, ExerciseModal, SquatPhaseIndicator, RepCounter
    summary/      # SessionSummary (Recharts distribution + session averages)
  hooks/          # useCamera, usePoseDetection, useSquatAnalysis
  services/       # adaptionApi.ts, mockAiService.ts
  utils/          # biomechanics.ts, squatStateMachine.ts, poseHelpers.ts
  types/          # pose.ts, analysis.ts
  pages/          # LandingPage, CameraSetupPage, AnalysisPage, SummaryPage
public/
  mediapipe/wasm/ # Local MediaPipe WASM runtime files
```
