import {
  BiomechanicalMetrics,
  RepRecord,
  RiskLevel,
  SquatPhase,
} from '../types/analysis';

export interface SquatMachineOutput {
  phase: SquatPhase;
  repCount: number;
  smoothedKneeAngle: number | null;
  smoothedTorsoLean: number | null;
  smoothedHipAngle: number | null;
  completedRep: RepRecord | null;
}

const THRESHOLDS = {
  standingMinKnee: 156,
  descendingTriggerKnee: 146,
  bottomMaxKnee: 112,
  ascendingTriggerKnee: 118,
  minRepDurationMs: 650,
  maxCompletedBannerMs: 1400,
  requiredPhaseHoldFrames: 3,
} as const;

/**
 * Smooths joint angles with an exponential moving average and tracks squat cycles
 * with hysteresis and frame-hold debouncing so phases never flicker.
 */
export class SquatStateMachine {
  private phase: SquatPhase = 'STANDING';
  private repCount = 0;

  private smoothedKnee: number | null = null;
  private smoothedTorso: number | null = null;
  private smoothedHip: number | null = null;

  private candidatePhase: SquatPhase | null = null;
  private candidateFrames = 0;

  private repStartTime: number | null = null;
  private repMinKnee = 180;
  private repMaxTorso = 0;
  private repMinHip = 180;
  private repHeelLifted = false;
  private completedAtMs: number | null = null;

  private latestRiskLevel: RiskLevel = 'LOW';

  setLatestRiskLevel(risk: RiskLevel): void {
    this.latestRiskLevel = risk;
  }

  reset(): void {
    this.phase = 'STANDING';
    this.repCount = 0;
    this.smoothedKnee = null;
    this.smoothedTorso = null;
    this.smoothedHip = null;
    this.candidatePhase = null;
    this.candidateFrames = 0;
    this.repStartTime = null;
    this.repMinKnee = 180;
    this.repMaxTorso = 0;
    this.repMinHip = 180;
    this.repHeelLifted = false;
    this.completedAtMs = null;
    this.latestRiskLevel = 'LOW';
  }

  private smooth(prev: number | null, next: number | null, alpha = 0.35): number | null {
    if (next === null) return prev;
    if (prev === null) return next;
    return Math.round((prev * (1 - alpha) + next * alpha) * 10) / 10;
  }

  private transitionWithDebounce(target: SquatPhase): boolean {
    if (this.phase === target) {
      this.candidatePhase = null;
      this.candidateFrames = 0;
      return false;
    }

    if (this.candidatePhase === target) {
      this.candidateFrames += 1;
    } else {
      this.candidatePhase = target;
      this.candidateFrames = 1;
    }

    if (this.candidateFrames >= THRESHOLDS.requiredPhaseHoldFrames) {
      this.phase = target;
      this.candidatePhase = null;
      this.candidateFrames = 0;
      return true;
    }

    return false;
  }

  update(metrics: BiomechanicalMetrics): SquatMachineOutput {
    const now = metrics.timestamp || Date.now();

    if (metrics.kneeAngle === null) {
      return {
        phase: this.phase,
        repCount: this.repCount,
        smoothedKneeAngle: this.smoothedKnee,
        smoothedTorsoLean: this.smoothedTorso,
        smoothedHipAngle: this.smoothedHip,
        completedRep: null,
      };
    }

    this.smoothedKnee = this.smooth(this.smoothedKnee, metrics.kneeAngle);
    this.smoothedTorso = this.smooth(this.smoothedTorso, metrics.torsoLean);
    this.smoothedHip = this.smooth(this.smoothedHip, metrics.hipAngle);

    const knee = this.smoothedKnee ?? metrics.kneeAngle;
    const torso = this.smoothedTorso ?? metrics.torsoLean ?? 0;
    const hip = this.smoothedHip ?? metrics.hipAngle ?? 180;

    let completedRep: RepRecord | null = null;

    // Clear temporary COMPLETED_REP badge back to STANDING after brief hold
    if (
      this.phase === 'COMPLETED_REP' &&
      this.completedAtMs !== null &&
      now - this.completedAtMs >= THRESHOLDS.maxCompletedBannerMs
    ) {
      this.phase = 'STANDING';
      this.completedAtMs = null;
    }

    // Track in-progress rep extrema
    if (
      this.phase === 'DESCENDING' ||
      this.phase === 'BOTTOM' ||
      this.phase === 'ASCENDING'
    ) {
      this.repMinKnee = Math.min(this.repMinKnee, knee);
      this.repMaxTorso = Math.max(this.repMaxTorso, torso);
      this.repMinHip = Math.min(this.repMinHip, hip);
      if (metrics.heelLift === 'YES') {
        this.repHeelLifted = true;
      }
    }

    switch (this.phase) {
      case 'STANDING':
      case 'COMPLETED_REP': {
        if (knee <= THRESHOLDS.descendingTriggerKnee) {
          if (this.transitionWithDebounce('DESCENDING')) {
            this.repStartTime = now;
            this.repMinKnee = knee;
            this.repMaxTorso = torso;
            this.repMinHip = hip;
            this.repHeelLifted = metrics.heelLift === 'YES';
          }
        }
        break;
      }

      case 'DESCENDING': {
        if (knee <= THRESHOLDS.bottomMaxKnee) {
          this.transitionWithDebounce('BOTTOM');
        } else if (knee >= THRESHOLDS.standingMinKnee) {
          // Aborted shallow bend — reset without counting a rep
          if (this.transitionWithDebounce('STANDING')) {
            this.repStartTime = null;
          }
        }
        break;
      }

      case 'BOTTOM': {
        if (knee >= THRESHOLDS.ascendingTriggerKnee) {
          this.transitionWithDebounce('ASCENDING');
        }
        break;
      }

      case 'ASCENDING': {
        if (knee >= THRESHOLDS.standingMinKnee) {
          if (this.transitionWithDebounce('COMPLETED_REP')) {
            const durationMs = this.repStartTime ? now - this.repStartTime : 0;
            if (durationMs >= THRESHOLDS.minRepDurationMs) {
              this.repCount += 1;
              this.completedAtMs = now;
              completedRep = {
                repNumber: this.repCount,
                minKneeAngle: Math.round(this.repMinKnee * 10) / 10,
                maxTorsoLean: Math.round(this.repMaxTorso * 10) / 10,
                minHipAngle: Math.round(this.repMinHip * 10) / 10,
                heelLifted: this.repHeelLifted,
                riskLevel: this.latestRiskLevel,
                durationMs,
                timestamp: now,
              };
            } else {
              this.phase = 'STANDING';
            }
            this.repStartTime = null;
          }
        } else if (knee <= THRESHOLDS.bottomMaxKnee - 4) {
          // Bounced back down into bottom
          this.transitionWithDebounce('BOTTOM');
        }
        break;
      }
    }

    return {
      phase: this.phase,
      repCount: this.repCount,
      smoothedKneeAngle: this.smoothedKnee,
      smoothedTorsoLean: this.smoothedTorso,
      smoothedHipAngle: this.smoothedHip,
      completedRep,
    };
  }
}

export function formatSquatPhaseLabel(phase: SquatPhase): string {
  switch (phase) {
    case 'STANDING':
      return 'Standing';
    case 'DESCENDING':
      return 'Descending';
    case 'BOTTOM':
      return 'Bottom Position';
    case 'ASCENDING':
      return 'Ascending';
    case 'COMPLETED_REP':
      return 'Completed Rep';
  }
}
