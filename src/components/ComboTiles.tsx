import React, { useState } from 'react';
import { LayoutChangeEvent, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { describeMove, getStepPunch, PUNCH_BY_CODE, PunchCode } from '../data/punchNotation';
import { TFunction, useTranslation } from '../i18n/LanguageContext';
import { TranslationKey } from '../i18n/translations';
import { colors, radius } from '../theme';
import PunchIllustration from './PunchIllustration';

/** Space between tiles. */
const GAP = 8;
/** Padding inside a tile, around the art. */
const PAD = 8;
/** Space between the art and the label. */
const LABEL_GAP = 6;
/** Room for two lines of label under the art. */
const LABEL_HEIGHT = 34;
/** Tiles never grow past this, even for a two-punch combo on a tablet. */
const MAX_ART = 140;
/** Below this the full name ("Left Head Jab") no longer fits; switch to "Jab" + "body". */
const FULL_LABEL_MIN_ART = 88;
/** Below this a thumbnail is unreadable; show the combo as a numbered text list instead. */
const MIN_ART = 48;

/** A step's short name: the punch type ("Jab"), or the defence's name, joined for "+" steps. */
export function shortStepLabel(t: TFunction, step: string): { main: string; isBody: boolean } {
  const parts = step.split('+');
  const main = parts
    .map(code => {
      const punch = PUNCH_BY_CODE[code as PunchCode];
      return punch ? t(`guide.type.${punch.type}` as TranslationKey) : describeMove(t, code);
    })
    .join(' + ');
  return { main, isBody: getStepPunch(step)?.target === 'body' };
}

/** The whole combo as one line of short names: "Jab · Cross · Hook (body)". */
export function comboLine(t: TFunction, steps: string[]): string {
  return steps
    .map(step => {
      const { main, isBody } = shortStepLabel(t, step);
      return isBody ? `${main} (${t('player.bodyShort')})` : main;
    })
    .join(' · ');
}

interface Fit {
  cols: number;
  art: number;
}

/**
 * Extra rows break the combo's left-to-right reading order, so a layout with fewer rows wins
 * unless the one with more rows gives clearly bigger tiles (by more than this factor).
 */
const FEWER_ROWS_PREFERENCE = 0.85;

/** The column count that gives the largest art while every tile still fits in width × height. */
export function fitTiles(count: number, width: number, height: number): Fit {
  const options: Fit[] = [];
  for (let cols = 1; cols <= count; cols++) {
    const rows = Math.ceil(count / cols);
    const artFromWidth = (width - GAP * (cols - 1)) / cols - PAD * 2;
    const artFromHeight = (height - GAP * (rows - 1)) / rows - PAD * 2 - LABEL_GAP - LABEL_HEIGHT;
    options.push({ cols, art: Math.max(0, Math.floor(Math.min(artFromWidth, artFromHeight, MAX_ART))) });
  }
  const largest = Math.max(...options.map(o => o.art));
  const rowsOf = (o: Fit) => Math.ceil(count / o.cols);
  // Among layouts whose tiles are nearly as large as the largest: fewest rows, then the
  // biggest tiles for that row count (so 4 steps go 2×2 rather than 3 + 1).
  return options
    .filter(o => o.art >= largest * FEWER_ROWS_PREFERENCE)
    .reduce((best, o) =>
      rowsOf(o) < rowsOf(best) || (rowsOf(o) === rowsOf(best) && o.art > best.art) ? o : best,
    );
}

interface Props {
  /** The combo's steps, already in the user's own stance. */
  steps: string[];
  /** Whether tapping a punch opens its guide page (off mid-round, so a stray glove can't). */
  interactive: boolean;
  onOpenGuide: (code: PunchCode) => void;
}

/**
 * The combo's steps as tiles sized to fill the space they're given, so any length of combo
 * (2 to 10 steps) fits between the timer and the controls without spilling under them.
 * Large tiles show the full name, smaller ones the short name, and if even that would be
 * too small to read, the combo becomes a numbered list of names.
 */
export default function ComboTiles({ steps, interactive, onOpenGuide }: Props) {
  const { t } = useTranslation();
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);

  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setSize(prev => (prev && prev.width === width && prev.height === height ? prev : { width, height }));
  };

  const fit = size ? fitTiles(steps.length, size.width, size.height) : null;
  const mode = !fit ? null : fit.art >= FULL_LABEL_MIN_ART ? 'full' : fit.art >= MIN_ART ? 'short' : 'list';

  const renderStep = (step: string, index: number) => {
    const punch = getStepPunch(step);
    const tappable = interactive && punch !== undefined;
    const short = shortStepLabel(t, step);
    const onPress = punch ? () => onOpenGuide(punch.code) : undefined;
    const a11yLabel = `${index + 1}. ${describeMove(t, step)}`;

    if (mode === 'list') {
      return (
        <TouchableOpacity
          key={`${step}-${index}`}
          style={styles.listItem}
          activeOpacity={0.8}
          disabled={!tappable}
          onPress={onPress}
          accessibilityRole={tappable ? 'button' : 'text'}
          accessibilityLabel={a11yLabel}>
          <Text style={styles.listNumber}>{index + 1}</Text>
          <Text style={styles.listText}>
            {short.main}
            {short.isBody && <Text style={styles.bodyText}> {t('player.bodyShort')}</Text>}
          </Text>
          {tappable && <GuideMark inline />}
        </TouchableOpacity>
      );
    }

    const art = fit!.art;
    return (
      <TouchableOpacity
        key={`${step}-${index}`}
        style={[styles.tile, { width: art + PAD * 2 }]}
        activeOpacity={0.8}
        disabled={!tappable}
        onPress={onPress}
        accessibilityRole={tappable ? 'button' : 'text'}
        accessibilityLabel={a11yLabel}>
        {punch ? (
          <PunchIllustration punch={punch} size={art} />
        ) : (
          <View style={[styles.artEmpty, { width: art, height: art }]} />
        )}
        <View style={styles.label}>
          {mode === 'full' ? (
            <Text style={styles.labelText} numberOfLines={2}>
              {describeMove(t, step)}
            </Text>
          ) : (
            <>
              <Text style={styles.labelText} numberOfLines={1}>
                {short.main}
              </Text>
              {short.isBody && (
                <Text style={styles.bodyText} numberOfLines={1}>
                  {t('player.bodyShort')}
                </Text>
              )}
            </>
          )}
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{index + 1}</Text>
        </View>
        {tappable && <GuideMark />}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.area} onLayout={onLayout}>
      {fit && (
        <View
          style={[
            styles.grid,
            mode !== 'list' && { width: fit.cols * (fit.art + PAD * 2) + (fit.cols - 1) * GAP },
          ]}>
          {steps.map(renderStep)}
        </View>
      )}
    </View>
  );
}

