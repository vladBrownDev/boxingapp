import React from 'react';
import { Image, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import BackHeader from '../components/BackHeader';
import ExerciseIllustration, { hasExerciseArt } from '../components/ExerciseIllustration';
import { GuideSection, NumberedSteps, Paragraph } from '../components/GuideText';
import {
  getExerciseById,
  getExerciseCategoryLabel,
  getExerciseCue,
  getExerciseDescription,
  getExerciseName,
} from '../data/exercises';
import { getExerciseSteps } from '../data/guide';
import { useTranslation } from '../i18n/LanguageContext';
import { EXERCISE_PHOTOS } from '../media/exercise-photos';
import { RootStackParamList } from '../navigation/types';
import { colors, radius, type } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'ExerciseGuide'>;

const PAGE_PADDING = 20;
const MAX_ART = 360;
/** Free Exercise DB photos are 3:2. */
const PHOTO_ASPECT = 2 / 3;

/**
 * One exercise, explained: the animated art, a short description, step-by-step
 * instructions, the key form cue and, where Free Exercise DB has them, real photos of the
 * start and end positions.
 */
export default function ExerciseGuideScreen({ navigation, route }: Props) {
  const { t, locale } = useTranslation();
  const { width } = useWindowDimensions();
  const exercise = getExerciseById(route.params.exerciseId);
  if (!exercise) {
    return null;
  }
  const name = getExerciseName(t, exercise);
  const steps = getExerciseSteps(locale, exercise.id);
  const photos = EXERCISE_PHOTOS[exercise.id] ?? [];
  const contentWidth = width - PAGE_PADDING * 2;
  const artSize = Math.min(contentWidth, MAX_ART);
  // Two photos fit side by side on a phone; each keeps the source's 3:2 shape.
  const photoWidth = photos.length > 1 ? (contentWidth - 10) / 2 : contentWidth;

  return (
    <View style={styles.container}>
      <BackHeader title={name} onBack={navigation.goBack} />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {hasExerciseArt(exercise.id) && (
          <View style={styles.art}>
            <ExerciseIllustration exerciseId={exercise.id} size={artSize} animate />
          </View>
        )}

        <Text style={styles.title}>{name}</Text>
        <Text style={styles.meta}>{getExerciseCategoryLabel(t, exercise.category)}</Text>
        <View style={styles.summary}>
          <Paragraph>{getExerciseDescription(t, exercise)}</Paragraph>
        </View>

        {steps.length > 0 && (
          <GuideSection title={t('guide.howToDo')}>
            <NumberedSteps steps={steps} />
          </GuideSection>
        )}

        <GuideSection title={t('guide.keyCue')}>
          <View style={styles.cue}>
            <Text style={styles.cueText}>{getExerciseCue(t, exercise)}</Text>
          </View>
        </GuideSection>

        {photos.length > 0 && (
          <GuideSection title={t('guide.photos')}>
            <View style={styles.photos}>
              {photos.map((source, i) => (
                <Image
                  key={i}
                  source={source}
                  style={[styles.photo, { width: photoWidth, height: photoWidth * PHOTO_ASPECT }]}
                  resizeMode="cover"
                  accessibilityIgnoresInvertColors
                />
              ))}
            </View>
            <Text style={styles.credit}>{t('guide.credit')}</Text>
          </GuideSection>
        )}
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
  summary: {
    marginTop: 14,
  },
  cue: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: 16,
  },
  cueText: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.text,
  },
  photos: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  photo: {
    borderRadius: radius.control,
    backgroundColor: colors.surface,
  },
  credit: {
    ...type.meta,
    color: colors.faint,
    marginTop: 10,
  },
});
