import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useTranslation } from '../i18n/LanguageContext';
import { FIRST_WEEKDAY, WEEKDAYS_SHORT } from '../i18n/translations';
import { WorkoutSession } from '../storage/workoutStorage';
import { colors, radius, type } from '../theme';

interface Props {
  sessions: WorkoutSession[];
  trainingDays: number[];
  streak: number;
}

type DayState = 'trained' | 'planned' | 'missed' | 'rest';

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * The current week against the training schedule, as a weekly-goal card:
 * a "done / planned" headline with a segmented progress bar (one segment per
 * training day), then a calendar strip of the week's dates. A trained day is a
 * solid red circle with a check, a training day still to come is a red ring,
 * a skipped one is a neutral ring (no red: missing a day isn't scolded), and a
 * rest day is the bare date. Today's column sits on a raised pill.
 */
export default function WeekStrip({ sessions, trainingDays, streak }: Props) {
  const { t, locale } = useTranslation();

  const week = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const offset = (today.getDay() - FIRST_WEEKDAY[locale] + 7) % 7;
    const weekStart = today.getTime() - offset * DAY_MS;

    const days = Array.from({ length: 7 }, (_, i) => {
      // Built from the calendar date rather than adding DAY_MS, so DST weeks don't drift.
      const date = new Date(weekStart);
      date.setDate(date.getDate() + i);
      const start = date.getTime();
      const next = new Date(date);
      next.setDate(next.getDate() + 1);
      const daySessions = sessions.filter(s => s.timestamp >= start && s.timestamp < next.getTime());
      const isTrainingDay = trainingDays.includes(date.getDay());
      const isPast = start < today.getTime();
      const state: DayState =
        daySessions.length > 0 ? 'trained' : !isTrainingDay ? 'rest' : isPast ? 'missed' : 'planned';
      return {
        weekday: date.getDay(),
        dayOfMonth: date.getDate(),
        state,
        isToday: start === today.getTime(),
        isTrainingDay,
        daySessions,
      };
    });

    const weekSessions = days.flatMap(d => d.daySessions);
    return {
      days,
      planned: days.filter(d => d.isTrainingDay).length,
      // Any trained day counts toward the goal, including extra sessions on rest days.
      done: days.filter(d => d.state === 'trained').length,
      minutes: Math.round(weekSessions.reduce((sum, s) => sum + s.activeDuration, 0) / 60),
    };
  }, [sessions, trainingDays, locale]);

  const remaining = Math.max(0, week.planned - week.done);
  const goalMet = week.planned > 0 && remaining === 0;

  return (
    <View style={styles.section}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>{t('dashboard.statsTitle')}</Text>
        <Text style={styles.headerMeta}>{t('dashboard.weekMinutes', { minutes: week.minutes })}</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.goalRow}>
          <View style={styles.goalText}>
            <Text style={styles.goalCount}>
              <Text style={goalMet ? styles.goalDoneMet : undefined}>{week.done}</Text>
              {week.planned > 0 && <Text style={styles.goalPlanned}>/{week.planned}</Text>}
            </Text>
            <Text style={styles.goalLabel}>{t('dashboard.weekGoalLabel')}</Text>
          </View>
          {streak > 0 && (
            <View style={styles.streakChip}>
              <Text style={styles.streakText}>
                {t(streak === 1 ? 'dashboard.streak_one' : 'dashboard.streak_other', { count: streak })}
              </Text>
            </View>
          )}
        </View>

        {week.planned > 0 && (
          <View style={styles.progressBar}>
            {Array.from({ length: week.planned }, (_, i) => (
              <View key={i} style={[styles.progressSegment, i < week.done && styles.progressSegmentDone]} />
            ))}
          </View>
        )}

        <View style={styles.days}>
          {week.days.map(day => (
            <View key={day.weekday} style={[styles.day, day.isToday && styles.dayToday]}>
              <Text style={[styles.dayLabel, day.isToday && styles.dayLabelToday]}>
                {WEEKDAYS_SHORT[locale][day.weekday]}
              </Text>
              <View
                style={[
                  styles.dateCircle,
                  day.state === 'trained' && styles.dateTrained,
                  day.state === 'planned' && styles.datePlanned,
                  day.state === 'missed' && styles.dateMissed,
                ]}>
                {day.state === 'trained' ? (
                  <CheckMark />
                ) : (
                  <Text
                    style={[
                      styles.dateText,
                      day.state === 'rest' && styles.dateTextRest,
                      day.state === 'missed' && styles.dateTextMissed,
                    ]}>
                    {day.dayOfMonth}
                  </Text>
                )}
              </View>
            </View>
          ))}
        </View>

        {week.planned > 0 && (
          <Text style={styles.finding}>
            {goalMet
              ? t('dashboard.weekGoalMet')
              : t(remaining === 1 ? 'dashboard.weekToGo_one' : 'dashboard.weekToGo_other', { count: remaining })}
          </Text>
        )}
      </View>
    </View>
  );
}

function CheckMark() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24">
      <Path
        d="M5.5 12.5l4.2 4.2L18.5 8"
        fill="none"
        stroke={colors.text}
        strokeWidth={2.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

const CIRCLE = 34;

const styles = StyleSheet.create({
  section: {
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 12,
  },
  title: {
    ...type.section,
  },
  headerMeta: {
    ...type.meta,
    fontVariant: ['tabular-nums'],
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: 16,
    gap: 14,
  },
  goalRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  goalText: {
    flexShrink: 1,
  },
  goalCount: {
    fontSize: 34,
    lineHeight: 38,
    fontWeight: '700',
    color: colors.text,
    letterSpacing: -0.5,
    fontVariant: ['tabular-nums'],
  },
  goalDoneMet: {
    color: colors.redText,
  },
  goalPlanned: {
    color: colors.faint,
    fontWeight: '600',
  },
  goalLabel: {
    ...type.meta,
  },
  streakChip: {
    backgroundColor: colors.redTint,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginTop: 4,
  },
  streakText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.redText,
  },
  progressBar: {
    flexDirection: 'row',
    gap: 4,
  },
  progressSegment: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.raised,
  },
  progressSegmentDone: {
    backgroundColor: colors.red,
  },
  days: {
    flexDirection: 'row',
    marginHorizontal: -6,
  },
  day: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    borderRadius: radius.control,
  },
  dayToday: {
    backgroundColor: colors.raised,
  },
  dayLabel: {
    fontSize: 12,
    color: colors.faint,
  },
  dayLabelToday: {
    color: colors.text,
    fontWeight: '600',
  },
  dateCircle: {
    width: CIRCLE,
    height: CIRCLE,
    borderRadius: CIRCLE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateTrained: {
    backgroundColor: colors.red,
  },
  datePlanned: {
    borderWidth: 2,
    borderColor: colors.red,
  },
  dateMissed: {
    borderWidth: 2,
    borderColor: colors.faint,
    borderStyle: 'dashed',
  },
  dateText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    fontVariant: ['tabular-nums'],
  },
  dateTextRest: {
    color: colors.faint,
    fontWeight: '500',
  },
  dateTextMissed: {
    color: colors.muted,
  },
  finding: {
    fontSize: 14,
    color: colors.muted,
  },
});
