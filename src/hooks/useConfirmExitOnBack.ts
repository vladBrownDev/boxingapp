import { useEffect, useRef } from 'react';
import { Alert, BackHandler } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { useTranslation } from '../i18n/LanguageContext';
import { TranslationKey } from '../i18n/translations';

/**
 * Android back button / back gesture on an active session screen: instead of
 * leaving straight away (easy to trigger by accident mid-round), ask first and
 * run `onExit` — the same path as the screen's Exit button — only on confirm.
 * When `enabled` is false (e.g. the session has finished), back just runs `onExit`.
 * `messageKey` is an optional line under the title (e.g. that progress is saved).
 *
 * Only listens while the screen is focused, so a page pushed on top (e.g. a technique guide
 * opened from the workout) gets the back button for itself.
 *
 * iOS has no equivalent hardware back; its swipe-back is disabled for these
 * screens via `gestureEnabled: false` in App.tsx.
 */
export function useConfirmExitOnBack(
  enabled: boolean,
  onExit: () => void,
  messageKey?: TranslationKey,
) {
  const { t } = useTranslation();
  // Latest callback without re-registering the listener on every render.
  const onExitRef = useRef(onExit);
  onExitRef.current = onExit;

  const isFocused = useIsFocused();

  useEffect(() => {
    if (!isFocused) {
      return;
    }
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!enabled) {
        onExitRef.current();
        return true;
      }
      Alert.alert(t('player.exitConfirmTitle'), messageKey ? t(messageKey) : undefined, [
        { text: t('player.exitConfirmStay'), style: 'cancel' },
        { text: t('player.exitConfirmEnd'), style: 'destructive', onPress: () => onExitRef.current() },
      ]);
      return true;
    });
    return () => subscription.remove();
  }, [enabled, isFocused, messageKey, t]);
}
