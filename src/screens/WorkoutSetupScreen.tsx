import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import ExerciseIllustration from '../components/ExerciseIllustration';
import { getComboName } from '../data/combos';
import { getExerciseCategoryLabel, getExerciseDescription, getExerciseName } from '../data/exercises';
import { describeMove, stepForStance } from '../data/punchNotation';
import { useStance } from '../stance/StanceContext';
import {
  formatWorkoutVolume,
  getSegmentsTotalSeconds,
  getWorkoutCombos,
  getWorkoutExercises,
  getWorkoutName,
  SEGMENT_LIMITS,
  WorkoutSegment,
} from '../data/workouts';
import { useTranslation } from '../i18n/LanguageContext';
import { RootStackParamList } from '../navigation/types';
import { isWorkoutLocked, usePremium } from '../premium/PremiumContext';
import { colors, radius, type } from '../theme';

export interface WorkoutRunConfig {
  /** The workout's segments with the user's duration adjustments applied. */
  segments: WorkoutSegment[];
}

type Props = NativeStackScreenProps<RootStackParamList, 'WorkoutSetup'>;

type SegmentType = WorkoutSegment['type'];
type Deltas = Record<SegmentType, number>;

const NO_DELTAS: Deltas = { combo: 0, exercise: 0, rest: 0 };

