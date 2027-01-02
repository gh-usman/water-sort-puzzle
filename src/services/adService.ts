import { Platform } from 'react-native';
import mobileAds, {
  AdEventType,
  AdsConsent,
  AdsConsentPrivacyOptionsRequirementStatus,
  MaxAdContentRating,
  RewardedAd,
  RewardedAdEventType,
  TestIds,
} from 'react-native-google-mobile-ads';

export type AdPlacement = 'hint' | 'tube' | 'undo' | 'doubleCoins';

/** 'unavailable': the ad could not be shown, e.g. offline. */
export type AdResult = 'earned' | 'skipped' | 'unavailable';

/**
 * AdMob ad unit ids of the Android app.
 * The AdMob app id is separate: android_app_id in app.json.
 */
const unitIds: Record<AdPlacement, string> = {
  hint: 'ca-app-pub-7092651892260667/9866716181',
  tube: 'ca-app-pub-7092651892260667/7240552840',
  undo: 'ca-app-pub-7092651892260667/7954868714',
  doubleCoins: 'ca-app-pub-7092651892260667/5293522685',
};

/** Long, because slow phones need it; the player can back out meanwhile. */
const LOAD_TIMEOUT_MS = 30_000;
/** Google drops a loaded rewarded ad after an hour. */
const MAX_AGE_MS = 55 * 60_000;

// Debug builds always use test ads: clicking your own live ads can get an
// AdMob account suspended. iOS has no AdMob app yet, so it uses test ads too.
const unitIdFor = (placement: AdPlacement): string =>
  __DEV__ || Platform.OS !== 'android' ? TestIds.REWARDED : unitIds[placement];

type Slot = { ad: RewardedAd; ready: Promise<boolean>; createdAt: number };

const slots: Partial<Record<AdPlacement, Slot>> = {};
let starting: Promise<boolean> | null = null;

/** Asks for consent where the law needs it, then starts the SDK. */
const start = async (): Promise<boolean> => {
  // Fails offline; an earlier answer may still allow ads.
  await AdsConsent.gatherConsent().catch(() => undefined);
  const { canRequestAds } = await AdsConsent.getConsentInfo();
  if (!canRequestAds) {
    return false;
  }
  await mobileAds().setRequestConfiguration({
    maxAdContentRating: MaxAdContentRating.PG,
  });
  await mobileAds().initialize();
  return true;
};

const ensureStarted = async (): Promise<boolean> => {
  starting ??= start().catch(() => false);
  const started = await starting;
  if (!started) {
    // Let the next ad try again, e.g. once the phone is back online.
    starting = null;
  }
  return started;
};

const drop = (placement: AdPlacement, slot: Slot) => {
  slot.ad.destroy();
  if (slots[placement] === slot) {
    delete slots[placement];
  }
};

const createSlot = (placement: AdPlacement): Slot => {
  const ad = RewardedAd.createForAdRequest(unitIdFor(placement));
  const ready = new Promise<boolean>(resolve => {
    const timer = setTimeout(() => resolve(false), LOAD_TIMEOUT_MS);
    const finish = (loaded: boolean) => {
      clearTimeout(timer);
      resolve(loaded);
    };
    ad.addAdEventListener(RewardedAdEventType.LOADED, () => finish(true));
    ad.addAdEventListener(AdEventType.ERROR, error => {
      console.warn(`Ad for ${placement} failed: ${error.message}`);
      finish(false);
    });
  });
  const slot = { ad, ready, createdAt: Date.now() };
  slots[placement] = slot;
  ad.load();
  return slot;
};

export const adService = {
  /** Call once at app start. The game works the same if this fails. */
  async init() {
    await ensureStarted();
  },

  /** Whether the law asks for a way to change the ad consent (e.g. in the EU). */
  async needsPrivacyOptions(): Promise<boolean> {
    await ensureStarted();
    const info = await AdsConsent.getConsentInfo().catch(() => null);
    return (
      info?.privacyOptionsRequirementStatus ===
      AdsConsentPrivacyOptionsRequirementStatus.REQUIRED
    );
  },

  /** Opens Google's form for changing the ad consent. */
  async showPrivacyOptions(): Promise<boolean> {
    return AdsConsent.showPrivacyOptionsForm().then(
      () => true,
      () => false,
    );
  },

  /** Gets an ad ready. Resolves to whether there is one to show. */
  async load(placement: AdPlacement): Promise<boolean> {
    if (!(await ensureStarted())) {
      return false;
    }
    let slot = slots[placement];
    if (slot && Date.now() - slot.createdAt > MAX_AGE_MS) {
      drop(placement, slot);
      slot = undefined;
    }
    slot ??= createSlot(placement);
    const loaded = await slot.ready;
    if (!loaded) {
      drop(placement, slot);
    }
    return loaded;
  },

  /** Shows a loaded ad and resolves once the player is back in the game. */
  async show(placement: AdPlacement): Promise<AdResult> {
    const slot = slots[placement];
    if (!slot) {
      return 'unavailable';
    }
    const { ad } = slot;
    const result = await new Promise<AdResult>(resolve => {
      let earned = false;
      ad.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => {
        earned = true;
      });
      ad.addAdEventListener(AdEventType.CLOSED, () =>
        resolve(earned ? 'earned' : 'skipped'),
      );
      ad.addAdEventListener(AdEventType.ERROR, () => resolve('unavailable'));
      ad.show().catch(() => resolve('unavailable'));
    });
    drop(placement, slot);
    return result;
  },
};
