import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import BottomNav, { NavTab, TAB_ROUTES } from '../components/BottomNav';
import {
  DEFAULT_ROUND_TIMER,
  formatClock,
  getRoundTimerTotalSeconds,
  ROUND_TIMER_LIMITS,
  RoundTimerConfig,
} from '../data/roundTimer';
import { useTranslation } from '../i18n/LanguageContext';
import { RootStackParamList } from '../navigation/types';
import { colors, radius, type } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Timer'>;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

interface StepperProps {
  label: string;
  value: string;
  onStep: (dir: 1 | -1) => void;
  canDecrease: boolean;
  canIncrease: boolean;
}

function Stepper({ label, value, onStep, canDecrease, canIncrease }: StepperProps) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{label}</Text>
      <View style={styles.stepperRow}>
        <TouchableOpacity
          style={[styles.stepperBtn, !canDecrease && styles.stepperBtnDisabled]}
          activeOpacity={0.7}
          disabled={!canDecrease}
          accessibilityLabel={`${label} −`}
          onPress={() => onStep(-1)}>
          <Text style={styles.stepperBtnText}>−</Text>
        </TouchableOpacity>
        <Text style={styles.stepperValue}>{value}</Text>
        <TouchableOpacity
          style={[styles.stepperBtn, !canIncrease && styles.stepperBtnDisabled]}
          activeOpacity={0.7}
          disabled={!canIncrease}
          accessibilityLabel={`${label} +`}
          onPress={() => onStep(1)}>
          <Text style={styles.stepperBtnText}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function TimerScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const [config, setConfig] = useState<RoundTimerConfig>(DEFAULT_ROUND_TIMER);

  const handleTabPress = (tab: NavTab) => {
    if (tab !== 'timer') {
      navigation.navigate(TAB_ROUTES[tab]);
    }
  };

  const step = (field: keyof RoundTimerConfig) => (dir: 1 | -1) => {
    const { min, max, step: size } = ROUND_TIMER_LIMITS[field];
    setConfig(prev => ({ ...prev, [field]: clamp(prev[field] + dir * size, min, max) }));
  };
  const bounds = (field: keyof RoundTimerConfig) => ({
    canDecrease: config[field] > ROUND_TIMER_LIMITS[field].min,
    canIncrease: config[field] < ROUND_TIMER_LIMITS[field].max,
  });

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Text style={styles.headerTitle} accessibilityRole="header">{t('timer.title')}</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>

        <Stepper
          label={t('timer.roundTime')}
          value={formatClock(config.roundSeconds)}
          onStep={step('roundSeconds')}
          {...bounds('roundSeconds')}
        />
        <Stepper
          label={t('timer.restTime')}
          value={formatClock(config.restSeconds)}
          onStep={step('restSeconds')}
          {...bounds('restSeconds')}
        />
        <Stepper
          label={t('timer.rounds')}
          value={String(config.rounds)}
          onStep={step('rounds')}
          {...bounds('rounds')}
        />
      </ScrollView>

      <Text style={styles.summaryText}>
        {t('workoutSetup.summary', {
          rounds: config.rounds,
          duration: formatClock(getRoundTimerTotalSeconds(config)),
        })}
      </Text>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.startButton}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('TimerRun', { config })}>
          <Text style={styles.startButtonText}>{t('timer.start')}</Text>
        </TouchableOpacity>
      </View>

      <BottomNav active="timer" onPress={handleTabPress} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.ground,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.rule,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
    lineHeight: 38,
  },
  scroll: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 24 },
  summaryText: {
    fontSize: 15,
    marginTop: 'auto',
    color: colors.muted,
    textAlign: 'center',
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
  stepperBtnDisabled: {
    opacity: 0.35,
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
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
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
