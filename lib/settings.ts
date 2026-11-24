/**
 * Display settings (MODERNISATION_PLAN §9.4).
 *
 * - effects: CRT overlays, glow and glitch events. Default ON.
 * - motion:  'full' or 'reduced'. The OS `prefers-reduced-motion: reduce`
 *            always wins: CSS keys off both the media query and the attribute.
 * - lens:    full-screen barrel/chromatic distortion. Default OFF, because it
 *            softens text and is the most expensive effect.
 * - audio:   UI sounds. Default OFF.
 *
 * Applied as data-* attributes on <html>. SETTINGS_BOOTSTRAP_SCRIPT runs inline
 * before first paint, so there is no flash of effects for visitors who turned
 * them off. Storage access is wrapped: the site must work when storage is blocked.
 */

export type MotionPreference = 'full' | 'reduced';

export interface DisplaySettings {
  effects: boolean;
  motion: MotionPreference;
  lens: boolean;
  audio: boolean;
}

export const SETTINGS_STORAGE_KEY = 'amber_os_v2_settings';
const LEGACY_STORAGE_KEY = 'amber_os_v1_settings';

export const DEFAULT_SETTINGS: DisplaySettings = {
  effects: true,
  motion: 'full',
  lens: false,
  audio: false,
};

/** Coerces any stored value into valid settings (unknown keys and types are dropped). */
export function normalizeSettings(raw: unknown): DisplaySettings {
  const value = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return {
    effects: typeof value.effects === 'boolean' ? value.effects : DEFAULT_SETTINGS.effects,
    motion: value.motion === 'reduced' ? 'reduced' : 'full',
    lens: typeof value.lens === 'boolean' ? value.lens : DEFAULT_SETTINGS.lens,
    audio: typeof value.audio === 'boolean' ? value.audio : DEFAULT_SETTINGS.audio,
  };
}

export function readSettings(): DisplaySettings {
  try {
    const stored = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (stored) return normalizeSettings(JSON.parse(stored));
    // One-time carry-over of the sound preference from the v1 settings.
    const legacy = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacy) {
      const parsed = JSON.parse(legacy) as { audioEnabled?: unknown };
      return normalizeSettings({ audio: parsed.audioEnabled === true });
    }
  } catch {
    // Storage blocked or corrupt: fall through to defaults.
  }
  return { ...DEFAULT_SETTINGS };
}

export function writeSettings(settings: DisplaySettings): void {
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Not persisted (private mode / blocked storage); the in-memory value still applies.
  }
}

/** Mirrors settings onto <html> so CSS can react. */
export function applySettingsToDocument(settings: DisplaySettings, root: HTMLElement = document.documentElement): void {
  root.dataset.effects = settings.effects ? 'on' : 'off';
  root.dataset.motion = settings.motion;
  root.dataset.lens = settings.lens ? 'on' : 'off';
}

/** True when motion should be minimised (user setting or OS preference). */
export function prefersReducedMotion(settings: DisplaySettings): boolean {
  if (settings.motion === 'reduced') return true;
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

export const VISITED_STORAGE_KEY = 'amber_os_visited';

/**
 * Inline, dependency-free pre-paint script (kept in sync with
 * normalizeSettings/applySettingsToDocument; covered by tests). It also marks
 * a first visit to "/" as data-boot="pending" (never with reduced motion), so
 * CSS can cover the page before it paints and the boot dialog doesn't appear
 * over content the visitor has already started reading.
 */
export const SETTINGS_BOOTSTRAP_SCRIPT = `(function(){var d=document.documentElement,s={},v=true,r=false;try{s=JSON.parse(localStorage.getItem(${JSON.stringify(
  SETTINGS_STORAGE_KEY,
)})||'{}')||{};v=localStorage.getItem(${JSON.stringify(VISITED_STORAGE_KEY)})!==null}catch(e){}try{r=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}d.dataset.effects=s.effects===false?'off':'on';d.dataset.motion=s.motion==='reduced'?'reduced':'full';d.dataset.lens=s.lens===true?'on':'off';if(!v&&!r&&s.motion!=='reduced'&&location.pathname==='/'){d.dataset.boot='pending'}})();`;
