import { COMBOS, getComboById } from '../src/data/combos';
import { EXERCISES, getExerciseById } from '../src/data/exercises';
import { SEGMENT_LIMITS, WORKOUTS } from '../src/data/workouts';
import { LOCALES, translations, TranslationKey } from '../src/i18n/translations';

const hasKey = (key: string) =>
  LOCALES.every(({ code }) => (translations[code] as Record<string, string>)[key]?.length > 0);

describe('built-in workouts', () => {
  test('ids are unique', () => {
    const ids = WORKOUTS.map(w => w.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test.each(WORKOUTS.map(w => [w.id, w] as const))('%s references known combos and exercises', (_id, workout) => {
    for (const segment of workout.segments) {
      if (segment.type === 'combo' && 'comboId' in segment) {
        expect(getComboById(segment.comboId)).toBeDefined();
      }
      if (segment.type === 'exercise') {
        expect(getExerciseById(segment.exerciseId)).toBeDefined();
      }
    }
  });

  test.each(WORKOUTS.map(w => [w.id, w] as const))('%s segment lengths are within limits', (_id, workout) => {
    for (const segment of workout.segments) {
      const { min, max } = SEGMENT_LIMITS[segment.type];
      expect(segment.seconds).toBeGreaterThanOrEqual(min);
      expect(segment.seconds).toBeLessThanOrEqual(max);
    }
  });

  test.each(WORKOUTS.map(w => [w.id, w] as const))('%s starts and ends with work, not rest', (_id, workout) => {
    expect(workout.segments[0].type).not.toBe('rest');
    expect(workout.segments[workout.segments.length - 1].type).not.toBe('rest');
  });
});

describe('translations', () => {
  test('every workout, combo and exercise is named (and every exercise described) in every locale', () => {
    const keys = [
      ...WORKOUTS.map(w => `${w.id}.name`),
      ...COMBOS.map(c => `${c.id}.name`),
      ...EXERCISES.flatMap(e => [
        `exercise.${e.id}.name`,
        `exercise.${e.id}.description`,
        `exercise.${e.id}.cue`,
      ]),
      ...EXERCISES.map(e => `exerciseCategory.${e.category}`),
    ];
    expect(keys.filter(key => !hasKey(key as TranslationKey))).toEqual([]);
  });
});
