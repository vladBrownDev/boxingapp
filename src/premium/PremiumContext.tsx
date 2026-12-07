import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  deepLinkToSubscriptions,
  ErrorCode,
  fetchProducts,
  finishTransaction,
  getActiveSubscriptions,
  initConnection,
  isEligibleForIntroOfferIOS,
  ProductSubscription,
  ProductSubscriptionIOS,
  purchaseErrorListener,
  purchaseUpdatedListener,
  requestPurchase,
  restorePurchases,
  SubscriptionOffer,
} from 'react-native-iap';
import { Workout } from '../data/workouts';
import { FREE_WORKOUT_IDS, PREMIUM_PLANS, PREMIUM_SKUS, PremiumPlan } from './config';

/**
 * Premium without a server: the stores bill and renew the subscriptions, and the app
 * asks the store on the device whether one is active (StoreKit 2 on iOS, Play Billing
 * on Android). Both drop expired and refunded subscriptions from that answer, so
 * Premium turns itself off. The last answer is cached so the app starts unlocked
 * offline; it's re-checked on launch and every time the app comes to the foreground.
 */

const CACHE_KEY = '@punchfactory/premium_active';

export interface PlanOffer {
  plan: PremiumPlan;
  /** Store-formatted regular price, e.g. "$4.99". */
  displayPrice: string;
  price: number | null;
  /** Length of the free trial this user can still get, or null if none / already used. */
  trialDays: number | null;
}

type PurchaseStatus = 'idle' | 'purchasing' | 'pending' | 'restoring';

interface PremiumContextValue {
  isPremium: boolean;
  /** Products as the store returned them; empty until loaded (or if the store isn't set up). */
  offers: Partial<Record<PremiumPlan, PlanOffer>>;
  productsLoaded: boolean;
  status: PurchaseStatus;
  /** Last purchase/restore error message (cancelling isn't an error). */
  error: string | null;
  buy: (plan: PremiumPlan) => Promise<void>;
  /** Resolves to whether Premium is active afterwards. */
  restore: () => Promise<boolean>;
  manageSubscription: () => Promise<void>;
  /** Development builds only: pretend Premium is on, to try the unlocked app without a store. */
  setDevOverride: (on: boolean) => void;
  devOverride: boolean;
}

const PremiumContext = createContext<PremiumContextValue | undefined>(undefined);

function periodToDays(offer: SubscriptionOffer): number | null {
  const period = offer.period;
  if (!period) {
    return null;
  }
  const count = (offer.periodCount ?? 1) * period.value;
  switch (period.unit) {
    case 'day':
      return count;
    case 'week':
      return count * 7;
    case 'month':
      return count * 30;
    default:
      return null;
  }
}

function findTrialOffer(product: ProductSubscription): SubscriptionOffer | undefined {
  return product.subscriptionOffers?.find(o => o.paymentMode === 'free-trial');
}

/** Android needs an offer token for every subscription purchase: the free-trial offer
 * when the user still qualifies (Google only returns offers they're eligible for),
 * otherwise the plain base plan. */
function androidOfferToken(product: ProductSubscription): string | undefined {
  const offers = product.subscriptionOffers ?? [];
  const chosen = findTrialOffer(product) ?? offers.find(o => o.paymentMode !== 'free-trial') ?? offers[0];
  return chosen?.offerTokenAndroid ?? undefined;
}

function planForSku(sku: string): PremiumPlan | undefined {
  return (Object.keys(PREMIUM_PLANS) as PremiumPlan[]).find(plan => PREMIUM_PLANS[plan] === sku);
}

async function checkActive(): Promise<boolean> {
  const active = await getActiveSubscriptions(PREMIUM_SKUS);
  return active.some(sub => sub.isActive && PREMIUM_SKUS.includes(sub.productId));
}