function formatDuration(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Shifts every combo / exercise / rest segment by that type's stepper offset, so
 * workouts whose segments have different lengths keep their shape while getting longer
 * or shorter overall. */
function adjustSegments(segments: WorkoutSegment[], deltas: Deltas): WorkoutSegment[] {
  return segments.map(segment => {
    const { min, max } = SEGMENT_LIMITS[segment.type];
    return { ...segment, seconds: clamp(segment.seconds + deltas[segment.type], min, max) };
  });
}

function Stepper({ value, onStep }: { value: number; onStep: (dir: 1 | -1) => void }) {
  return (
    <View style={styles.stepperRow}>
      <TouchableOpacity style={styles.stepperBtn} activeOpacity={0.7} onPress={() => onStep(-1)}>
        <Text style={styles.stepperBtnText}>−</Text>
      </TouchableOpacity>
      <Text style={styles.stepperValue}>{formatDuration(value)}</Text>
      <TouchableOpacity style={styles.stepperBtn} activeOpacity={0.7} onPress={() => onStep(1)}>
        <Text style={styles.stepperBtnText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function WorkoutSetupScreen({ navigation, route }: Props) {
  const { workout } = route.params;
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { stance } = useStance();
  const { isPremium } = usePremium();
  // Locked programs can still be looked through; only starting needs Premium.
  const locked = isWorkoutLocked(workout, isPremium);
  const [deltas, setDeltas] = useState<Deltas>(NO_DELTAS);
  const combos = getWorkoutCombos(workout);
  const exercises = getWorkoutExercises(workout);

  const segments = useMemo(() => adjustSegments(workout.segments, deltas), [workout.segments, deltas]);
  // The steppers show (and step) the first segment of each type; the same offset is
  // applied to every other segment of that type.
  const firstOf = (segmentType: SegmentType) => workout.segments.find(s => s.type === segmentType);
  const stepType = (segmentType: SegmentType) => (dir: 1 | -1) => {
    const first = firstOf(segmentType);
    if (first) {
      const { min, max, step } = SEGMENT_LIMITS[segmentType];
      setDeltas(d => ({
        ...d,
        [segmentType]: clamp(first.seconds + d[segmentType] + dir * step, min, max) - first.seconds,
      }));
    }
  };
  const shownSeconds = (segmentType: SegmentType) =>
    segments.find(s => s.type === segmentType)?.seconds ?? 0;

  const totalSeconds = getSegmentsTotalSeconds(segments);

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity onPress={navigation.goBack} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle} accessibilityRole="header" numberOfLines={1}>{getWorkoutName(t, workout)}</Text>
        {workout.isCustom ? (
          <TouchableOpacity
            style={styles.headerAction}
            onPress={() => navigation.navigate('WorkoutEditor', { workout })}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
            <Text style={styles.headerActionText}>{t('workoutSetup.edit')}</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.headerSpacer} />
        )}
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>

        <View style={styles.summaryRow}>
          <Text style={styles.summaryText}>
            {t('workoutSetup.summary', {
              volume: formatWorkoutVolume(t, segments),
              duration: formatDuration(totalSeconds),
            })}
          </Text>
        </View>

        {firstOf('combo') && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('workoutSetup.roundDuration')}</Text>
            <Stepper value={shownSeconds('combo')} onStep={stepType('combo')} />
          </View>
        )}

        {firstOf('exercise') && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('workoutSetup.exerciseDuration')}</Text>
            <Stepper value={shownSeconds('exercise')} onStep={stepType('exercise')} />
          </View>
        )}

        {firstOf('rest') && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('workoutSetup.restDuration')}</Text>
            <Stepper value={shownSeconds('rest')} onStep={stepType('rest')} />
          </View>
        )}

        {combos.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('workoutSetup.combosTitle')}</Text>
            {combos.map(combo => (
              <View key={combo.id} style={styles.comboCard}>
                <Text style={styles.comboName}>{getComboName(t, combo)}</Text>
                <Text style={styles.comboSequence}>
                  {combo.sequence.map(step => describeMove(t, stepForStance(step, stance))).join('  ·  ')}
                </Text>
              </View>
            ))}
          </View>
        )}

        {exercises.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('workoutSetup.exercisesTitle')}</Text>
            {exercises.map(exercise => (
              <TouchableOpacity
                key={exercise.id}
                style={[styles.comboCard, styles.exerciseRow]}
                activeOpacity={0.8}
                accessibilityRole="button"
                onPress={() => navigation.navigate('ExerciseGuide', { exerciseId: exercise.id })}>
                <ExerciseIllustration exerciseId={exercise.id} size={56} />
                <View style={styles.exerciseInfo}>
                  <View style={styles.exerciseTop}>
                    <Text style={styles.exerciseName}>{getExerciseName(t, exercise)}</Text>
                    <Text style={styles.exerciseCategory}>
                      {getExerciseCategoryLabel(t, exercise.category)}
                    </Text>
                  </View>
                  <Text style={styles.comboSequence}>{getExerciseDescription(t, exercise)}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <View style={styles.scrollPad} />
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        {locked && <Text style={styles.lockedHint}>{t('premium.lockedWorkoutHint')}</Text>}
        <TouchableOpacity
          style={styles.startButton}
          activeOpacity={0.85}
          onPress={() =>
            locked
              ? navigation.navigate('Paywall')
              : navigation.navigate('WorkoutPlayer', {
                  workout,
                  config: { segments },
                })
          }>
          <Text style={styles.startButtonText}>
            {t(locked ? 'premium.unlockWorkout' : 'workoutSetup.startWorkout')}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.ground,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.rule,
  },
  backArrow: {
    fontSize: 32,
    color: colors.text,
    width: 40,
    textAlign: 'center',
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 40,
  },
  headerAction: {
    width: 40,
    alignItems: 'flex-end',
  },
  headerActionText: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.muted,
  },
  scroll: { flex: 1 },
  scrollContent: { padding: 20 },
  scrollPad: { height: 16 },
  summaryRow: {
    alignItems: 'center',
    marginBottom: 4,
  },
  summaryText: {
    fontSize: 15,
    color: colors.muted,
    fontVariant: ['tabular-nums'],
  },
  section: {
    marginTop: 24,
    gap: 12,
  },
  sectionTitle: {
    ...type.section,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: 12,
  },
  stepperBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.raised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperBtnText: {
    fontSize: 24,
    color: colors.text,
    fontWeight: '500',
  },
  stepperValue: {
    fontSize: 32,
    fontWeight: '600',
    color: colors.text,
    minWidth: 100,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  comboCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: 16,
    gap: 6,
  },
  comboName: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  exerciseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  exerciseInfo: {
    flex: 1,
    gap: 6,
  },
  exerciseTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  exerciseName: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  exerciseCategory: {
    ...type.meta,
  },
  comboSequence: {
    fontSize: 14,
    color: colors.muted,
    lineHeight: 20,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.rule,
  },
  lockedHint: {
    fontSize: 13,
    color: colors.muted,
    lineHeight: 18,
    textAlign: 'center',
    marginBottom: 10,
  },
  startButton: {
    backgroundColor: colors.red,
    borderRadius: radius.card,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  startButtonText: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
});
