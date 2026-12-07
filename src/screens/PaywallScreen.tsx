import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from '../i18n/LanguageContext';
import { TranslationKey } from '../i18n/translations';
import { RootStackParamList } from '../navigation/types';
import { PLAN_MONTHS, PremiumPlan, PRIVACY_POLICY_URL, TERMS_URL } from '../premium/config';
import { PlanOffer, usePremium } from '../premium/PremiumContext';
import { colors, radius } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Paywall'>;

const BENEFITS: { title: TranslationKey; description: TranslationKey }[] = [
  { title: 'premium.benefitWorkouts', description: 'premium.benefitWorkoutsDesc' },
  { title: 'premium.benefitCustom', description: 'premium.benefitCustomDesc' },
  { title: 'premium.benefitNoAds', description: 'premium.benefitNoAdsDesc' },
];

const PLAN_ORDER: PremiumPlan[] = ['yearly', 'quarterly', 'monthly'];

const PLAN_LABELS: Record<PremiumPlan, { name: TranslationKey; price: TranslationKey; period: TranslationKey }> = {
  monthly: { name: 'premium.planMonthly', price: 'premium.perMonth', period: 'premium.periodMonth' },
  quarterly: { name: 'premium.planQuarterly', price: 'premium.perQuarter', period: 'premium.periodQuarter' },
  yearly: { name: 'premium.planYearly', price: 'premium.perYear', period: 'premium.periodYear' },
};

const STORE_NAME = Platform.OS === 'ios' ? 'App Store' : 'Google Play';

/** How much cheaper a longer plan is than paying monthly for the same stretch. */
function savingsPercent(offers: Partial<Record<PremiumPlan, PlanOffer>>, plan: PremiumPlan): number | null {
  const monthly = offers.monthly?.price;
  const price = offers[plan]?.price;
  if (plan === 'monthly' || !monthly || !price) {
    return null;
  }
  const percent = Math.round((1 - price / (monthly * PLAN_MONTHS[plan])) * 100);
  return percent > 0 ? percent : null;
}

