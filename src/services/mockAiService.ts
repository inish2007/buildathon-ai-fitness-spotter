import {
  CoachingResponse,
  CorrectiveExercise,
  RiskLevel,
  SquatAnalysisRequest,
} from '../types/analysis';

export const EXERCISE_LIBRARY: Record<string, CorrectiveExercise> = {
  wallSquat: {
    id: 'wall-squat',
    name: 'Wall-Facing Squat',
    description: 'Practice descending with an upright torso and controlled knee tracking.',
    duration: '3 sets × 10 reps',
    iconType: 'wall-squat',
    targetArea: 'Thoracic Spine & Upright Mechanics',
    cues: [
      'Stand 15–20 cm facing a wall with feet shoulder-width apart and toes slightly turned out.',
      'Raise arms overhead or cross them at chest height and brace your midsection.',
      'Sit hips down slowly without letting knees or chest touch the wall.',
    ],
  },
  deadBug: {
    id: 'dead-bug',
    name: 'Tempo Dead Bug',
    description: 'Build anterior core bracing to stabilize the spine under squat load.',
    duration: '3 sets × 12 reps',
    iconType: 'dead-bug',
    targetArea: 'Core Bracing & Pelvic Control',
    cues: [
      'Lie supine with knees stacked over hips at 90° and arms reaching toward the ceiling.',
      'Press your lower back gently into the floor throughout the entire movement.',
      'Exhale as you extend opposite arm and leg slowly, pausing before returning.',
    ],
  },
  ankleMobility: {
    id: 'ankle-mobility',
    name: 'Half-Kneeling Ankle Dorsiflexion',
    description: 'Improve ankle range of motion so your heels stay planted at squat depth.',
    duration: '2 sets × 12 reps/side',
    iconType: 'ankle-mobility',
    targetArea: 'Ankle Mobility & Heel Stability',
    cues: [
      'Start in a half-kneeling stance with your front foot flat on the floor.',
      'Drive your front knee smoothly forward over your middle toes while keeping the heel pinned down.',
      'Pause 2 seconds at end range, then return without lifting the heel.',
    ],
  },
  gobletHold: {
    id: 'goblet-hold',
    name: 'Counterbalance Goblet Squat Hold',
    description: 'Use light anterior counterbalance to find a balanced midfoot depth.',
    duration: '3 sets × 20 sec hold',
    iconType: 'goblet-hold',
    targetArea: 'Midfoot Balance & Squat Depth',
    cues: [
      'Hold a light weight or clasped hands slightly in front of your sternum.',
      'Keep equal pressure across heel, big toe, and little toe as you descend.',
      'Hold the bottom position for 2–3 breaths with chest tall before standing.',
    ],
  },
  gluteBridge: {
    id: 'glute-bridge',
    name: 'Paused Glute Bridge',
    description: 'Reinforce hip extension strength and balanced posterior-chain engagement.',
    duration: '3 sets × 12 reps',
    iconType: 'glute-bridge',
    targetArea: 'Hip Extension & Glute Activation',
    cues: [
      'Lie on your back with knees bent and heels placed firmly under knees.',
      'Drive through your heels to lift hips until torso and thighs form a straight line.',
      'Hold for 2 seconds at the top without arching your lower back.',
    ],
  },
  thoracicOpener: {
    id: 'thoracic-opener',
    name: 'Quadruped Thoracic Rotation',
    description: 'Unlock upper-back extension to reduce excessive forward torso lean.',
    duration: '2 sets × 8 reps/side',
    iconType: 'thoracic-opener',
    targetArea: 'Upper Back Mobility',
    cues: [
      'Begin on hands and knees with one hand lightly behind your head.',
      'Rotate your elbow upward toward the ceiling while keeping hips level.',
      'Follow your elbow with your eyes and breathe slowly at the top.',
    ],
  },
};

/**
 * Deterministic MOCK AI MODE coaching service.
 * Simulates structured coaching feedback based on biomechanical measurements until the
 * trained Adaption API endpoint is connected.
 */
