import test from "node:test";
import assert from "node:assert/strict";
import { appearanceKey, readAppearance } from "../../components/foundations/appearance/preferences.ts";
import { applyAppearance, captureAppearance } from "../../components/foundations/appearance/apply.ts";

import { presetIds, nextPreset } from "../../styles/presets/presets.ts";

const read = data => readAppearance(k => data[k] ?? null, appearanceKey, ["blue", "yellow"], presetIds).value;
const defaults = { preset: "boardui", navigationLayout: "vertical", navigationCollapsed: false,
  showBreadcrumbs: true, showThemeToggle: true, showNotifications: true, mode: "light", density: "comfortable", motion: "normal", fontSize: "default", accent: { kind: "default" } };

test("all navigation layouts round-trip and invalid values preserve independent preferences", () => {
  for (const navigationLayout of ["vertical", "horizontal", "mixed", "double", "grouped"]) {
    const prefs = { ...defaults, preset: "semi", mode: "dark", navigationLayout, navigationCollapsed: true };
    assert.deepEqual(read({ [appearanceKey]: JSON.stringify(prefs) }), prefs);
  }
  const invalid = { preset: "ant", navigationLayout: "top", navigationCollapsed: "false" };
  assert.deepEqual(read({ [appearanceKey]: JSON.stringify(invalid) }), { ...defaults, preset: "ant" });
  const { value } = readAppearance(() => JSON.stringify({ navigationLayout: "double" }), appearanceKey, [], presetIds,
    {}, { navigationLayout: "grouped", navigationCollapsed: true });
  assert.deepEqual(value, { ...defaults, navigationLayout: "grouped", navigationCollapsed: true });
});

test("header preferences respect explicit false values, host overrides and legacy defaults", () => {
  const hidden = { showBreadcrumbs: false, showThemeToggle: false, showNotifications: false };
  assert.deepEqual(read({ [appearanceKey]: JSON.stringify(hidden) }), { ...defaults, ...hidden });
  assert.deepEqual(read({ [appearanceKey]: '{"showThemeToggle":0,"showBreadcrumbs":"false","showNotifications":null}' }), defaults);
  const { value } = readAppearance(() => JSON.stringify(hidden), appearanceKey, [], presetIds, {}, { showBreadcrumbs: true });
  assert.deepEqual(value, { ...defaults, ...hidden, showBreadcrumbs: true });
});

test("missing, malformed and denied storage", () => {
  assert.deepEqual(read({}), defaults);
  assert.deepEqual(read({ [appearanceKey]: "{", "boardui:theme": "dark" }), defaults);
  assert.deepEqual(readAppearance(() => { throw Error("blocked"); }, appearanceKey, [], presetIds).value, defaults);
});
test("legacy system preference wins over previously resolved mode", () => {
  const prefs = read({ "boardui:theme": "light", "boardui:theme-preference": "system",
    "boardui:accent": JSON.stringify({ selection: { kind: "custom", hex: "FEFEFE" } }) });
  assert.deepEqual(prefs, { ...defaults, mode: "system", accent: { kind: "custom", hex: "#fefefe" } });
});
test("unknown presets and invalid colors fall back per field", () => {
  for (const accent of [{ kind: "custom", hex: "red" }, { kind: "preset", hue: "constructor" }, null]) {
    const prefs = read({ [appearanceKey]: JSON.stringify({ preset: "unknown", mode: "dark", accent }) });
    assert.deepEqual(prefs, { ...defaults, mode: "dark" });
  }
});
test("explicit blue survives migration and does not mean default", () => {
  const next = { ...defaults, preset: "ant", mode: "system", accent: { kind: "preset", hue: "blue" } };
  assert.deepEqual(read({ [appearanceKey]: JSON.stringify(next), "boardui:theme": "dark" }), next);
});
test("leaving the pilot restores host preferences without touching unrelated styles", () => {
  const attrs = new Map([["dir", "rtl"]]);
  const css = new Map([["--color-accent-500", "host"]]);
  let dark = false;
  const root = {
    classList: { contains: () => dark, toggle: (_, on) => { dark = on; } },
    dataset: { set boarduiPreset(v) { attrs.set("data-boardui-preset", v); } },
    getAttribute: k => attrs.get(k) ?? null,
    setAttribute: (k,v) => attrs.set(k,v),
    removeAttribute: k => attrs.delete(k),
    toggleAttribute: (k,on) => on ? attrs.set(k,"") : attrs.delete(k),
    style: {
      getPropertyValue: k => css.get(k) ?? "",
      setProperty: (k,v) => v ? css.set(k,v) : css.delete(k),
      set colorScheme(v) { css.set("color-scheme",v); },
    },
  };
  const restore = captureAppearance(root, [500]);
  applyAppearance(root, { ...defaults, mode: "system", preset: "ant" }, true, [500], { 500: "pilot" });
  assert.equal(dark, true);
  assert.equal(css.get("--color-accent-500"), "pilot");
  assert.equal(attrs.get("data-boardui-preset"), "ant");
  css.set("overflow", "hidden");
  restore();
  assert.equal(dark, false);
  assert.deepEqual([...attrs], [["dir", "rtl"]]);
  assert.deepEqual([...css], [["--color-accent-500", "host"], ["overflow", "hidden"]]);
});

test("controlled fields win, broken fields fall back independently", () => {
  const saved = JSON.stringify({ preset: "ant", density: "compact", fontSize: "giant", motion: "reduced" });
  const { value } = readAppearance(() => saved, appearanceKey, [], presetIds, { fontSize: "large" }, { preset: "boardui" });
  assert.deepEqual(value, { ...defaults, fontSize: "large", density: "compact", motion: "reduced" });
});
test("M1 migration is read only until the first write and reset wins", () => {
  const old = { "boardui:style-pilot:v1": JSON.stringify({ preset: "ant" }) };
  assert.equal(read(old).preset, "ant");
  assert.deepEqual(read({ ...old, [appearanceKey]: JSON.stringify(defaults) }), defaults);
  assert.deepEqual(read({ ...old, [appearanceKey]: "!" }), defaults);
});

test("registered presets round-trip through storage, host control and the keyboard cycle", () => {
  assert.deepEqual(presetIds, ["boardui", "ant", "semi"]);
  for (const [index, preset] of presetIds.entries()) {
    const stored = JSON.stringify({ ...defaults, preset, mode: "dark" });
    assert.equal(read({ [appearanceKey]: stored }).preset, preset);
    const next = nextPreset(preset);
    assert.equal(next, presetIds[(index + 1) % presetIds.length]);
    const { value } = readAppearance(() => stored, appearanceKey, [], presetIds, {}, { preset: next });
    assert.deepEqual(value, { ...defaults, preset: next, mode: "dark" });
  }
});
