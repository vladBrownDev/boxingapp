import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, type } from '../theme';

/** A titled block on a guide page. */
export function GuideSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} accessibilityRole="header">
        {title}
      </Text>
      {children}
    </View>
  );
}

/** Numbered instructions, one step per row. */
export function NumberedSteps({ steps }: { steps: string[] }) {
  return (
    <View style={styles.list}>
      {steps.map((step, i) => (
        <View key={i} style={styles.item}>
          <View style={styles.number}>
            <Text style={styles.numberText}>{i + 1}</Text>
          </View>
          <Text style={styles.itemText}>{step}</Text>
        </View>
      ))}
    </View>
  );
}

/** Unordered points, e.g. common mistakes. */
export function Bullets({ items }: { items: string[] }) {
  return (
    <View style={styles.list}>
      {items.map((item, i) => (
        <View key={i} style={styles.item}>
          <View style={styles.bulletBox}>
            <View style={styles.bullet} />
          </View>
          <Text style={styles.itemText}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

export function Paragraph({ children }: { children: string }) {
  return <Text style={styles.paragraph}>{children}</Text>;
}

const NUMBER_SIZE = 24;

const styles = StyleSheet.create({
  section: {
    marginTop: 28,
  },
  sectionTitle: {
    ...type.section,
    marginBottom: 12,
  },
  list: {
    gap: 14,
  },
  item: {
    flexDirection: 'row',
    gap: 12,
  },
  number: {
    width: NUMBER_SIZE,
    height: NUMBER_SIZE,
    borderRadius: NUMBER_SIZE / 2,
    backgroundColor: colors.raised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numberText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.text,
  },
  bulletBox: {
    width: NUMBER_SIZE,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bullet: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: colors.faint,
  },
  itemText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 22,
    color: colors.text,
  },
  paragraph: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.muted,
  },
});
