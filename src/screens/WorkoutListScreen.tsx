import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getComboName } from '../data/combos';
import { getExerciseName } from '../data/exercises';
import {
  formatWorkoutVolume,
  getWorkoutCombos,
  getWorkoutDurationMinutes,
  getWorkoutExercises,
  getWorkoutName,
  Workout,
  WORKOUT_CATEGORIES,
  WORKOUTS,
} from '../data/workouts';
import { useCustomWorkouts } from '../hooks/useCustomWorkouts';
import { useTranslation } from '../i18n/LanguageContext';
import { TranslationKey } from '../i18n/translations';
import { TabScreenProps } from '../navigation/types';
import { isWorkoutLocked, usePremium } from '../premium/PremiumContext';
import { colors, radius, type } from '../theme';

type Props = TabScreenProps<'WorkoutList'>;

export default function WorkoutListScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const customWorkouts = useCustomWorkouts();
  const { isPremium } = usePremium();

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <View style={styles.headerSpacer} />
        <Text style={styles.headerTitle} accessibilityRole="header">{t('workoutList.headerTitle')}</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>{t('workoutList.yourWorkouts')}</Text>
        <TouchableOpacity
          style={styles.createCard}
          activeOpacity={0.8}
          accessibilityRole="button"
          onPress={() => navigation.navigate(isPremium ? 'WorkoutEditor' : 'Paywall')}>
          <View style={styles.createIcon}>
            <Text style={styles.createIconText}>+</Text>
          </View>
          <View style={styles.createInfo}>
            <Text style={styles.cardName}>{t('workoutList.create')}</Text>
            <Text style={styles.cardCombos}>{t('workoutList.createHint')}</Text>
          </View>
          {!isPremium && <PremiumBadge label={t('premium.badge')} />}
        </TouchableOpacity>
        {customWorkouts.map(renderWorkoutCard)}

        {WORKOUT_CATEGORIES.map(category => {
          const programs = WORKOUTS.filter(w => (w.category ?? 'boxing') === category);
          return programs.length === 0 ? null : (
            <React.Fragment key={category}>
              <Text style={[styles.sectionTitle, styles.sectionTitleSpaced]}>
                {t(`workoutList.category.${category}` as TranslationKey)}
              </Text>
              {programs.map(renderWorkoutCard)}
            </React.Fragment>
          );
        })}
        <View style={styles.scrollPad} />
      </ScrollView>

    </View>
  );

  function renderWorkoutCard(workout: Workout) {
    const contents = [
      ...getWorkoutCombos(workout).map(c => getComboName(t, c)),
      ...getWorkoutExercises(workout).map(e => getExerciseName(t, e)),
    ];
    return (
      <TouchableOpacity
        key={workout.id}
        style={styles.card}
        activeOpacity={0.8}
        onPress={() => navigation.navigate('WorkoutSetup', { workout })}>
        <View style={styles.cardTop}>
          <Text style={styles.cardName}>{getWorkoutName(t, workout)}</Text>
          {isWorkoutLocked(workout, isPremium) && <PremiumBadge label={t('premium.badge')} />}
          <View style={styles.levelBadge}>
            <Text style={styles.levelText}>
              {t(`level.${workout.level}` as TranslationKey)}
            </Text>
          </View>
        </View>
        <Text style={styles.cardMeta}>
          {t('workoutList.meta', {
            volume: formatWorkoutVolume(t, workout.segments),
            minutes: getWorkoutDurationMinutes(workout),
          })}
        </Text>
        <Text style={styles.cardCombos} numberOfLines={1}>
          {contents.join(' · ')}
        </Text>
      </TouchableOpacity>
    );
  }
}

/** Marks something that needs Premium: white chip, like other selections (red stays on training). */
function PremiumBadge({ label }: { label: string }) {
  return (
    <View style={styles.premiumBadge}>
      <Text style={styles.premiumBadgeText}>{label}</Text>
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
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
    // Same row height the back arrow used to give it, matching the Timer tab.
    lineHeight: 38,
  },
  headerSpacer: {
    width: 40,
  },
  scroll: { flex: 1 },
  scrollContent: { padding: 20, gap: 12 },
  scrollPad: { height: 12 },
  sectionTitle: {
    ...type.section,
  },
  sectionTitleSpaced: {
    marginTop: 12,
  },
  createCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: 16,
  },
  createIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.raised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  createIconText: {
    fontSize: 22,
    color: colors.text,
    fontWeight: '500',
    lineHeight: 26,
  },
  createInfo: {
    flex: 1,
    gap: 2,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: 16,
    gap: 6,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  cardName: {
    flex: 1,
    fontSize: 17,
    fontWeight: '600',
    color: colors.text,
  },
  levelBadge: {
    flex: 0,
    backgroundColor: colors.raised,
    borderRadius: radius.chip,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  premiumBadge: {
    flex: 0,
    backgroundColor: colors.inverse,
    borderRadius: radius.chip,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  premiumBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.inverseText,
  },
  levelText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.muted,
  },
  cardMeta: {
    fontSize: 14,
    color: colors.text,
    fontVariant: ['tabular-nums'],
  },
  cardCombos: {
    ...type.meta,
  },
});
