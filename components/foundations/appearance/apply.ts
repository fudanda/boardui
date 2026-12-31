import type { Appearance } from "./preferences";

export type Ramp = Record<number, string>;

// Only touch the fields owned by the pilot. Other pages can have inline styles
// on <html> (e.g. scroll locks) which must survive a route change.
export function captureAppearance(root: HTMLElement, shades: readonly number[]) {
  const dark = root.classList.contains("dark");
  const attrs = ["data-fanoquench-ui-preset", "data-accent", "dir", "lang", "data-density", "data-font-size", "data-motion"].map(name => [name, root.getAttribute(name)] as const);
  const props = ["color-scheme", ...shades.map(n => "--color-accent-" + n)]
    .map(name => [name, root.style.getPropertyValue(name)] as const);
  return () => {
    root.classList.toggle("dark", dark);
    for (const [name, value] of attrs) {
      if (value === null) root.removeAttribute(name);
      else root.setAttribute(name, value);
    }
    for (const [name, value] of props) root.style.setProperty(name, value);
  };
}

export function applyAppearance(root: HTMLElement, value: Appearance, systemDark: boolean,
  shades: readonly number[], ramp: Ramp | null, systemReduced = false) {
  const dark = value.mode === "system" ? systemDark : value.mode === "dark";
  root.classList.toggle("dark", dark);
  root.style.colorScheme = dark ? "dark" : "light";
  root.dataset.fanoquenchUiPreset = value.preset;
  root.dataset.density = value.density;
  root.dataset.fontSize = value.fontSize;
  root.dataset.motion = systemReduced ? "reduced" : value.motion;
  root.toggleAttribute("data-accent", !!ramp);
  for (const n of shades) root.style.setProperty("--color-accent-" + n, ramp?.[n] ?? "");
}
