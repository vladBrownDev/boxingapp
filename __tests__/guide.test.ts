import { EXERCISES } from '../src/data/exercises';
import { guidePunchesOfType, GUIDE_PUNCH_TYPES, isLeadHand, otherTargetVariant } from '../src/data/guide';
import { PUNCHES } from '../src/data/punchNotation';
import { getGuide } from '../src/i18n/guide';
import { LOCALES } from '../src/i18n/translations';
import { EXERCISE_PHOTOS } from '../src/media/exercise-photos';

const EXERCISE_IDS = EXERCISES.map(e => e.id).sort();

describe.each(LOCALES.map(l => l.code))('technique guide (%s)', locale => {
  const guide = getGuide(locale);

  it('has steps for exactly the exercises in the catalog', () => {
    expect(Object.keys(guide.exercises).sort()).toEqual(EXERCISE_IDS);
    for (const steps of Object.values(guide.exercises)) {
      expect(steps.length).toBeGreaterThan(0);
      steps.forEach(step => expect(step.trim()).not.toBe(''));
    }
  });

  it('has every section for every punch type', () => {
    for (const punchType of GUIDE_PUNCH_TYPES) {
      const punch = guide.punches[punchType];
      expect(punch.summary.head.trim()).not.toBe('');
      expect(punch.summary.body.trim()).not.toBe('');
      expect(punch.head.trim()).not.toBe('');
      for (const list of [punch.lead, punch.rear, punch.body, punch.mistakes]) {
        expect(list.length).toBeGreaterThan(0);
      }
    }
  });

  it('matches English step for step, so translations are not missing a step', () => {
    const en = getGuide('en');
    for (const punchType of GUIDE_PUNCH_TYPES) {
      for (const key of ['lead', 'rear', 'body', 'mistakes'] as const) {
        expect(guide.punches[punchType][key]).toHaveLength(en.punches[punchType][key].length);
      }
    }
    for (const id of EXERCISE_IDS) {
      expect(guide.exercises[id as keyof typeof guide.exercises]).toHaveLength(
        en.exercises[id as keyof typeof en.exercises].length,
      );
    }
  });
});

describe('guide punch list', () => {
  it.each(['orthodox', 'southpaw'] as const)('lists all 16 punches once for %s', stance => {
    const codes = GUIDE_PUNCH_TYPES.flatMap(t => guidePunchesOfType(t, stance)).map(p => p.code);
    expect(codes.sort()).toEqual(PUNCHES.map(p => p.code).sort());
  });

  it('puts the lead hand first in each type', () => {
    expect(guidePunchesOfType('J', 'orthodox')[0].code).toBe('LHJ');
    expect(guidePunchesOfType('J', 'southpaw')[0].code).toBe('RHJ');
    expect(isLeadHand(guidePunchesOfType('C', 'orthodox')[2], 'orthodox')).toBe(false);
  });

  it('links head and body variants both ways', () => {
    for (const punch of PUNCHES) {
      const other = otherTargetVariant(punch);
      expect(other.target).not.toBe(punch.target);
      expect(otherTargetVariant(other).code).toBe(punch.code);
    }
  });
});

it('only has photos for exercises that exist', () => {
  for (const id of Object.keys(EXERCISE_PHOTOS)) {
    expect(EXERCISE_IDS).toContain(id);
  }
});
