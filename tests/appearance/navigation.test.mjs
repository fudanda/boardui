import assert from "node:assert/strict";
import test from "node:test";
import { layouts, resolveNavigation, navigationMode, sidebarContent, destinations } from "../../components/application/dashboard/navigation-model.ts";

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

test("section-only tabs resolve nested links across all five layouts", () => {
  const child = { key: "details", label: "Details", href: "/details", badge: "New" };
  const folder = { key: "folder", icon: "folder-icon", label: "Folder", children: [child] };
  const section = { key: "list", title: "List", items: [folder] };
  const library = { key: "library", label: "Library", items: [], sections: [section] };
  const tabs = [...groups, library];
  const state = resolveNavigation(tabs, child.key);
  assert.equal(state.active.key, library.key);
  assert.deepEqual(state.selected, { ...child, icon: folder.icon });
  assert.equal(state.pages.has(folder.key), false);
  assert.deepEqual(destinations(library), [state.selected]);
  assert.deepEqual(sidebarContent(state.available, state.active, "vertical").tabs.map(tab => tab.key), ["work", "support", "library"]);
  for (const layout of ["mixed", "double"]) {
    const content = sidebarContent(state.available, state.active, layout);
    assert.deepEqual(content.items, []);
    assert.deepEqual(content.sections[0].items[0].children, [child]);
  }
  const grouped = sidebarContent(state.available, state.active, "grouped").sections;
  assert.deepEqual(grouped.map(s => s.title), ["Work", "Support", "List"]);
  assert.deepEqual(grouped.at(-1).items[0], { ...folder, searchKeywords: ["Library", "List"] });
  assert.equal(section.key, "list");
  assert.equal(navigationMode("horizontal", false).side, false);
});

test("native search inherits group and section names without mutating the source", () => {
  const item = { key: "june", label: "June", searchKeywords: ["Summer"] };
  const tab = { key: "chat", label: "Chat", items: [{ key: "inbox", label: "Inbox" }],
    sections: [{ key: "history", title: "History", items: [item] }] };
  for (const layout of ["vertical", "mixed", "double", "grouped"]) {
    const panel = sidebarContent([tab], tab, layout);
    const menu = panel.tabs?.[0] ?? panel;
    const rows = [...menu.items, ...menu.sections.flatMap(section => section.items)];
    assert.deepEqual(rows.map(row => row.searchKeywords), [["Chat"], ["Summer", "Chat", "History"]]);
  }
  assert.deepEqual(item.searchKeywords, ["Summer"]);
  assert.equal(tab.items[0].searchKeywords, undefined);
});

test("an empty menu never falls back to the default application sidebar", () => {
  const state = resolveNavigation([{ key: "empty", items: [{ key: "closed", children: [] }] }]);
  assert.deepEqual(state.available, []);
  for (const layout of layouts) assert.deepEqual(sidebarContent([], undefined, layout).items, []);
});
