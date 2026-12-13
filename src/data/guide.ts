import { getGuide, GuideExerciseId } from '../i18n/guide';
import { Locale } from '../i18n/translations';
import {
  getPunchVariants,
  PunchDefinition,
  PunchSide,
  PunchType,
  Stance,
} from './punchNotation';

export const GUIDE_PUNCH_TYPES: PunchType[] = ['J', 'C', 'H', 'U'];

/** The side the user's lead hand is on: left for orthodox, right for southpaw. */
export function leadSide(stance: Stance): PunchSide {
  return stance === 'orthodox' ? 'L' : 'R';
}

/** Whether this punch (as thrown in the user's own stance) comes from the lead hand. */
export function isLeadHand(punch: PunchDefinition, stance: Stance): boolean {
  return punch.side === leadSide(stance);
}

/**
 * The four variants of a punch type in guide order: lead hand to the head, lead to the
 * body, rear to the head, rear to the body. Codes are in the user's own stance.
 */
export function guidePunchesOfType(type: PunchType, stance: Stance): PunchDefinition[] {
  const lead = leadSide(stance);
  const rear: PunchSide = lead === 'L' ? 'R' : 'L';
  const leadVariants = getPunchVariants(lead, type);
  const rearVariants = getPunchVariants(rear, type);
  return [leadVariants.head, leadVariants.body, rearVariants.head, rearVariants.body];
}

/** The same punch aimed at the other target (head ↔ body). */
export function otherTargetVariant(punch: PunchDefinition): PunchDefinition {
  const variants = getPunchVariants(punch.side, punch.type);
  return punch.target === 'head' ? variants.body : variants.head;
}

/** Step-by-step instructions for an exercise, or none if the guide doesn't cover it. */
export function getExerciseSteps(locale: Locale, exerciseId: string): string[] {
  const exercises = getGuide(locale).exercises as Record<string, string[] | undefined>;
  return exercises[exerciseId as GuideExerciseId] ?? [];
}
