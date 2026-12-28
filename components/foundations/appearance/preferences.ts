export type Appearance<Hue extends string = string> = {
  preset: "boardui" | "ant";
  mode: "light" | "dark" | "system";
  accent: { kind: "default" } | { kind: "preset"; hue: Hue } | { kind: "custom"; hex: string };
};

export const pilotKey = "boardui:style-pilot:v1";

// Also serialized into the pilot's pre-paint script. Keep this function closed
// over its arguments only. Never copy arbitrary stored CSS into the document.
export function readAppearance<Hue extends string>(
  get: (key: string) => string | null,
  key: string,
  hues: readonly Hue[],
) {
  const safeGet = (name: string) => {
    try { return get(name); } catch { return null; }
  };
  const raw = safeGet(key);
  const legacy = raw === null;
  let stored;
  try { stored = JSON.parse(raw ?? safeGet("boardui:accent") ?? "null"); } catch { stored = null; }
  const mode = legacy
    ? safeGet("boardui:theme-preference") === "system" ? "system" : safeGet("boardui:theme")
    : stored?.mode;
  const color = legacy ? stored?.selection : stored?.accent;
  const value: Appearance<Hue> = {
    preset: !legacy && stored?.preset === "ant" ? "ant" : "boardui",
    mode: mode === "system" || mode === "dark" ? mode : "light",
    accent: { kind: "default" },
  };
  if (color?.kind === "preset" && hues.includes(color.hue)) {
    value.accent = { kind: "preset", hue: color.hue };
  } else if (color?.kind === "custom" && typeof color.hex === "string" && /^#?[\da-f]{6}$/i.test(color.hex)) {
    value.accent = { kind: "custom", hex: "#" + color.hex.replace(/^#/, "").toLowerCase() };
  }
  return { value, cachedRamp: stored?.ramp };
}