function CheckIcon() {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24">
      <Path
        d="M5 12.5l4.5 4.5L19 7.5"
        fill="none"
        stroke={colors.text}
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export default function PaywallScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { isPremium, offers, productsLoaded, status, error, buy, restore, devOverride, setDevOverride } =
    usePremium();
  const [selected, setSelected] = useState<PremiumPlan>('yearly');

  // Purchase or restore went through (or Premium was already on): nothing left to sell.
  useEffect(() => {
    if (isPremium) {
      navigation.goBack();
    }
  }, [isPremium, navigation]);

  const selectedOffer = offers[selected];
  const hasOffers = Object.keys(offers).length > 0;
  const busy = status === 'purchasing' || status === 'restoring';

  const handleRestore = async () => {
    const active = await restore();
    if (!active) {
      Alert.alert(t('premium.restoreNoneTitle'), t('premium.restoreNone'));
    }
  };

  const ctaLabel = selectedOffer?.trialDays
    ? t('premium.startTrial', { days: selectedOffer.trialDays })
    : t('premium.subscribe');

  const period = t(PLAN_LABELS[selected].period);
  const disclosure = selectedOffer
    ? selectedOffer.trialDays
      ? t('premium.disclosureTrial', {
          days: selectedOffer.trialDays,
          price: selectedOffer.displayPrice,
          period,
          store: STORE_NAME,
        })
      : t('premium.disclosure', { price: selectedOffer.displayPrice, period, store: STORE_NAME })
    : null;

  return (
    <View style={styles.container}>
      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          onPress={navigation.goBack}
          accessibilityRole="button"
          accessibilityLabel={t('premium.close')}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <Text style={styles.closeText}>✕</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.headline} accessibilityRole="header">
          {t('premium.title')}
        </Text>
        <Text style={styles.subtitle}>{t('premium.subtitle')}</Text>

        <View style={styles.benefits}>
          {BENEFITS.map(benefit => (
            <View key={benefit.title} style={styles.benefit}>
              <View style={styles.benefitIcon}>
                <CheckIcon />
              </View>
              <View style={styles.benefitText}>
                <Text style={styles.benefitTitle}>{t(benefit.title)}</Text>
                <Text style={styles.benefitDescription}>{t(benefit.description)}</Text>
              </View>
            </View>
          ))}
        </View>

        {!productsLoaded ? (
          <ActivityIndicator color={colors.muted} style={styles.loading} />
        ) : !hasOffers ? (
          <Text style={styles.unavailable}>{t('premium.unavailable')}</Text>
        ) : (
          <View style={styles.plans}>
            {PLAN_ORDER.map(plan => {
              const offer = offers[plan];
              if (!offer) {
                return null;
              }
              const isSelected = plan === selected;
              const savings = savingsPercent(offers, plan);
              return (
                <TouchableOpacity
                  key={plan}
                  style={[styles.plan, isSelected && styles.planActive]}
                  activeOpacity={0.85}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: isSelected }}
                  onPress={() => setSelected(plan)}>
                  <View style={[styles.radio, isSelected && styles.radioActive]}>
                    {isSelected && <View style={styles.radioDot} />}
                  </View>
                  <View style={styles.planInfo}>
                    <View style={styles.planTitleRow}>
                      <Text style={styles.planTitle}>
                        {t(PLAN_LABELS[plan].name)}
                      </Text>
                      {savings !== null && (
                        <View style={styles.saveChip}>
                          <Text style={styles.saveChipText}>{t('premium.save', { percent: savings })}</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.planPrice}>
                      {t(PLAN_LABELS[plan].price, { price: offer.displayPrice })}
                    </Text>
                    {offer.trialDays !== null && (
                      <Text style={styles.planTrial}>{t('premium.trialBadge', { days: offer.trialDays })}</Text>
                    )}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {status === 'pending' && <Text style={styles.notice}>{t('premium.pending')}</Text>}
        {error && (
          <Text style={styles.errorText}>
            {t('premium.errorTitle')}: {error}
          </Text>
        )}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <TouchableOpacity
          style={[styles.ctaButton, (!selectedOffer || busy) && styles.ctaDisabled]}
          activeOpacity={0.85}
          disabled={!selectedOffer || busy}
          onPress={() => buy(selected)}>
          {status === 'purchasing' ? (
            <ActivityIndicator color={colors.text} />
          ) : (
            <Text style={styles.ctaText}>{ctaLabel}</Text>
          )}
        </TouchableOpacity>

        {disclosure && <Text style={styles.disclosure}>{disclosure}</Text>}

        <View style={styles.links}>
          <TouchableOpacity onPress={handleRestore} disabled={busy}>
            <Text style={styles.linkText}>{t('premium.restore')}</Text>
          </TouchableOpacity>
          <Text style={styles.linkDot}>·</Text>
          <TouchableOpacity onPress={() => Linking.openURL(TERMS_URL)}>
            <Text style={styles.linkText}>{t('premium.terms')}</Text>
          </TouchableOpacity>
          {PRIVACY_POLICY_URL !== '' && (
            <>
              <Text style={styles.linkDot}>·</Text>
              <TouchableOpacity onPress={() => Linking.openURL(PRIVACY_POLICY_URL)}>
                <Text style={styles.linkText}>{t('premium.privacy')}</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        {__DEV__ && (
          <TouchableOpacity onPress={() => setDevOverride(!devOverride)} style={styles.devToggle}>
            <Text style={styles.devToggleText}>
              DEV: {devOverride ? 'stop simulating' : 'simulate'} Premium
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.ground,
  },
  topBar: {
    paddingHorizontal: 20,
    alignItems: 'flex-end',
  },
  closeText: {
    fontSize: 20,
    color: colors.muted,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 16,
  },
  headline: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.3,
    color: colors.text,
    lineHeight: 36,
  },
  subtitle: {
    fontSize: 15,
    color: colors.faint,
    lineHeight: 22,
    marginTop: 6,
  },
  benefits: {
    gap: 16,
    marginTop: 28,
    marginBottom: 28,
  },
  benefit: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'flex-start',
  },
  benefitIcon: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.raised,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  benefitText: {
    flex: 1,
    gap: 2,
  },
  benefitTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  benefitDescription: {
    fontSize: 14,
    color: colors.muted,
    lineHeight: 20,
  },
  loading: {
    marginVertical: 32,
  },
  unavailable: {
    fontSize: 14,
    color: colors.muted,
    lineHeight: 20,
    textAlign: 'center',
    marginVertical: 24,
  },
  plans: {
    gap: 12,
  },
  // Selection by brightness (lighter surface + white ring), as on the stance screen.
  plan: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 2,
    borderColor: colors.surface,
    padding: 16,
  },
  planActive: {
    backgroundColor: colors.raised,
    borderColor: colors.inverse,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.faint,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  radioActive: {
    borderColor: colors.inverse,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.inverse,
  },
  planInfo: {
    flex: 1,
    gap: 3,
  },
  planTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  planTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.text,
  },
  saveChip: {
    backgroundColor: colors.inverse,
    borderRadius: radius.chip,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  saveChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.inverseText,
  },
  planPrice: {
    fontSize: 15,
    color: colors.text,
    fontVariant: ['tabular-nums'],
  },
  planTrial: {
    fontSize: 13,
    color: colors.muted,
  },
  notice: {
    fontSize: 14,
    color: colors.muted,
    lineHeight: 20,
    marginTop: 16,
  },
  errorText: {
    fontSize: 14,
    color: colors.redText,
    lineHeight: 20,
    marginTop: 16,
  },
  footer: {
    paddingHorizontal: 24,
    paddingTop: 12,
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: colors.rule,
  },
  // The one "start" action on the screen: red, like Start workout.
  ctaButton: {
    backgroundColor: colors.red,
    borderRadius: radius.card,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaDisabled: {
    opacity: 0.5,
  },
  ctaText: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
  disclosure: {
    fontSize: 12,
    color: colors.faint,
    lineHeight: 17,
    textAlign: 'center',
  },
  links: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  linkText: {
    fontSize: 13,
    color: colors.muted,
    fontWeight: '500',
  },
  linkDot: {
    fontSize: 13,
    color: colors.faint,
  },
  devToggle: {
    alignSelf: 'center',
    paddingVertical: 4,
  },
  devToggleText: {
    fontSize: 12,
    color: colors.faint,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
});