/** The "?" that marks a tile as opening the technique guide. */
function GuideMark({ inline = false }: { inline?: boolean }) {
  return (
    <View style={[styles.guideMark, inline && styles.guideMarkInline]}>
      <Text style={styles.guideMarkText}>?</Text>
    </View>
  );
}

const BADGE = 22;

const styles = StyleSheet.create({
  area: {
    flex: 1,
    alignItems: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: GAP,
  },
  tile: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.control,
    padding: PAD,
    gap: LABEL_GAP,
  },
  artEmpty: {
    borderRadius: radius.control,
    backgroundColor: colors.raised,
  },
  label: {
    height: LABEL_HEIGHT,
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
  },
  labelText: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 17,
    color: colors.text,
    textAlign: 'center',
  },
  bodyText: {
    fontSize: 12,
    lineHeight: 16,
    color: colors.muted,
    fontWeight: '500',
  },
  // Step order within the combo: data, not decoration, so it stays neutral.
  badge: {
    position: 'absolute',
    top: 4,
    left: 4,
    width: BADGE,
    height: BADGE,
    borderRadius: BADGE / 2,
    backgroundColor: colors.raised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.text,
  },
  guideMark: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: BADGE,
    height: BADGE,
    borderRadius: BADGE / 2,
    backgroundColor: colors.muted,
    alignItems: 'center',
    justifyContent: 'center',
    // Present enough to notice at rest, quiet enough not to compete with the punch art.
    opacity: 1,
  },
  guideMarkInline: {
    position: 'relative',
    top: 0,
    right: 0,
  },
  guideMarkText: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.inverseText,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface,
    borderRadius: radius.control,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  listNumber: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.muted,
  },
  listText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
});
