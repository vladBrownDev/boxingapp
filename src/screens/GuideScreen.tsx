import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import BackHeader from '../components/BackHeader';
import ExerciseIllustration from '../components/ExerciseIllustration';
import PunchIllustration from '../components/PunchIllustration';
import {
  EXERCISES,
  ExerciseCategory,
  getExerciseCategoryLabel,
  getExerciseName,
} from '../data/exercises';
import { GUIDE_PUNCH_TYPES, guidePunchesOfType, isLeadHand } from '../data/guide';
import { getPunchLabel } from '../data/punchNotation';
import { TranslationKey } from '../i18n/translations';
import { useTranslation } from '../i18n/LanguageContext';
import { RootStackParamList } from '../navigation/types';
import { useStance } from '../stance/StanceContext';
import { colors, radius, type } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Guide'>;
type Tab = 'punches' | 'exercises';

const CATEGORIES: ExerciseCategory[] = ['warmup', 'strength', 'conditioning', 'core', 'cooldown'];
const THUMB = 52;

function Row({
  thumb,
  title,
  meta,
  onPress,
  divider,
}: {
  thumb: React.ReactNode;
  title: string;
  meta: string;
  onPress: () => void;
  divider: boolean;
}) {
  return (
    <>
      {divider && <View style={styles.divider} />}
      <TouchableOpacity style={styles.row} activeOpacity={0.8} onPress={onPress} accessibilityRole="button">
        {thumb}
        <View style={styles.rowText}>
          <Text style={styles.rowTitle}>{title}</Text>
          <Text style={styles.rowMeta} numberOfLines={2}>{meta}</Text>
        </View>
        <View style={styles.chevron} />
      </TouchableOpacity>
    </>
  );
}

/** Technique guide: every punch and every exercise, each opening its own page. */
export default function GuideScreen({ navigation, route }: Props) {
  const { t } = useTranslation();
  const { stance } = useStance();
  const [tab, setTab] = useState<Tab>(route.params?.tab ?? 'punches');

  return (
    <View style={styles.container}>
      <BackHeader title={t('guide.title')} onBack={navigation.goBack} />

      <View style={styles.tabs} accessibilityRole="tablist">
        {(['punches', 'exercises'] as Tab[]).map(key => {
          const selected = tab === key;
          return (
            <TouchableOpacity
              key={key}
              style={[styles.tab, selected && styles.tabSelected]}
              activeOpacity={0.8}
              onPress={() => setTab(key)}
              accessibilityRole="tab"
              accessibilityState={{ selected }}>
              <Text style={[styles.tabText, selected && styles.tabTextSelected]}>
                {t(key === 'punches' ? 'guide.tabPunches' : 'guide.tabExercises')}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {tab === 'punches'
          ? GUIDE_PUNCH_TYPES.map(punchType => (
              <View key={punchType} style={styles.section}>
                <Text style={styles.sectionLabel}>{t(`guide.type.${punchType}` as TranslationKey)}</Text>
                <View style={styles.group}>
                  {guidePunchesOfType(punchType, stance).map((punch, i) => (
                    <Row
                      key={punch.code}
                      divider={i > 0}
                      thumb={<PunchIllustration punch={punch} size={THUMB} />}
                      title={getPunchLabel(t, punch.code)}
                      meta={`${t(isLeadHand(punch, stance) ? 'guide.leadHand' : 'guide.rearHand')} · ${t(
                        punch.target === 'head' ? 'builder.head' : 'builder.body',
                      )}`}
                      onPress={() => navigation.navigate('PunchGuide', { code: punch.code })}
                    />
                  ))}
                </View>
              </View>
            ))
          : CATEGORIES.map(category => (
              <View key={category} style={styles.section}>
                <Text style={styles.sectionLabel}>{getExerciseCategoryLabel(t, category)}</Text>
                <View style={styles.group}>
                  {EXERCISES.filter(e => e.category === category).map((exercise, i) => (
                    <Row
                      key={exercise.id}
                      divider={i > 0}
                      thumb={<ExerciseIllustration exerciseId={exercise.id} size={THUMB} />}
                      title={getExerciseName(t, exercise)}
                      meta={t(`exercise.${exercise.id}.description` as TranslationKey)}
                      onPress={() => navigation.navigate('ExerciseGuide', { exerciseId: exercise.id })}
                    />
                  ))}
                </View>
              </View>
            ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.ground,
  },
  tabs: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginTop: 16,
    padding: 4,
    gap: 4,
    backgroundColor: colors.surface,
    borderRadius: radius.control,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 9,
    borderRadius: radius.control - 3,
  },
  tabSelected: {
    backgroundColor: colors.inverse,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.muted,
  },
  tabTextSelected: {
    color: colors.inverseText,
  },
  scroll: { flex: 1 },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 24,
  },
  sectionLabel: {
    ...type.section,
    marginBottom: 10,
  },
  group: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    overflow: 'hidden',
  },
  divider: {
    height: 1,
    backgroundColor: colors.ground,
    marginLeft: 16 + THUMB + 14,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  rowText: {
    flex: 1,
    gap: 3,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  rowMeta: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.muted,
  },
  chevron: {
    width: 7,
    height: 7,
    borderRightWidth: 2,
    borderBottomWidth: 2,
    borderColor: colors.faint,
    transform: [{ rotate: '-45deg' }],
  },
});