export function generateMockCoachingResponse(
  input: SquatAnalysisRequest
): CoachingResponse {
  const { kneeAngle, torsoLean, hipAngle, heelLifted } = input;

  let riskLevel: RiskLevel = 'LOW';
  let explanation = '';
  let exercises: [CorrectiveExercise, CorrectiveExercise] = [
    EXERCISE_LIBRARY.wallSquat,
    EXERCISE_LIBRARY.deadBug,
  ];
  let issueCategory = 'Balanced Mechanics';

  const excessiveLean = torsoLean > 48;
  const moderateLean = torsoLean > 36 && torsoLean <= 48;
  const sharpHipFold = hipAngle < 62;
  const deepKneeFlexion = kneeAngle < 65;

  if (heelLifted && excessiveLean) {
    riskLevel = 'HIGH';
    issueCategory = 'Heel Lift & Forward Lean';
    explanation = `Heel elevation paired with a ${torsoLean.toFixed(1)}° torso lean shifts balance onto your toes and increases anterior knee and lower-back demand.`;
    exercises = [EXERCISE_LIBRARY.ankleMobility, EXERCISE_LIBRARY.gobletHold];
  } else if (heelLifted) {
    riskLevel = 'HIGH';
    issueCategory = 'Heel Lift Detected';
    explanation = `Your heel lifted during descent at a ${kneeAngle.toFixed(1)}° knee angle, suggesting ankle dorsiflexion restriction or forward weight shift.`;
    exercises = [EXERCISE_LIBRARY.ankleMobility, EXERCISE_LIBRARY.gobletHold];
  } else if (excessiveLean || (moderateLean && sharpHipFold)) {
    riskLevel = 'HIGH';
    issueCategory = 'Excessive Forward Torso Lean';
    explanation = `Your torso lean of ${torsoLean.toFixed(1)}° and hip angle of ${hipAngle.toFixed(1)}° suggest pronounced forward folding, which can increase lower-back loading.`;
    exercises = [EXERCISE_LIBRARY.wallSquat, EXERCISE_LIBRARY.thoracicOpener];
  } else if (moderateLean) {
    riskLevel = 'MEDIUM';
    issueCategory = 'Moderate Forward Lean';
    explanation = `A torso lean of ${torsoLean.toFixed(1)}° is slightly forward of an upright path; bracing your core and keeping weight midfoot can improve alignment.`;
    exercises = [EXERCISE_LIBRARY.gobletHold, EXERCISE_LIBRARY.deadBug];
  } else if (deepKneeFlexion && hipAngle < 70) {
    riskLevel = 'MEDIUM';
    issueCategory = 'Deep Bottom Compression';
    explanation = `At a ${kneeAngle.toFixed(1)}° knee angle and ${hipAngle.toFixed(1)}° hip angle, maintaining controlled tempo at bottom depth helps preserve lumbar stability.`;
    exercises = [EXERCISE_LIBRARY.deadBug, EXERCISE_LIBRARY.gluteBridge];
  } else if (kneeAngle > 145) {
    riskLevel = 'LOW';
    issueCategory = 'Standing / Setup Alignment';
    explanation = `Standing posture looks aligned with a ${torsoLean.toFixed(1)}° torso angle and ${hipAngle.toFixed(1)}° hip angle — initiate descent by sitting hips back smoothly.`;
    exercises = [EXERCISE_LIBRARY.wallSquat, EXERCISE_LIBRARY.deadBug];
  } else {
    riskLevel = 'LOW';
    issueCategory = 'Stable Squat Mechanics';
    explanation = `Your squat mechanics look well balanced at ${kneeAngle.toFixed(1)}° knee flexion and ${torsoLean.toFixed(1)}° torso lean with grounded heels.`;
    exercises = [EXERCISE_LIBRARY.gluteBridge, EXERCISE_LIBRARY.deadBug];
  }

  return {
    riskLevel,
    explanation,
    exercises,
    source: 'mock',
    timestamp: Date.now(),
    issueCategory,
  };
}
