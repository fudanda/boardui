import test from "node:test";
import assert from "node:assert/strict";
import { pilotKey, readAppearance } from "../../components/foundations/appearance/preferences.ts";
import { applyAppearance, captureAppearance } from "../../components/foundations/appearance/apply.ts";

const read = data => readAppearance(k => data[k] ?? null, pilotKey, ["blue", "yellow"]).value;
const defaults = { preset: "boardui", mode: "light", accent: { kind: "default" } };

test("missing, malformed and denied storage", () => {
  assert.deepEqual(read({}), defaults);
  assert.deepEqual(read({ [pilotKey]: "{", "boardui:theme": "dark" }), defaults);
  assert.deepEqual(readAppearance(() => { throw Error("blocked"); }, pilotKey, []).value, defaults);
});
test("legacy system preference wins over previously resolved mode", () => {
  const prefs = read({ "boardui:theme": "light", "boardui:theme-preference": "system",
    "boardui:accent": JSON.stringify({ selection: { kind: "custom", hex: "FEFEFE" } }) });
  assert.deepEqual(prefs, { ...defaults, mode: "system", accent: { kind: "custom", hex: "#fefefe" } });
});
test("unknown presets and invalid colors fall back per field", () => {
  for (const accent of [{ kind: "custom", hex: "red" }, { kind: "preset", hue: "constructor" }, null]) {
    const prefs = read({ [pilotKey]: JSON.stringify({ preset: "unknown", mode: "dark", accent }) });
    assert.deepEqual(prefs, { ...defaults, mode: "dark" });
  }
});
test("explicit blue survives migration and does not mean default", () => {
  const next = { preset: "ant", mode: "system", accent: { kind: "preset", hue: "blue" } };
  assert.deepEqual(read({ [pilotKey]: JSON.stringify(next), "boardui:theme": "dark" }), next);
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
