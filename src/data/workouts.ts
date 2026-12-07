import { TFunction } from '../i18n/LanguageContext';
import { TranslationKey } from '../i18n/translations';
import { ComboInfo, ComboLevel, getComboById } from './combos';
import { Exercise, getExerciseById } from './exercises';
import { PUNCH_BY_CODE, PunchCode } from './punchNotation';

/** One timed block of a workout: throwing a combo, doing a non-punching exercise
 * (warm-up, strength, core, stretch), or resting. Segments run in order, so two work
 * segments can follow each other with no rest in between. */
export type WorkoutSegment =
  /** Built-in combo, referenced by id (used by the built-in programs). */
  | { type: 'combo'; comboId: string; seconds: number }
  /** User-built combo, stored inline (used by custom workouts). */
  | { type: 'combo'; custom: CustomCombo; seconds: number }
  /** Exercise from exercises.ts, referenced by id. */
  | { type: 'exercise'; exerciseId: string; seconds: number }
  | { type: 'rest'; seconds: number };

export type ComboSegment = Extract<WorkoutSegment, { type: 'combo' }>;
export type ExerciseSegment = Extract<WorkoutSegment, { type: 'exercise' }>;

/** Segments where the user is working (anything but rest). */
export function isWorkSegment(segment: WorkoutSegment): boolean {
  return segment.type !== 'rest';
}

/** A combo the user assembled move by move in the workout editor. */
export interface CustomCombo {
  id: string;
  name: string;
  sequence: string[];
}

/** Resolves a combo segment to the combo it runs, built-in or custom. */
export function getSegmentCombo(segment: ComboSegment): ComboInfo | undefined {
  return 'custom' in segment ? segment.custom : getComboById(segment.comboId);
}

/** Groups the built-in programs on the Browse screen. */
export type WorkoutCategory = 'boxing' | 'warmup' | 'conditioning' | 'core' | 'recovery';

export const WORKOUT_CATEGORIES: WorkoutCategory[] = [
  'boxing',
  'warmup',
  'conditioning',
  'core',
  'recovery',
];

export interface Workout {
  id: string;
  level: ComboLevel;
  /** Only set on built-in programs. */
  category?: WorkoutCategory;
  segments: WorkoutSegment[];
  /** User-given name. Only set on custom workouts; built-in names come from translations. */
  name?: string;
  /** True for workouts the user built in the workout editor. */
  isCustom?: boolean;
}

export const DEFAULT_COMBO_SECONDS = 120;
export const DEFAULT_REST_SECONDS = 60;
export const DEFAULT_EXERCISE_SECONDS = 40;

/** Allowed segment lengths, shared by the setup steppers and the workout editor. */
export const SEGMENT_LIMITS = {
  combo: { min: 30, max: 300, step: 10 },
  exercise: { min: 10, max: 300, step: 5 },
  rest: { min: 10, max: 180, step: 10 },
} as const;

export function combo(comboId: string, seconds = DEFAULT_COMBO_SECONDS): WorkoutSegment {
  return { type: 'combo', comboId, seconds };
}

export function rest(seconds = DEFAULT_REST_SECONDS): WorkoutSegment {
  return { type: 'rest', seconds };
}

export function exercise(exerciseId: string, seconds: number): WorkoutSegment {
  return { type: 'exercise', exerciseId, seconds };
}

/** Classic layout: `rounds` combo segments cycling through `comboIds`, a rest between each. */
function roundsWithRest(
  rounds: number,
  comboIds: string[],
  comboSeconds = DEFAULT_COMBO_SECONDS,
  restSeconds = DEFAULT_REST_SECONDS,
): WorkoutSegment[] {
  const segments: WorkoutSegment[] = [];
  for (let i = 0; i < rounds; i++) {
    if (i > 0) {
      segments.push(rest(restSeconds));
    }
    segments.push(combo(comboIds[i % comboIds.length], comboSeconds));
  }
  return segments;
}

/** Puts a rest of `restSeconds` between each of the given stations (none after the last). */
function withRests(stations: WorkoutSegment[], restSeconds: number): WorkoutSegment[] {
  return stations.flatMap((station, i) => (i > 0 ? [rest(restSeconds), station] : [station]));
}

