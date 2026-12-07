import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import HomeIcon from '../media/home.svg';
import WorkoutsIcon from '../media/workouts.svg';
import StatsIcon from '../media/stats.svg';
import MenuIcon from '../media/menu.svg';
import TimerIcon from '../media/timer.svg';
import { TranslationKey } from '../i18n/translations';
import type { TabParamList } from '../navigation/types';
import { useTranslation } from '../i18n/LanguageContext';
import { colors } from '../theme';

export type NavTab = 'home' | 'browse' | 'timer' | 'progress' | 'menu';

/** The screen each tab opens. */
export const TAB_ROUTES: Record<NavTab, keyof TabParamList> = {
  home: 'Dashboard',
  browse: 'WorkoutList',
  timer: 'Timer',
  progress: 'Stats',
  menu: 'Menu',
};

/** Which tab a tab screen belongs to (the reverse of TAB_ROUTES). */
export const ROUTE_TABS = Object.fromEntries(
  Object.entries(TAB_ROUTES).map(([tab, route]) => [route, tab]),
) as Record<keyof TabParamList, NavTab>;

// The active tab is marked by brightness alone; red stays on training data.
const ACTIVE_COLOR = colors.text;
const INACTIVE_COLOR = colors.faint;

const TABS: { key: NavTab; labelKey: TranslationKey; Icon: React.FC<{ width: number; height: number; color: string }> }[] = [
  { key: 'home',     labelKey: 'nav.home',     Icon: HomeIcon },
  { key: 'browse',   labelKey: 'nav.browse',   Icon: WorkoutsIcon },
  { key: 'timer',    labelKey: 'nav.timer',    Icon: TimerIcon },
  { key: 'progress', labelKey: 'nav.progress', Icon: StatsIcon },
  { key: 'menu',     labelKey: 'nav.menu',     Icon: MenuIcon },
];

interface Props {
  active: NavTab;
  onPress: (tab: NavTab) => void;
}

export default function BottomNav({ active, onPress }: Props) {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom || 12 }]}>
      <View style={styles.border} />
      <View style={styles.row}>
        {TABS.map(({ key, labelKey, Icon }) => {
          const isActive = key === active;
          return (
            <TouchableOpacity
              key={key}
              style={styles.tab}
              onPress={() => onPress(key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              activeOpacity={0.7}>
              <Icon width={22} height={22} color={isActive ? ACTIVE_COLOR : INACTIVE_COLOR} />
              <Text
                style={[styles.label, isActive && styles.labelActive]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.8}>
                {t(labelKey)}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.sunken,
  },
  border: {
    height: 1,
    backgroundColor: colors.rule,
  },
  row: {
    flexDirection: 'row',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 4,
    paddingHorizontal: 2,
    gap: 3,
  },
  label: {
    fontSize: 12,
    color: INACTIVE_COLOR,
    fontWeight: '500',
  },
  labelActive: {
    color: ACTIVE_COLOR,
  },
});