export function PremiumProvider({ children }: { children: React.ReactNode }) {
  const [storeActive, setStoreActive] = useState(false);
  const [devOverride, setDevOverrideState] = useState(false);
  const [products, setProducts] = useState<ProductSubscription[]>([]);
  const [trialEligibleIOS, setTrialEligibleIOS] = useState(true);
  const [productsLoaded, setProductsLoaded] = useState(false);
  const [status, setStatus] = useState<PurchaseStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const connectedRef = useRef(false);

  const applyActive = useCallback((active: boolean) => {
    setStoreActive(active);
    AsyncStorage.setItem(CACHE_KEY, active ? '1' : '0').catch(() => {});
  }, []);

  const refresh = useCallback(async () => {
    if (!connectedRef.current) {
      return;
    }
    try {
      applyActive(await checkActive());
    } catch {
      // Store unreachable (offline etc.): keep the cached answer.
    }
  }, [applyActive]);

  useEffect(() => {
    AsyncStorage.getItem(CACHE_KEY)
      .then(cached => {
        if (cached === '1') {
          setStoreActive(true);
        }
      })
      .catch(() => {});

    const updateSub = purchaseUpdatedListener(async purchase => {
      if (!PREMIUM_SKUS.includes(purchase.productId)) {
        return;
      }
      if (purchase.purchaseState === 'pending') {
        // E.g. cash payment or "ask to buy": unlock once it actually goes through.
        setStatus('pending');
        return;
      }
      try {
        // Acknowledges on Android (otherwise Google refunds it after 3 days) and
        // removes it from the StoreKit queue on iOS.
        await finishTransaction({ purchase, isConsumable: false });
      } catch {
        // Retried automatically: unfinished transactions are re-delivered on next launch.
      }
      applyActive(true);
      setStatus('idle');
      refresh();
    });

    const errorSub = purchaseErrorListener(purchaseError => {
      setStatus('idle');
      if (purchaseError.code !== ErrorCode.UserCancelled) {
        setError(purchaseError.message);
      }
    });

    let cancelled = false;
    (async () => {
      try {
        connectedRef.current = await initConnection();
      } catch {
        connectedRef.current = false;
      }
      if (!connectedRef.current || cancelled) {
        setProductsLoaded(true);
        return;
      }
      await refresh();
      try {
        const result = (await fetchProducts({ skus: PREMIUM_SKUS, type: 'subs' })) ?? [];
        const subs = result.filter((p): p is ProductSubscription => p.type === 'subs');
        if (cancelled) {
          return;
        }
        setProducts(subs);
        const groupId = subs.find(
          (p): p is ProductSubscriptionIOS => p.platform === 'ios' && !!p.subscriptionGroupIdIOS,
        )?.subscriptionGroupIdIOS;
        if (Platform.OS === 'ios' && groupId) {
          setTrialEligibleIOS(await isEligibleForIntroOfferIOS(groupId).catch(() => true));
        }
      } catch {
        // Products not set up in the store yet: the paywall shows prices as unavailable.
      } finally {
        if (!cancelled) {
          setProductsLoaded(true);
        }
      }
    })();

    // Re-check when the app comes back, e.g. after cancelling in the store's settings.
    const appStateSub = AppState.addEventListener('change', state => {
      if (state === 'active') {
        refresh();
      }
    });

    return () => {
      cancelled = true;
      updateSub.remove();
      errorSub.remove();
      appStateSub.remove();
    };
  }, [applyActive, refresh]);

  const offers = useMemo(() => {
    const result: Partial<Record<PremiumPlan, PlanOffer>> = {};
    for (const product of products) {
      const plan = planForSku(product.id);
      if (!plan) {
        continue;
      }
      const trial = findTrialOffer(product);
      const trialAvailable = trial && (product.platform === 'android' || trialEligibleIOS);
      result[plan] = {
        plan,
        displayPrice: product.displayPrice,
        price: product.price ?? null,
        trialDays: trialAvailable ? periodToDays(trial) : null,
      };
    }
    return result;
  }, [products, trialEligibleIOS]);

  const buy = useCallback(
    async (plan: PremiumPlan) => {
      const sku = PREMIUM_PLANS[plan];
      const product = products.find(p => p.id === sku);
      if (!product) {
        return;
      }
      setError(null);
      setStatus('purchasing');
      try {
        const offerToken = product.platform === 'android' ? androidOfferToken(product) : undefined;
        await requestPurchase({
          type: 'subs',
          request: {
            apple: { sku },
            google: {
              skus: [sku],
              subscriptionOffers: offerToken ? [{ sku, offerToken }] : undefined,
            },
          },
        });
        // The outcome arrives in purchaseUpdatedListener / purchaseErrorListener.
      } catch (e) {
        setStatus('idle');
        setError(e instanceof Error ? e.message : String(e));
      }
    },
    [products],
  );

  const restore = useCallback(async () => {
    setError(null);
    setStatus('restoring');
    try {
      await restorePurchases();
      const active = await checkActive();
      applyActive(active);
      return active;
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      return false;
    } finally {
      setStatus('idle');
    }
  }, [applyActive]);

  const manageSubscription = useCallback(async () => {
    try {
      await deepLinkToSubscriptions({ skuAndroid: PREMIUM_PLANS.monthly });
    } catch {
      // Nothing to open (e.g. store unavailable).
    }
  }, []);

  const setDevOverride = useCallback((on: boolean) => {
    if (__DEV__) {
      setDevOverrideState(on);
    }
  }, []);

  const value = useMemo(
    () => ({
      isPremium: storeActive || (__DEV__ && devOverride),
      offers,
      productsLoaded,
      status,
      error,
      buy,
      restore,
      manageSubscription,
      setDevOverride,
      devOverride,
    }),
    [storeActive, devOverride, offers, productsLoaded, status, error, buy, restore, manageSubscription, setDevOverride],
  );

  return <PremiumContext.Provider value={value}>{children}</PremiumContext.Provider>;
}

export function usePremium(): PremiumContextValue {
  const ctx = useContext(PremiumContext);
  if (!ctx) {
    throw new Error('usePremium must be used within a PremiumProvider');
  }
  return ctx;
}

/** Built-in workouts outside the free set need Premium; the user's own never do. */
export function isWorkoutLocked(workout: Workout, isPremium: boolean): boolean {
  return !isPremium && !workout.isCustom && !FREE_WORKOUT_IDS.has(workout.id);
}
