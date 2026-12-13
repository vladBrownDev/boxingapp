import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import BackHeader from '../components/BackHeader';
import { Bullets, GuideSection, NumberedSteps, Paragraph } from '../components/GuideText';
import PunchIllustration from '../components/PunchIllustration';
import { isLeadHand, otherTargetVariant } from '../data/guide';
import { getPunchLabel, PUNCH_BY_CODE } from '../data/punchNotation';
import { getGuide } from '../i18n/guide';
import { useTranslation } from '../i18n/LanguageContext';
import { RootStackParamList } from '../navigation/types';
import { useStance } from '../stance/StanceContext';
import { colors, radius, type } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'PunchGuide'>;

const PAGE_PADDING = 20;
const MAX_ART = 360;

/**
 * One punch, explained: the art, what it's for, how to throw it with this hand, where to
 * aim (or what changes going to the body) and the usual mistakes. Text is written per hand
 * role, so it's the same for both stances; the art is mirrored for southpaws.
 */
export default function PunchGuideScreen({ navigation, route }: Props) {
  const { t, locale } = useTranslation();
  const { stance } = useStance();
  const { width } = useWindowDimensions();
  const punch = PUNCH_BY_CODE[route.params.code];
  const guide = getGuide(locale).punches[punch.type];
  const lead = isLeadHand(punch, stance);
  const other = otherTargetVariant(punch);
  const artSize = Math.min(width - PAGE_PADDING * 2, MAX_ART);
  const label = getPunchLabel(t, punch.code);

  return (
    <View style={styles.container}>
      <BackHeader title={label} onBack={navigation.goBack} />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <View style={styles.art}>
          <PunchIllustration punch={punch} size={artSize} />
        </View>

        <Text style={styles.title}>{label}</Text>
        <Text style={styles.meta}>
          {t(lead ? 'guide.leadHand' : 'guide.rearHand')} · {t(punch.target === 'head' ? 'builder.head' : 'builder.body')}
        </Text>
        {stance === 'southpaw' && <Text style={styles.note}>{t('guide.mirrored')}</Text>}

        <View style={styles.summary}>
          <Paragraph>{guide.summary[punch.target]}</Paragraph>
        </View>

        <GuideSection title={t('guide.howToThrow')}>
          <NumberedSteps steps={lead ? guide.lead : guide.rear} />
        </GuideSection>

        {punch.target === 'head' ? (
          <GuideSection title={t('guide.target')}>
            <Paragraph>{guide.head}</Paragraph>
          </GuideSection>
        ) : (
          <GuideSection title={t('guide.toBody')}>
            <NumberedSteps steps={guide.body} />
          </GuideSection>
        )}

        <GuideSection title={t('guide.mistakes')}>
          <Bullets items={guide.mistakes} />
        </GuideSection>

        <GuideSection title={t('guide.seeAlso')}>
          <TouchableOpacity
            style={styles.linkRow}
            activeOpacity={0.8}
            accessibilityRole="button"
            onPress={() => navigation.replace('PunchGuide', { code: other.code })}>
            <PunchIllustration punch={other} size={44} />
            <Text style={styles.linkText}>{getPunchLabel(t, other.code)}</Text>
            <View style={styles.chevron} />
          </TouchableOpacity>
        </GuideSection>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.ground,
  },
  scroll: { flex: 1 },
  scrollContent: {
    padding: PAGE_PADDING,
    paddingBottom: 48,
  },
  art: {
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    ...type.title,
  },
  meta: {
    ...type.meta,
    marginTop: 4,
  },
  note: {
    ...type.meta,
    color: colors.faint,
    marginTop: 4,
  },
  summary: {
    marginTop: 14,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  linkText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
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