/** Repeats a circuit `rounds` times, with a longer rest between full circuits. */
function circuit(rounds: number, block: WorkoutSegment[], restBetweenRounds: number): WorkoutSegment[] {
  return Array.from({ length: rounds }, (_, i) =>
    i > 0 ? [rest(restBetweenRounds), ...block] : block,
  ).flat();
}

/** Rope, dynamic mobility and light shadowboxing: the standard 5-minute gym warm-up. */
const BOXING_WARMUP: WorkoutSegment[] = [
  exercise('jumpRope', 120),
  exercise('armCircles', 30),
  exercise('torsoTwists', 30),
  exercise('hipCircles', 30),
  exercise('shadowBoxing', 90),
];

/** Short static stretch to close out a session. */
const STRETCH_FINISH: WorkoutSegment[] = [
  exercise('shoulderStretch', 40),
  exercise('tricepStretch', 40),
  exercise('hamstringReach', 30),
  exercise('childsPose', 30),
];

export const WORKOUTS: Workout[] = [
  {
    id: 'workout-beginner-basics',
    category: 'boxing',
    level: 'Beginner',
    segments: roundsWithRest(6, ['combo-1-2', 'combo-1-2-3', 'combo-double-jab-cross', 'combo-body-1-2']),
  },
  {
    id: 'workout-body-shot-focus',
    category: 'boxing',
    level: 'Intermediate',
    segments: roundsWithRest(8, ['combo-body-1-2', 'combo-body-head-mix', 'combo-hook-uppercut-cross']),
  },
  {
    id: 'workout-defense-and-counter',
    category: 'boxing',
    level: 'Advanced',
    segments: roundsWithRest(10, ['combo-slip-counter', 'combo-slip-jab', 'combo-step-back-escape']),
  },
  {
    id: 'workout-full-combo-grind',
    category: 'boxing',
    level: 'Advanced',
    segments: roundsWithRest(12, ['combo-five-punch', 'combo-step-back-escape', 'combo-slip-jab']),
  },
  // Quick session: a short warm-up straight into four beginner rounds.
  {
    id: 'workout-quick-session',
    category: 'boxing',
    level: 'Beginner',
    segments: [
      exercise('jumpingJacks', 45),
      exercise('armCircles', 30),
      exercise('shadowBoxing', 60),
      rest(30),
      ...roundsWithRest(
        4,
        ['combo-1-2', 'combo-jab-head-body-cross', 'combo-1-2-3', 'combo-double-jab-cross'],
        120,
        45,
      ),
    ],
  },
  // Full gym session: warm-up, six 3-minute rounds, core finisher, stretch.
  {
    id: 'workout-fight-night',
    category: 'boxing',
    level: 'Intermediate',
    segments: [
      ...BOXING_WARMUP,
      rest(60),
      ...roundsWithRest(
        6,
        [
          'combo-1-2-3-2',
          'combo-2-3-2',
          'combo-four-punch',
          'combo-body-hook-head-hook',
          'combo-double-hook-cross',
          'combo-1-2-3',
        ],
        180,
        60,
      ),
      rest(60),
      exercise('plank', 45),
      exercise('russianTwists', 45),
      exercise('sitUps', 45),
      ...STRETCH_FINISH,
    ],
  },
  {
    id: 'workout-inside-fighter',
    category: 'boxing',
    level: 'Intermediate',
    segments: roundsWithRest(
      6,
      ['combo-2-3-2', 'combo-double-hook-cross', 'combo-four-punch', 'combo-hook-uppercut-cross'],
      150,
      45,
    ),
  },
  {
    id: 'workout-pro-combos',
    category: 'boxing',
    level: 'Advanced',
    segments: roundsWithRest(
      8,
      ['combo-1-6-3-2', 'combo-1-2-5-2-3', 'combo-jab-cross-slip-uppercut', 'combo-five-punch'],
      180,
      60,
    ),
  },
  // Boxing HIIT: punches and bodyweight moves alternate, 40s on / 20s off, three times through.
  {
    id: 'workout-boxing-hiit',
    category: 'boxing',
    level: 'Intermediate',
    segments: circuit(
      3,
      withRests(
        [
          exercise('highKnees', 40),
          combo('combo-four-punch', 40),
          exercise('mountainClimbers', 40),
          combo('combo-double-hook-cross', 40),
          exercise('jumpSquats', 40),
          combo('combo-jab-cross-slip-uppercut', 40),
          exercise('powerPushUps', 40),
          exercise('squatThrusts', 40),
        ],
        20,
      ),
      90,
    ),
  },

  // Warm-ups
  {
    id: 'workout-dynamic-warmup',
    category: 'warmup',
    level: 'Beginner',
    segments: [
      exercise('jumpingJacks', 45),
      exercise('neckRolls', 30),
      exercise('armCircles', 45),
      exercise('hipCircles', 30),
      exercise('torsoTwists', 30),
      exercise('highKnees', 30),
      exercise('jumpRope', 60),
      exercise('shadowBoxing', 90),
    ],
  },
  {
    id: 'workout-rope-and-shadow',
    category: 'warmup',
    level: 'Beginner',
    segments: withRests(
      [
        exercise('jumpRope', 180),
        exercise('shadowBoxing', 180),
        exercise('jumpRope', 180),
        exercise('shadowBoxing', 180),
      ],
      60,
    ),
  },

  // Strength & conditioning
  {
    id: 'workout-fighter-calisthenics',
    category: 'conditioning',
    level: 'Beginner',
    segments: circuit(
      3,
      withRests(
        [
          exercise('pushUps', 40),
          exercise('squats', 40),
          exercise('sitUps', 40),
          exercise('plank', 40),
          exercise('reverseLunges', 40),
        ],
        20,
      ),
      60,
    ),
  },
  // Stations back to back, a minute's rest after each full circuit.
  {
    id: 'workout-endurance-circuit',
    category: 'conditioning',
    level: 'Intermediate',
    segments: circuit(
      4,
      [
        exercise('jumpRope', 120),
        exercise('burpees', 45),
        exercise('mountainClimbers', 30),
        exercise('squats', 45),
      ],
      60,
    ),
  },
  {
    id: 'workout-explosive-power',
    category: 'conditioning',
    level: 'Advanced',
    segments: circuit(
      3,
      withRests(
        [
          exercise('jumpSquats', 30),
          exercise('powerPushUps', 30),
          exercise('burpees', 30),
          exercise('squatThrusts', 30),
          exercise('mountainClimbers', 30),
        ],
        30,
      ),
      90,
    ),
  },
  // Tabata-style "red zone": each move 2 x (20s all-out / 10s off), 3 sets, 2 min between.
  {
    id: 'workout-red-zone',
    category: 'conditioning',
    level: 'Advanced',
    segments: circuit(
      3,
      withRests(
        ['burpees', 'runInPlace', 'mountainClimbers', 'highKnees'].flatMap(id => [
          exercise(id, 20),
          exercise(id, 20),
        ]),
        10,
      ),
      120,
    ),
  },

  // Core
  {
    id: 'workout-boxer-abs',
    category: 'core',
    level: 'Intermediate',
    segments: [
      ...circuit(
        2,
        [
          exercise('vUps', 30),
          exercise('plank', 30),
          exercise('hollowHold', 30),
          exercise('sitUps', 30),
        ],
        15,
      ),
      rest(15),
      exercise('mountainClimbers', 30),
    ],
  },
  {
    id: 'workout-core-circuit',
    category: 'core',
    level: 'Intermediate',
    segments: circuit(
      3,
      [
        exercise('russianTwists', 45),
        exercise('plank', 60),
        exercise('legRaises', 45),
        exercise('boxerSitUps', 45),
        exercise('plankRotations', 45),
      ],
      60,
    ),
  },

  // Cool-down & recovery
  {
    id: 'workout-post-fight-stretch',
    category: 'recovery',
    level: 'Beginner',
    segments: [
      exercise('shoulderStretch', 40),
      exercise('tricepStretch', 40),
      exercise('chestStretch', 40),
      exercise('quadStretch', 40),
      exercise('figureFour', 40),
      exercise('hamstringReach', 30),
      exercise('butterfly', 30),
      exercise('childsPose', 45),
    ],
  },
];

