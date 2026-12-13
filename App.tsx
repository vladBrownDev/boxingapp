import React from 'react';
import { StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { BottomTabBarProps, createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import DashboardScreen from './src/screens/DashboardScreen';
import MenuScreen from './src/screens/MenuScreen';
import SplashScreen from './src/screens/SplashScreen';
import StanceScreen from './src/screens/StanceScreen';
import StatsScreen from './src/screens/StatsScreen';
import TimerRunScreen from './src/screens/TimerRunScreen';
import TimerScreen from './src/screens/TimerScreen';
import TrainingScheduleScreen from './src/screens/TrainingScheduleScreen';
import WelcomeScreen from './src/screens/WelcomeScreen';
import WorkoutEditorScreen from './src/screens/WorkoutEditorScreen';
import WorkoutListScreen from './src/screens/WorkoutListScreen';
import WorkoutPlayerScreen from './src/screens/WorkoutPlayerScreen';
import WorkoutSetupScreen from './src/screens/WorkoutSetupScreen';
import { LanguageProvider } from './src/i18n/LanguageContext';
import NotificationSync from './src/notifications/NotificationSync';
import { PremiumProvider } from './src/premium/PremiumContext';
import PaywallScreen from './src/screens/PaywallScreen';
import GuideScreen from './src/screens/GuideScreen';
import PunchGuideScreen from './src/screens/PunchGuideScreen';
import ExerciseGuideScreen from './src/screens/ExerciseGuideScreen';
import { StanceProvider } from './src/stance/StanceContext';
import BottomNav, { ROUTE_TABS, TAB_ROUTES } from './src/components/BottomNav';
import { RootStackParamList, TabParamList } from './src/navigation/types';
import { colors } from './src/theme';

const Stack = createNativeStackNavigator<RootStackParamList>();

/** Workout player / timer run: no iOS swipe-back mid-round, so a stray swipe can't end
 * the session (or drop the unsaved workout record). Leave via the Exit button; the
 * Android back button asks first (see useConfirmExitOnBack). */
const ACTIVE_SESSION_OPTIONS = { gestureEnabled: false, fullScreenGestureEnabled: false };

const Tab = createBottomTabNavigator<TabParamList>();

function renderTabBar({ state, navigation }: BottomTabBarProps) {
  return (
    <BottomNav
      active={ROUTE_TABS[state.routes[state.index].name as keyof TabParamList]}
      onPress={tab => navigation.navigate(TAB_ROUTES[tab])}
    />
  );
}

/** The five tab screens share one bottom bar that stays put while they switch. */
function Tabs() {
  return (
    <Tab.Navigator
      initialRouteName="Dashboard"
      backBehavior="initialRoute"
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.ground } }}
      tabBar={renderTabBar}>
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="WorkoutList" component={WorkoutListScreen} />
      <Tab.Screen name="Timer" component={TimerScreen} />
      <Tab.Screen name="Stats" component={StatsScreen} />
      <Tab.Screen name="Menu" component={MenuScreen} />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <LanguageProvider>
        <StanceProvider>
        <PremiumProvider>
        <NotificationSync />
        <StatusBar barStyle="light-content" backgroundColor="#141416" />
        <NavigationContainer>
          <Stack.Navigator
            initialRouteName="Splash"
            screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Splash" component={SplashScreen} />
            <Stack.Screen name="Stance" component={StanceScreen} />
            <Stack.Screen name="Welcome" component={WelcomeScreen} />
            <Stack.Screen name="TrainingSchedule" component={TrainingScheduleScreen} />
            <Stack.Screen name="Tabs" component={Tabs} />
            <Stack.Screen name="WorkoutSetup" component={WorkoutSetupScreen} />
            <Stack.Screen name="WorkoutEditor" component={WorkoutEditorScreen} />
            <Stack.Screen name="WorkoutPlayer" component={WorkoutPlayerScreen} options={ACTIVE_SESSION_OPTIONS} />
            <Stack.Screen name="TimerRun" component={TimerRunScreen} options={ACTIVE_SESSION_OPTIONS} />
            <Stack.Screen name="Paywall" component={PaywallScreen} options={{ presentation: 'modal' }} />
            <Stack.Screen name="Guide" component={GuideScreen} />
            <Stack.Screen name="PunchGuide" component={PunchGuideScreen} />
            <Stack.Screen name="ExerciseGuide" component={ExerciseGuideScreen} />
          </Stack.Navigator>
        </NavigationContainer>
        </PremiumProvider>
        </StanceProvider>
      </LanguageProvider>
    </SafeAreaProvider>
  );
}
