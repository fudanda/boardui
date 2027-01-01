import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizeAdaptiveSettings as settings, resolveAdaptiveLayout,
} from "../../components/foundations/appearance/adaptive-model.ts";

function at(width, height = 900, options = {}) {
  return resolveAdaptiveLayout(settings(options), width, height);
}

test("viewport bands handle both sides of every laptop breakpoint", () => {
  for (const [width, tier, side, panel, row] of [
    [1024, "small", 208, 220, 36], [1279, "small", 208, 220, 36],
    [1280, "laptop", 208, 220, 40], [1535, "laptop", 208, 220, 40],
    [1536, "desktop", 232, 260, 44], [1919, "desktop", 232, 260, 44],
    [1920, "wide", 260, 304, 48],
  ]) {
    const actual = at(width);
    assert.deepEqual([actual.tier, actual.sidebarWidth, actual.panelWidth, actual.rowHeight],
      [tier, side, panel, row]);
    assert.equal(actual.autoCollapse, width < 1280);
  }
  assert.equal(at(1023).narrow, true);
  assert.equal(at(1024).narrow, false);
});

test("short screens preserve horizontal capacity and explicit modes remain stable", () => {
  const short = at(1920, 759), full = at(1920, 760);
  assert.equal(short.sidebarWidth, full.sidebarWidth);
  assert.equal(short.panelWidth, full.panelWidth);
  assert.ok(short.headerHeight < full.headerHeight && short.rowHeight < full.rowHeight);
  for (const mode of ["compact", "standard", "comfortable"]) {
    const small = at(1200, 640, { mode }), large = at(2120, 1330, { mode });
    assert.equal(small.autoCollapse, false);
    assert.deepEqual({ ...small, short: false }, large);
  }
});

test("each auto option is independent and corrupt stored values are ignored", () => {
  assert.deepEqual(settings({ mode: "other", compactTables: 0, autoCollapse: "false" }), settings(null));
  assert.equal(at(1200, 720, { autoCollapse: false }).autoCollapse, false);
  assert.equal(at(1200, 720, { fitOverlays: false }).fitOverlays, false);
  assert.equal(at(1200, 720, { compactTables: false }).rowHeight, 48);
  assert.equal(at(1200, 720, { compactSpacing: false }).pageGap, 24);
  assert.equal(at(1200, 720, { compactSpacing: false }).rowHeight, 36);
  assert.equal(at(1200, 720, { compactTables: false }).pageGap, 12);
});
