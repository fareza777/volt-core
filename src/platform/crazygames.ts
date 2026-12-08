import {
  hideBannerAd,
  initializeNative,
  isNativePlatform,
  showBannerAd,
  showInterstitialAd,
  showRewardedAd,
} from './native';

interface CrazyAdCallbacks {
  adStarted?: () => void;
  adFinished?: () => void;
  adError?: (error: unknown) => void;
}

interface CrazyGameSettings {
  muteAudio?: boolean;
  disableChat?: boolean;
}

interface CrazySDKv3 {
  environment?: 'crazygames' | 'local' | 'disabled';
  init: () => Promise<void>;
  game: {
    loadingStart: () => void;
    loadingStop: () => void;
    gameplayStart: () => void;
    gameplayStop: () => void;
    happytime: () => void;
    settings?: CrazyGameSettings;
    addSettingsChangeListener?: (cb: (settings: CrazyGameSettings) => void) => void;
  };
  ad: {
    requestAd: (type: 'midgame' | 'rewarded', callbacks?: CrazyAdCallbacks) => void;
  };
  data?: {
    getItem: (key: string) => string | null;
    setItem: (key: string, value: string) => void;
    removeItem: (key: string) => void;
    clear: () => void;
  };
}

declare global {
  interface Window {
    CrazyGames?: {
      SDK?: CrazySDKv3;
    };
  }
}

export interface AdHooks {
  onStart?: () => void;
  onEnd?: () => void;
}

const MIDGAME_COOLDOWN_MS = 90_000;

class CrazyGamesPlatform {
  private ready = false;
  private initDone = false;
  private gameplayActive = false;
  private loadingActive = false;
  private adInFlight = false;
  private lastMidgameAt = 0;
  private platformMuted = false;
  private muteListeners: ((muted: boolean) => void)[] = [];

  private get sdk(): CrazySDKv3 | null {
    return window.CrazyGames?.SDK ?? null;
  }

  get isAvailable(): boolean {
    return this.ready && !!this.sdk && this.sdk.environment !== 'disabled';
  }

  get isBusy(): boolean {
    return this.adInFlight;
  }

  get mutedByPlatform(): boolean {
    return this.platformMuted;
  }

  onPlatformMuteChange(cb: (muted: boolean) => void) {
    this.muteListeners.push(cb);
    cb(this.platformMuted);
  }

  async init(): Promise<void> {
    if (this.initDone) return;
    this.initDone = true;
    if (isNativePlatform) {
      await initializeNative();
      this.ready = false;
      return;
    }
    const sdk = this.sdk;
    if (!sdk || typeof sdk.init !== 'function') return;
    try {
      await Promise.race([
        sdk.init(),
        new Promise<void>((resolve) => setTimeout(resolve, 3500)),
      ]);
      this.ready = true;
      const initialMute = !!sdk.game?.settings?.muteAudio;
      this.setPlatformMute(initialMute);
      sdk.game?.addSettingsChangeListener?.((s) => {
        if (typeof s?.muteAudio === 'boolean') this.setPlatformMute(s.muteAudio);
      });
    } catch {
      this.ready = false;
    }
  }

  private setPlatformMute(muted: boolean) {
    if (this.platformMuted === muted) return;
    this.platformMuted = muted;
    for (const cb of this.muteListeners) cb(muted);
  }

  loadingStart() {
    if (this.loadingActive || !this.ready) return;
    this.loadingActive = true;
    try {
      this.sdk?.game?.loadingStart?.();
    } catch {
      // Safe no-op outside CrazyGames
    }
  }

  loadingStop() {
    if (!this.loadingActive || !this.ready) return;
    this.loadingActive = false;
    try {
      this.sdk?.game?.loadingStop?.();
    } catch {
      // Safe no-op outside CrazyGames
    }
  }

  gameplayStart() {
    if (this.gameplayActive) return;
    this.gameplayActive = true;
    try {
      if (this.ready) this.sdk?.game?.gameplayStart?.();
    } catch {
      // Safe no-op
    }
  }

  gameplayStop() {
    if (!this.gameplayActive) return;
    this.gameplayActive = false;
    try {
      if (this.ready) this.sdk?.game?.gameplayStop?.();
    } catch {
      // Safe no-op
    }
  }

  happytime() {
    try {
      if (this.ready) this.sdk?.game?.happytime?.();
    } catch {
      // Safe no-op
    }
  }

  getItem(key: string): string | null {    try {
      if (this.ready && this.sdk?.data?.getItem) {
        const v = this.sdk.data.getItem(key);
        if (v !== null && v !== undefined) return v;
      }
    } catch {
      // Fall back to localStorage
    }
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  setItem(key: string, value: string) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Ignore storage quota errors
    }
    try {
      if (this.ready && this.sdk?.data?.setItem) {
        this.sdk.data.setItem(key, value);
      }
    } catch {
      // Ignore cloud save errors outside CrazyGames
    }
  }

  async requestMidgameAd(hooks: AdHooks = {}): Promise<void> {
    if (isNativePlatform) {
      if (this.adInFlight) return;
      this.adInFlight = true;
      this.gameplayStop();
      hooks.onStart?.();
      await showInterstitialAd();
      this.adInFlight = false;
      hooks.onEnd?.();
      return;
    }
    if (this.adInFlight) return;
    const now = performance.now();
    if (this.lastMidgameAt > 0 && now - this.lastMidgameAt < MIDGAME_COOLDOWN_MS) return;
    const sdk = this.sdk;
    if (!this.ready || !sdk?.ad?.requestAd || sdk.environment === 'disabled') return;

    this.adInFlight = true;
    this.lastMidgameAt = now;
    this.gameplayStop();

    await new Promise<void>((resolve) => {
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        this.adInFlight = false;
        hooks.onEnd?.();
        resolve();
      };
      try {
        sdk.ad.requestAd('midgame', {
          adStarted: () => hooks.onStart?.(),
          adFinished: done,
          adError: done,
        });
      } catch {
        done();
      }
    });
  }

  async requestRewardedAd(hooks: AdHooks = {}): Promise<boolean> {
    if (isNativePlatform) {
      if (this.adInFlight) return false;
      this.adInFlight = true;
      this.gameplayStop();
      hooks.onStart?.();
      const granted = await showRewardedAd();
      this.adInFlight = false;
      hooks.onEnd?.();
      return granted;
    }
    if (this.adInFlight) return false;
    const sdk = this.sdk;
    if (!this.ready || !sdk?.ad?.requestAd || sdk.environment === 'disabled') {
      // Standalone/offline graceful preview: grant reward without blocking player
      return true;
    }

    this.adInFlight = true;
    this.gameplayStop();

    return await new Promise<boolean>((resolve) => {
      let settled = false;
      const finish = (granted: boolean) => {
        if (settled) return;
        settled = true;
        this.adInFlight = false;
        hooks.onEnd?.();
        resolve(granted);
      };
      try {
        sdk.ad.requestAd('rewarded', {
          adStarted: () => hooks.onStart?.(),
          adFinished: () => finish(true),
          adError: () => finish(false),
        });
      } catch {
        finish(false);
      }
    });
  }
}

export const cg = new CrazyGamesPlatform();
