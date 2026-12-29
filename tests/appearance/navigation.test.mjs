import assert from "node:assert/strict";
import test from "node:test";
import { layouts, resolveNavigation, navigationMode, filterNavigation } from "../../components/application/dashboard/navigation-model.ts";

const groups = [
  { key: "empty", label: "Empty", items: [] },
  { key: "work", label: "Work", items: [{ key: "a", label: "Projects" }] },
  { key: "support", label: "Support", items: [{ key: "b", label: "Inbox" }, { key: "c", label: "Archive" }] },
];

test("navigation keeps deep links and resolves missing or empty selections", () => {
  const state = resolveNavigation(groups, "c");
  assert.equal(state.active.key, "support");
  assert.equal(state.selected.key, "c");
  assert.deepEqual(state.available.map(g => g.key), ["work", "support"]);
  assert.equal(resolveNavigation(groups, "gone").selected.key, "a");
  assert.equal(resolveNavigation([], "c").active, undefined);
  assert.equal(resolveNavigation([groups[0]]).selected, undefined);
});

test("layout determines exactly which navigation levels are visible", () => {
  const flags = layouts.map(layout => {
    const { top, split, side } = navigationMode(layout, false);
    return [layout, top, split, side];
  });
  assert.deepEqual(flags, [
    ["vertical", false, false, true], ["horizontal", true, false, false],
    ["mixed", true, true, true], ["double", false, true, true], ["grouped", false, false, true],
  ]);
  for (const layout of layouts) {
    assert.deepEqual(navigationMode(layout, true), {
      mode: layout === "grouped" ? layout : "vertical", top: false, split: false, side: false,
    });
  }
});

test("search includes child matches or a whole matching group without changing input", () => {
  assert.deepEqual(filterNavigation(groups, "  arCH "), [{ ...groups[2], items: [groups[2].items[1]] }]);
  assert.deepEqual(filterNavigation(groups, "support"), [groups[2]]);
  assert.deepEqual(filterNavigation(groups, "n/a"), []);
  assert.equal(filterNavigation(groups, " "), groups);
  assert.equal(groups[2].items.length, 2);
});
