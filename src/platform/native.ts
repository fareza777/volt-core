import { Capacitor } from '@capacitor/core';
import { SafeArea, SystemBarsStyle } from '@capacitor-community/safe-area';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Share } from '@capacitor/share';
import {
  AdMob,
  AdmobConsentStatus,
  BannerAdPosition,
  BannerAdSize,
  MaxAdContentRating,
} from '@capacitor-community/admob';

const env = import.meta.env as Record<string, string | undefined>;

export const APP_ID = env.VITE_APP_ID ?? 'com.f7developer.voltcore';
export const PLAY_URL = `https://play.google.com/store/apps/details?id=${APP_ID}`;
export const REMOVE_ADS_PRODUCT = env.VITE_IAP_REMOVE_ADS_PRODUCT ?? 'remove_ads';

const TEST_APP_ID = 'ca-app-pub-3940256099942544~3347511713';
const TEST_BANNER = 'ca-app-pub-3940256099942544/6300978111';
const TEST_INTERSTITIAL = 'ca-app-pub-3940256099942544/1033173712';
const TEST_REWARDED = 'ca-app-pub-3940256099942544/5224354917';

const adIds = {
  banner: env.VITE_ADMOB_BANNER_ID ?? TEST_BANNER,
  interstitial: env.VITE_ADMOB_INTERSTITIAL_ID ?? TEST_INTERSTITIAL,
  rewarded: env.VITE_ADMOB_REWARDED_ID ?? TEST_REWARDED,
};

export const isNativePlatform = Capacitor.isNativePlatform();
export const usingTestAds = !env.VITE_ADMOB_APP_ID || env.VITE_ADMOB_APP_ID === TEST_APP_ID;

let adsInitialized = false;
let bannerVisible = false;
let interstitialReady = false;
let rewardedReady = false;
let lastInterstitialAt = -Infinity;
let billingReady = false;
let purchased = false;

const PURCHASE_KEY = 'voltcore.removeAds';

export function isRemoveAdsOwned(): boolean {
  if (purchased) return true;
  try {
    return localStorage.getItem(PURCHASE_KEY) === '1';
  } catch {
    return false;
  }
}

function setOwned() {
  purchased = true;
  try {
    localStorage.setItem(PURCHASE_KEY, '1');
  } catch {
    // Ignore storage quota errors.
  }
}

async function requestConsent(): Promise<boolean> {
  let info = await AdMob.requestConsentInfo();
  if (info.isConsentFormAvailable && info.status === AdmobConsentStatus.REQUIRED) {
    info = await AdMob.showConsentForm();
  }
  return info.canRequestAds;
}

async function initializeSdk(): Promise<void> {
  if (adsInitialized) return;
  await AdMob.initialize({
    initializeForTesting: usingTestAds,
    testingDevices: (env.VITE_ADMOB_TEST_DEVICES ?? '')
      .split(',')
      .map((id) => id.trim())
      .filter(Boolean),
    tagForUnderAgeOfConsent: false,
    maxAdContentRating: MaxAdContentRating.Teen,
  });
  adsInitialized = true;
}

export function onAdMuteChange(cb: (muted: boolean) => void): void {
  if (!isNativePlatform) return;
  void AdMob.addListener('bannerAdSizeChanged' as never, () => undefined).catch(() => undefined);
  try {
    AdMob.addListener('adLoaded' as never, () => cb(false)).catch(() => undefined);
    AdMob.addListener('adFailedToLoad' as never, () => cb(false)).catch(() => undefined);
  } catch {
    // Listener names differ between plugin majors; muting is best-effort.
  }
}

export async function initializeNative(): Promise<void> {
  if (!isNativePlatform) return;
  try {
    await SafeArea.setSystemBarsStyle({ style: SystemBarsStyle.Dark });
  } catch {
    // Optional plugin in web previews.
  }
  try {
    await StatusBar.setStyle({ style: Style.Dark });
    await StatusBar.setBackgroundColor({ color: '#040c10' });
    await StatusBar.setOverlaysWebView({ overlay: true });
  } catch {
    // Non-Android hosts do not expose status-bar styling.
  }
  try {
    if (!(await requestConsent())) return;
    await initializeSdk();
    await Promise.all([preloadInterstitial(), preloadRewarded()]);
  } catch {
    adsInitialized = false;
  }
}

async function preloadInterstitial(): Promise<void> {
  if (!adsInitialized || interstitialReady) return;
  try {
    await AdMob.prepareInterstitial({ adId: adIds.interstitial });
    interstitialReady = true;
  } catch {
    interstitialReady = false;
  }
}

async function preloadRewarded(): Promise<void> {
  if (!adsInitialized || rewardedReady) return;
  try {
    await AdMob.prepareRewardVideoAd({ adId: adIds.rewarded });
    rewardedReady = true;
  } catch {
    rewardedReady = false;
  }
}

