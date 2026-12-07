/**
 * Premium setup that has to match what's configured in App Store Connect and the
 * Google Play Console. Change the IDs here if you name the products differently there.
 *
 * Store setup (no server involved):
 * - App Store Connect: one subscription group "Premium" with three auto-renewable
 *   subscriptions using the product IDs below, each with a 7-day free-trial
 *   introductory offer.
 * - Google Play Console: three subscriptions with the same product IDs, each with one
 *   auto-renewing base plan (P1M / P3M / P1Y) and a 7-day free-trial offer for new customers.
 */
export const PREMIUM_PLANS = {
  monthly: 'punchfactory_premium_monthly',
  quarterly: 'punchfactory_premium_quarterly',
  yearly: 'punchfactory_premium_yearly',
} as const;

export type PremiumPlan = keyof typeof PREMIUM_PLANS;

/** Billing period of each plan in months, for comparing prices. */
export const PLAN_MONTHS: Record<PremiumPlan, number> = { monthly: 1, quarterly: 3, yearly: 12 };

export const PREMIUM_SKUS: string[] = Object.values(PREMIUM_PLANS);

/**
 * Built-in programs anyone can run. Every other built-in workout needs Premium.
 * Custom workouts the user already made always stay runnable; creating new ones
 * needs Premium.
 */
export const FREE_WORKOUT_IDS = new Set<string>([
  'workout-beginner-basics',
  'workout-quick-session',
  'workout-body-shot-focus',
  'workout-dynamic-warmup',
  'workout-post-fight-stretch',
]);

/** Apple's standard licence agreement; replace if you write your own Terms of Use. */
export const TERMS_URL = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';

/**
 * Both stores require a privacy policy link on a subscription paywall. Fill this in
 * before submitting; the link is hidden while it's empty.
 */
export const PRIVACY_POLICY_URL = '';