export function getWorkoutById(id: string): Workout | undefined {
  return WORKOUTS.find(workout => workout.id === id);
}

export function getWorkoutName(t: TFunction, workout: Workout): string {
  return workout.name ?? t(`${workout.id}.name` as TranslationKey);
}

/** Number of combo segments, i.e. what the UI calls "rounds". */
export function countRounds(segments: WorkoutSegment[]): number {
  return segments.filter(s => s.type === 'combo').length;
}

export function countExercises(segments: WorkoutSegment[]): number {
  return segments.filter(s => s.type === 'exercise').length;
}

/** "6 rounds", "8 exercises", or "6 rounds · 8 exercises" for mixed workouts. */
export function formatWorkoutVolume(t: TFunction, segments: WorkoutSegment[]): string {
  const rounds = countRounds(segments);
  const exercises = countExercises(segments);
  const parts: string[] = [];
  if (rounds > 0 || exercises === 0) {
    parts.push(t(rounds === 1 ? 'volume.rounds_one' : 'volume.rounds_other', { count: rounds }));
  }
  if (exercises > 0) {
    parts.push(
      t(exercises === 1 ? 'volume.exercises_one' : 'volume.exercises_other', { count: exercises }),
    );
  }
  return parts.join(' · ');
}

/** Distinct exercises used by the workout, in order of first appearance. */
export function getWorkoutExercises(workout: Workout): Exercise[] {
  const byId = new Map<string, Exercise>();
  for (const segment of workout.segments) {
    if (segment.type === 'exercise' && !byId.has(segment.exerciseId)) {
      const resolved = getExerciseById(segment.exerciseId);
      if (resolved) {
        byId.set(resolved.id, resolved);
      }
    }
  }
  return Array.from(byId.values());
}

