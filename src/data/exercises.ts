import { TFunction } from '../i18n/LanguageContext';
import { TranslationKey } from '../i18n/translations';

/**
 * Non-punching exercises: warm-ups, strength / conditioning, core and cool-down
 * stretches. Collected from boxing gym warm-ups and S&C circuits (rope + dynamic
 * mobility before training, bodyweight circuits and tabata-style "red zone" work for
 * conditioning, core finishers, and static stretches afterwards).
 *
 * Names, descriptions and form cues are localized, keyed by id:
 * `exercise.<id>.name` / `.description` / `.cue`.
 */
export type ExerciseCategory = 'warmup' | 'strength' | 'conditioning' | 'core' | 'cooldown';

export interface Exercise {
  id: string;
  category: ExerciseCategory;
}

function group(category: ExerciseCategory, ids: string[]): Exercise[] {
  return ids.map(id => ({ id, category }));
}

export const EXERCISES: Exercise[] = [
  ...group('warmup', [
    'jumpRope',
    'jumpingJacks',
    'armCircles',
    'neckRolls',
    'hipCircles',
    'torsoTwists',
    'highKnees',
    'shadowBoxing',
  ]),
  ...group('strength', [
    'pushUps',
    'squats',
    'reverseLunges',
    'jumpSquats',
    'powerPushUps',
  ]),
  ...group('conditioning', [
    'burpees',
    'mountainClimbers',
    'squatThrusts',
    'runInPlace',
  ]),
  ...group('core', [
    'plank',
    'russianTwists',
    'legRaises',
    'sitUps',
    'hollowHold',
    'vUps',
    'plankRotations',
    'boxerSitUps',
  ]),
  ...group('cooldown', [
    'shoulderStretch',
    'tricepStretch',
    'chestStretch',
    'quadStretch',
    'figureFour',
    'hamstringReach',
    'butterfly',
    'childsPose',
  ]),
];

const EXERCISE_BY_ID = new Map(EXERCISES.map(exercise => [exercise.id, exercise]));

export function getExerciseById(id: string): Exercise | undefined {
  return EXERCISE_BY_ID.get(id);
}

export function getExerciseName(t: TFunction, exercise: Exercise): string {
  return t(`exercise.${exercise.id}.name` as TranslationKey);
}

/** What the exercise is and how to do it, in a sentence or two. */
export function getExerciseDescription(t: TFunction, exercise: Exercise): string {
  return t(`exercise.${exercise.id}.description` as TranslationKey);
}

/** A short form tip, shown alongside the description while the exercise runs. */
export function getExerciseCue(t: TFunction, exercise: Exercise): string {
  return t(`exercise.${exercise.id}.cue` as TranslationKey);
}

export function getExerciseCategoryLabel(t: TFunction, category: ExerciseCategory): string {
  return t(`exerciseCategory.${category}` as TranslationKey);
}
