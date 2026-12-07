import React from 'react';
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ExerciseCategory,
  EXERCISES,
  getExerciseCategoryLabel,
  getExerciseDescription,
  getExerciseName,
} from '../data/exercises';
import { useTranslation } from '../i18n/LanguageContext';
import ExerciseIllustration from './ExerciseIllustration';
import { colors, radius, type } from '../theme';

interface Props {
  visible: boolean;
  /** The exercise being replaced, if any; it is marked in the list. */
  selectedId?: string;
  isEditing: boolean;
  onPick: (exerciseId: string) => void;
  onCancel: () => void;
}

const CATEGORY_ORDER: ExerciseCategory[] = ['warmup', 'strength', 'conditioning', 'core', 'cooldown'];

/** Full-screen list of every exercise, grouped by category. Tapping one picks it. */
export default function ExercisePicker({ visible, selectedId, isEditing, onPick, onCancel }: Props) {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <View style={[styles.sheet, { paddingTop: insets.top + 16 }]}>
          <Text style={styles.title} accessibilityRole="header">
            {isEditing ? t('picker.changeTitle') : t('picker.addTitle')}
          </Text>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}>
            {CATEGORY_ORDER.map(category => (
              <View key={category} style={styles.section}>
                <Text style={styles.sectionTitle}>{getExerciseCategoryLabel(t, category)}</Text>
                <View style={styles.listCard}>
                  {EXERCISES.filter(e => e.category === category).map((exercise, index) => {
                    const isSelected = exercise.id === selectedId;
                    return (
                      <TouchableOpacity
                        key={exercise.id}
                        style={[styles.row, index > 0 && styles.rowRule]}
                        activeOpacity={0.7}
                        accessibilityRole="button"
                        accessibilityState={{ selected: isSelected }}
                        onPress={() => onPick(exercise.id)}>
                        <ExerciseIllustration exerciseId={exercise.id} size={48} />
                        <View style={styles.rowInfo}>
                          <Text style={styles.rowName}>{getExerciseName(t, exercise)}</Text>
                          <Text style={styles.rowCue} numberOfLines={2}>
                            {getExerciseDescription(t, exercise)}
                          </Text>
                        </View>
                        {isSelected && <Text style={styles.check}>✓</Text>}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            ))}
          </ScrollView>

          <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
            <TouchableOpacity style={styles.cancelButton} activeOpacity={0.85} onPress={onCancel}>
              <Text style={styles.cancelButtonText}>{t('editor.cancel')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  sheet: {
    flex: 1,
    backgroundColor: colors.ground,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.rule,
  },
  scroll: { flex: 1 },
  scrollContent: { padding: 20, gap: 24 },
  section: {
    gap: 12,
  },
  sectionTitle: {
    ...type.section,
  },
  listCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  rowRule: {
    borderTopWidth: 1,
    borderTopColor: colors.rule,
  },
  rowInfo: {
    flex: 1,
    gap: 2,
  },
  rowName: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  rowCue: {
    ...type.meta,
    lineHeight: 18,
  },
  check: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.text,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.rule,
  },
  cancelButton: {
    backgroundColor: colors.raised,
    borderRadius: radius.card,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '600',
  },
});