export async function showBannerAd(): Promise<void> {
  if (!isNativePlatform || bannerVisible || !adsInitialized || isRemoveAdsOwned()) return;
  try {
    await AdMob.showBanner({
      adId: adIds.banner,
      adSize: BannerAdSize.ADAPTIVE_BANNER,
      position: BannerAdPosition.BOTTOM_CENTER,
      margin: 0,
    });
    bannerVisible = true;
  } catch {
    bannerVisible = false;
  }
}

export async function hideBannerAd(): Promise<void> {
  if (!isNativePlatform || !bannerVisible) return;
  try {
    await AdMob.hideBanner();
  } finally {
    bannerVisible = false;
  }
}

export async function showInterstitialAd(): Promise<boolean> {
  if (!isNativePlatform || !adsInitialized || isRemoveAdsOwned()) return false;
  const now = Date.now();
  if (now - lastInterstitialAt < 120_000) return false;
  try {
    if (!interstitialReady) await preloadInterstitial();
    await AdMob.showInterstitial();
    lastInterstitialAt = now;
    interstitialReady = false;
    void preloadInterstitial();
    return true;
  } catch {
    interstitialReady = false;
    void preloadInterstitial();
    return false;
  }
}

export async function showRewardedAd(): Promise<boolean> {
  if (!isNativePlatform) return false;
  if (!adsInitialized) return false;
  try {
    if (!rewardedReady) await preloadRewarded();
    const reward = await AdMob.showRewardVideoAd();
    rewardedReady = false;
    void preloadRewarded();
    return Boolean(reward?.type);
  } catch {
    rewardedReady = false;
    void preloadRewarded();
    return false;
  }
}

async function setupBilling(): Promise<void> {
  if (billingReady) return;
  const { store, ProductType, Platform } = await import('capacitor-plugin-cdv-purchase');
  store.register({
    id: REMOVE_ADS_PRODUCT,
    type: ProductType.NON_CONSUMABLE,
    platform: Platform.GOOGLE_PLAY,
  });
  store.when().approved((transaction) => {
    if (!transaction.products.some((product) => product.id === REMOVE_ADS_PRODUCT)) return;
    setOwned();
    void hideBannerAd();
    void transaction.finish();
  });
  const errors = await store.initialize([Platform.GOOGLE_PLAY]);
  if (errors.length) throw new Error(errors[0].message);
  billingReady = true;
}

export async function initializeBilling(): Promise<boolean> {
  if (!isNativePlatform) return false;
  try {
    await setupBilling();
    const { store } = await import('capacitor-plugin-cdv-purchase');
    if (store.owned(REMOVE_ADS_PRODUCT)) setOwned();
    return true;
  } catch {
    return false;
  }
}

export async function purchaseRemoveAds(): Promise<'started' | 'unavailable' | 'failed'> {
  if (!isNativePlatform) return 'unavailable';
  try {
    await setupBilling();
    const { store, Platform } = await import('capacitor-plugin-cdv-purchase');
    const offer = store.get(REMOVE_ADS_PRODUCT, Platform.GOOGLE_PLAY)?.getOffer();
    if (!offer) return 'unavailable';
    const error = await store.order(offer);
    return error ? 'failed' : 'started';
  } catch {
    return 'failed';
  }
}

export async function restoreRemoveAds(): Promise<boolean> {
  if (!isNativePlatform) return false;
  try {
    await setupBilling();
    const { store } = await import('capacitor-plugin-cdv-purchase');
    await store.restorePurchases();
    const owned = store.owned(REMOVE_ADS_PRODUCT);
    if (owned) {
      setOwned();
      void hideBannerAd();
    }
    return owned;
  } catch {
    return false;
  }
}

export async function shareGame(): Promise<boolean> {
  const text = 'VOLT CORE: Roguelite Shooter — a high-voltage cyberpunk bullet-hell descent.';
  try {
    if (isNativePlatform) {
      await Share.share({ title: 'VOLT CORE', text, url: PLAY_URL });
    } else if (navigator.share) {
      await navigator.share({ title: 'VOLT CORE', text, url: PLAY_URL });
    } else {
      await navigator.clipboard.writeText(`${text} ${PLAY_URL}`);
    }
    return true;
  } catch (error) {
    return !(error instanceof DOMException && error.name === 'AbortError');
  }
}

export function rateGame(): void {
  if (isNativePlatform) {
    window.location.href = `market://details?id=${APP_ID}`;
  } else {
    window.open(PLAY_URL, '_blank', 'noopener,noreferrer');
  }
}

export async function showPrivacyOptions(): Promise<void> {
  if (!isNativePlatform || !adsInitialized) return;
  try {
    await AdMob.showPrivacyOptionsForm();
  } catch {
    // No privacy form outside configured consent geographies.
  }
}
