import { presetIds } from "@/styles/presets/presets";
import { applyAppearance, captureAppearance, type Ramp } from "./apply";
import { readAppearance, type Appearance } from "./preferences";
import { importSitePreferences } from "./import-site-preferences";

declare global {
  interface Window {
    restoreFanoQuenchUIAppearance?: () => void;
  }
}

// Invoked by the server-rendered pilot only. All embedded data is static and
// comes from the application's built-in palette, never from a request.
export function appearanceBootstrap(key: string, shades: readonly number[], palettes: Record<string, Ramp>,
  defaults: Partial<Appearance> = {}, controlled: Partial<Appearance> = {}) {
  function start(migrate: typeof importSitePreferences, read: typeof readAppearance, capture: typeof captureAppearance, apply: typeof applyAppearance,
    storageKey: string, stops: number[], colors: Record<string, Ramp>, initial: Partial<Appearance>, host: Partial<Appearance>,
    ids: typeof presetIds) {
    const root = document.documentElement;
    try { migrate(localStorage, storageKey, read, Object.keys(colors), ids); } catch { /* Storage unavailable. */ }
    // This inline script may run before the host's deferred theme initializer.
    // Capture the same legacy mode the host would have selected on cold entry.
    window.restoreFanoQuenchUIAppearance = capture(root, stops);
    const { value, cachedRamp } = read(k => localStorage.getItem(k), storageKey, Object.keys(colors), ids, initial, host);
    const accent = value.accent;
    let ramp: Ramp | null = null;
    if (accent.kind === "preset") ramp = colors[accent.hue];
    if (accent.kind === "custom" && cachedRamp?.[500] === accent.hex &&
      stops.every(n => typeof cachedRamp[n] === "string" && CSS.supports("color", cachedRamp[n])
        && /^(#[\da-f]{6}|oklch\([\d. %+-]+\))$/i.test(cachedRamp[n]))) {
      ramp = cachedRamp;
    }
    // A migrated record can contain just a custom selection. Seed the brand
    // stop now, then let the existing accent engine rebuild the other stops.
    if (!ramp && accent.kind === "custom") ramp = { 500: accent.hex };
    apply(root, value, matchMedia("(prefers-color-scheme: dark)").matches, stops, ramp, matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  const args = JSON.stringify([key, shades, palettes, defaults, controlled, presetIds]).replaceAll("<", "\\u003c");
  return `(${start})(${importSitePreferences},${readAppearance},${captureAppearance},${applyAppearance},...${args});`;
}
