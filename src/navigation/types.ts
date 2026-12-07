import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RoundTimerConfig } from '../data/roundTimer';
import { Workout } from '../data/workouts';
import { WorkoutRunConfig } from '../screens/WorkoutSetupScreen';

/** The screens behind the bottom bar. They switch in place; the bar never moves. */
export type TabParamList = {
  Dashboard: undefined;
  WorkoutList: undefined;
  Timer: undefined;
  Stats: undefined;
  Menu: undefined;
};

/** Full-screen pages pushed over the tabs (the bottom bar is hidden on these). */
export type RootStackParamList = {
  Splash: undefined;
  Welcome: undefined;
  /** First-run stance question; continues to `next` afterwards. */
  Stance: { next: 'Welcome' | 'TrainingSchedule' | 'Tabs' };
  TrainingSchedule: undefined;
  Tabs: NavigatorScreenParams<TabParamList> | undefined;
  WorkoutSetup: { workout: Workout };
  /** No workout = create a new one; with a custom workout = edit it. */
  WorkoutEditor: { workout?: Workout } | undefined;
  WorkoutPlayer: { workout: Workout; config: WorkoutRunConfig };
  TimerRun: { config: RoundTimerConfig };
  /** Premium subscription offer, shown as a modal over whatever opened it. */
  Paywall: undefined;
};

/** Props for a tab screen: it can switch tabs and also push root-stack pages. */
export type TabScreenProps<T extends keyof TabParamList> = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, T>,
  NativeStackScreenProps<RootStackParamList>
>;