export function getSegmentsTotalSeconds(segments: WorkoutSegment[]): number {
  return segments.reduce((sum, s) => sum + s.seconds, 0);
}

/** Distinct combos used by the workout, in order of first appearance. */
export function getWorkoutCombos(workout: Workout): ComboInfo[] {
  const byId = new Map<string, ComboInfo>();
  for (const segment of workout.segments) {
    if (segment.type === 'combo') {
      const resolved = getSegmentCombo(segment);
      if (resolved && !byId.has(resolved.id)) {
        byId.set(resolved.id, resolved);
      }
    }
  }
  return Array.from(byId.values());
}

export function getWorkoutDurationMinutes(workout: Workout): number {
  return Math.round(getSegmentsTotalSeconds(workout.segments) / 60);
}

/** Every distinct punch code thrown across a workout's combos. */
function getWorkoutPunchCodes(workout: Workout): PunchCode[] {
  const codes = new Set<PunchCode>();
  for (const workoutCombo of getWorkoutCombos(workout)) {
    for (const step of workoutCombo.sequence) {
      for (const move of step.split('+')) {
        const punch = (PUNCH_BY_CODE as Record<string, { code: PunchCode } | undefined>)[move];
        if (punch) {
          codes.add(punch.code);
        }
      }
    }
  }
  return Array.from(codes);
}

export interface SuggestedWorkout {
  workout: Workout;
  /** The least-trained punches (globally) that this workout would exercise. */
  focusPunchCodes: PunchCode[];
}

/** Picks the workout whose combos best cover the punches the user has thrown in the
 * fewest rounds, so training stays balanced instead of favoring the same few punches. */
export function getSuggestedWorkout(
  punchBreakdown: { code: PunchCode; roundsUsed: number }[],
  /** Only suggest workouts this returns true for (e.g. ones the user can start). */
  isAvailable: (workout: Workout) => boolean = () => true,
): SuggestedWorkout | undefined {
  const roundsByCode = new Map(punchBreakdown.map(p => [p.code, p.roundsUsed]));

  let best: { workout: Workout; score: number; codes: PunchCode[] } | undefined;
  for (const workout of WORKOUTS) {
    if (!isAvailable(workout)) {
      continue;
    }
    const codes = getWorkoutPunchCodes(workout);
    if (codes.length === 0) {
      continue;
    }
    const score =
      codes.reduce((sum, code) => sum + (roundsByCode.get(code) ?? 0), 0) / codes.length;
    if (!best || score < best.score) {
      best = { workout, score, codes };
    }
  }
  if (!best) {
    return undefined;
  }

  const focusPunchCodes = best.codes
    .slice()
    .sort((a, b) => (roundsByCode.get(a) ?? 0) - (roundsByCode.get(b) ?? 0))
    .slice(0, 2);

  return { workout: best.workout, focusPunchCodes };
}
