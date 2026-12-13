import { PunchTarget, PunchType } from '../../data/punchNotation';

/**
 * Long-form content for the technique guide (Menu → Technique guide), one file per locale.
 *
 * Punches are written by the hand's role (lead / rear), never left / right, so the same
 * text is right for both stances: the guide screen works out the role from the punch code
 * and the user's stance. Each punch page is assembled from its type's text: the summary for
 * its target, the steps for that hand, then either the head target line or the body changes,
 * then the mistakes. Steps shared by both targets must not name a target.
 */
export interface PunchGuide {
  /**
   * What the punch is and what it's for, in a sentence or two, per target. Kept separate
   * because the head and body versions do different jobs (a head page mustn't talk about the
   * body, and vice versa).
   */
  summary: Record<PunchTarget, string>;
  /** How to throw it with the lead hand, step by step. */
  lead: string[];
  /** How to throw it with the rear hand, step by step. */
  rear: string[];
  /** Where to aim it at the head. */
  head: string;
  /** What changes when it goes to the body. */
  body: string[];
  mistakes: string[];
}

/** Every exercise in src/data/exercises.ts. A test checks the two lists stay in sync. */
export type GuideExerciseId =
  | 'jumpRope' | 'jumpingJacks' | 'armCircles' | 'neckRolls' | 'hipCircles' | 'torsoTwists'
  | 'highKnees' | 'shadowBoxing' | 'pushUps' | 'squats' | 'reverseLunges' | 'jumpSquats'
  | 'powerPushUps' | 'burpees' | 'mountainClimbers' | 'squatThrusts' | 'runInPlace' | 'plank'
  | 'russianTwists' | 'legRaises' | 'sitUps' | 'hollowHold' | 'vUps' | 'plankRotations'
  | 'boxerSitUps' | 'shoulderStretch' | 'tricepStretch' | 'chestStretch' | 'quadStretch'
  | 'figureFour' | 'hamstringReach' | 'butterfly' | 'childsPose';

export interface GuideContent {
  punches: Record<PunchType, PunchGuide>;
  /** Step-by-step instructions per exercise. */
  exercises: Record<GuideExerciseId, string[]>;
}
