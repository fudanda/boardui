import type { NavLayout } from "@/components/application/dashboard/navigation-model";
import type { PresetId } from "@/styles/presets/presets";

export type Appearance<Hue extends string = string> = {
  preset: PresetId;
  navigationLayout: NavLayout;
  navigationCollapsed: boolean;
  showBreadcrumbs: boolean;
  showThemeToggle: boolean;
  showNotifications: boolean;
  mode: "light" | "dark" | "system";
  density: "comfortable" | "compact";
  fontSize: "small" | "default" | "large";
  motion: "normal" | "reduced";
  accent: { kind: "default" } | { kind: "preset"; hue: Hue } | { kind: "custom"; hex: string };
};

export const appearanceKey = "fanoquench-ui:appearance:v1";

// Also serialized into the pilot's pre-paint script. Keep this function closed
// over its arguments only. Never copy arbitrary stored CSS into the document.
export function readAppearance<Hue extends string>(
  get: (key: string) => string | null,
  key: string,
  hues: readonly Hue[],
  presetIds: readonly PresetId[],
  defaults: Partial<Appearance<Hue>> = {},
  controlled: Partial<Appearance<Hue>> = {},
) {
  const safeGet = (name: string) => {
    try { return get(name); } catch { return null; }
  };
  let source;
  try { source = JSON.parse(safeGet(key) ?? "null"); } catch { source = null; }
  const pick = <K extends keyof Appearance<Hue>>(k: K, allowed: readonly Appearance<Hue>[K][], fallback: Appearance<Hue>[K]) => {
    for (const v of [controlled[k], source?.[k], defaults[k]]) if (allowed.includes(v)) return v as Appearance<Hue>[K];
    return fallback;
  };
  const value: Appearance<Hue> = {
    preset: pick("preset", presetIds, "fanoquench-ui"),
    navigationLayout: pick("navigationLayout", ["vertical", "horizontal", "mixed", "double", "grouped"], "vertical"),
    navigationCollapsed: pick("navigationCollapsed", [true, false], false),
    showBreadcrumbs: pick("showBreadcrumbs", [true, false], true),
    showThemeToggle: pick("showThemeToggle", [true, false], true),
    showNotifications: pick("showNotifications", [true, false], true),
    mode: pick("mode", ["light", "system", "dark"], "light"),
    density: pick("density", ["comfortable", "compact"], "comfortable"),
    fontSize: pick("fontSize", ["default", "small", "large"], "default"),
    motion: pick("motion", ["normal", "reduced"], "normal"),
    accent: { kind: "default" },
  };
  for (const color of [controlled.accent, source?.accent, defaults.accent]) {
    if (color?.kind === "default") break;
    if (color?.kind === "preset" && hues.includes(color.hue)) {
      value.accent = { kind: "preset", hue: color.hue };
      break;
    }
    if (color?.kind === "custom" && typeof color.hex === "string" && /^#?[\da-f]{6}$/i.test(color.hex)) {
      value.accent = { kind: "custom", hex: "#" + color.hex.replace(/^#/, "").toLowerCase() };
      break;
    }
  }
  return { value, cachedRamp: source?.ramp };
}
