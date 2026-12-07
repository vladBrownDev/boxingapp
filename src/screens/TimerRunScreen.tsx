import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { activateKeepAwake, deactivateKeepAwake } from '@sayem314/react-native-keep-awake';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { playBell } from '../audio/bell';
import { useConfirmExitOnBack } from '../hooks/useConfirmExitOnBack';
import { formatClock, getRoundTimerTotalSeconds } from '../data/roundTimer';
import { useTranslation } from '../i18n/LanguageContext';
import { RootStackParamList } from '../navigation/types';
import { colors, radius } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'TimerRun'>;

type Phase = 'ready' | 'work' | 'rest' | 'done';

interface TimerState {
  phase: Phase;
  /** 1-based; during rest it's the round just finished. */
  round: number;
  secondsLeft: number;
}

/** Countdown before round 1 so the user has time to put their gloves on. */
const PREP_SECONDS = 10;

export default function TimerRunScreen({ navigation, route }: Props) {
  const { config } = route.params;
  const { roundSeconds, restSeconds, rounds } = config;
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  const [state, setState] = useState<TimerState>({ phase: 'ready', round: 1, secondsLeft: PREP_SECONDS });
  const [isPaused, setIsPaused] = useState(false);
  useConfirmExitOnBack(state.phase !== 'done', navigation.goBack);

  // Bell on every round start and end; skip the mount into 'ready'.
  useEffect(() => {
    if (state.phase !== 'ready') {
      playBell();
    }
  }, [state.phase, state.round]);

  useEffect(() => {
    if (isPaused || state.phase === 'done') {
      return;
    }
    const timer = setInterval(() => {
      setState(prev => {
        if (prev.phase === 'done') {
          return prev;
        }
        if (prev.secondsLeft > 1) {
          return { ...prev, secondsLeft: prev.secondsLeft - 1 };
        }
        if (prev.phase === 'ready') {
          return { phase: 'work', round: 1, secondsLeft: roundSeconds };
        }
        if (prev.phase === 'work') {
          if (prev.round >= rounds) {
            return { ...prev, phase: 'done', secondsLeft: 0 };
          }
          return restSeconds > 0
            ? { ...prev, phase: 'rest', secondsLeft: restSeconds }
            : { phase: 'work', round: prev.round + 1, secondsLeft: roundSeconds };
        }
        return { phase: 'work', round: prev.round + 1, secondsLeft: roundSeconds };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isPaused, state.phase, roundSeconds, restSeconds, rounds]);

  // Keep the screen on while the timer is running.
  const isActive = !isPaused && state.phase !== 'done';
  useEffect(() => {
    if (!isActive) {
      return;
    }
    activateKeepAwake();
    return deactivateKeepAwake;
  }, [isActive]);

  if (state.phase === 'done') {
    return (
      <View style={[styles.container, styles.doneContainer]}>
        <Text style={styles.doneTitle}>{t('timer.doneTitle')}</Text>
        <Text style={styles.doneSubtitle}>
          {t('timer.doneSubtitle', { rounds, duration: formatClock(getRoundTimerTotalSeconds(config)) })}
        </Text>
        <TouchableOpacity style={styles.primaryButton} activeOpacity={0.85} onPress={navigation.goBack}>
          <Text style={styles.primaryButtonText}>{t('player.doneBtn')}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const phaseLabelKey =
    state.phase === 'work' ? 'player.work' : state.phase === 'rest' ? 'player.rest' : 'player.ready';
  const phaseLabelStyle =
    state.phase === 'work' ? styles.phaseLabelWork : state.phase === 'rest' ? styles.phaseLabelRest : styles.phaseLabelReady;

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity onPress={navigation.goBack} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <Text style={styles.exitText}>{t('player.exit')}</Text>
        </TouchableOpacity>
        <Text style={styles.roundIndicator}>
          {t('player.round', { current: state.round, total: rounds })}
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.timerSection}>
        <Text style={[styles.phaseLabel, phaseLabelStyle]}>{t(phaseLabelKey)}</Text>
        <Text style={styles.timerText}>{formatClock(state.secondsLeft)}</Text>
        {state.phase === 'ready' && <Text style={styles.readyHint}>{t('player.readyHint')}</Text>}
        <View style={styles.roundDots}>
          {Array.from({ length: rounds }, (_, i) => {
            const roundNumber = i + 1;
            const finished =
              roundNumber < state.round || (roundNumber === state.round && state.phase === 'rest');
            const current = roundNumber === state.round && state.phase === 'work';
            return (
              <View
                key={roundNumber}
                style={[styles.roundDot, finished && styles.roundDotFinished, current && styles.roundDotCurrent]}
              />
            );
          })}
        </View>
      </View>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <TouchableOpacity style={styles.pauseButton} activeOpacity={0.85} onPress={() => setIsPaused(p => !p)}>
          <Text style={styles.pauseButtonText}>{isPaused ? t('player.resume') : t('player.pause')}</Text>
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
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.rule,
  },
  exitText: {
    fontSize: 15,
    color: colors.muted,
    fontWeight: '500',
    width: 60,
  },
  roundIndicator: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  headerSpacer: {
    width: 60,
  },
  timerSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  phaseLabel: {
    fontSize: 28,
    fontWeight: '700',
  },
  phaseLabelWork: {
    color: colors.redText,
  },
  phaseLabelRest: {
    color: colors.muted,
  },
  phaseLabelReady: {
    color: colors.text,
  },
  // Nothing else on screen competes with it, so it can be larger than the workout player's.
  timerText: {
    fontSize: 120,
    lineHeight: 136,
    fontWeight: '700',
    color: colors.text,
    letterSpacing: -3,
    fontVariant: ['tabular-nums'],
  },
  readyHint: {
    fontSize: 15,
    color: colors.muted,
    marginTop: 4,
  },
  roundDots: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginTop: 32,
  },
  roundDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.raised,
  },
  roundDotFinished: {
    backgroundColor: colors.red,
  },
  roundDotCurrent: {
    backgroundColor: colors.text,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  pauseButton: {
    backgroundColor: colors.inverse,
    borderRadius: radius.card,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pauseButtonText: {
    color: colors.inverseText,
    fontSize: 17,
    fontWeight: '700',
  },
  doneContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 32,
  },
  doneTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
  },
  doneSubtitle: {
    fontSize: 15,
    color: colors.muted,
    textAlign: 'center',
    marginBottom: 16,
  },
  primaryButton: {
    backgroundColor: colors.inverse,
    borderRadius: radius.card,
    height: 56,
    paddingHorizontal: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: colors.inverseText,
    fontSize: 17,
    fontWeight: '700',
  },
});
