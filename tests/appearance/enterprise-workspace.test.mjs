import assert from "node:assert/strict";
import test from "node:test";
import { dependencies } from "./inventory.mjs";
import { localEntries, slugOf } from "../../components/application/docs/components-index.ts";
import { translateChinese } from "../../components/foundations/language/messages.ts";
import { layouts, navigationMode, resolveNavigation, workspaceSidebar } from "../../components/application/dashboard/navigation-model.ts";
import { closeTargets, navigationState, updateWorkspace } from "../../components/application/workspace/model.ts";

test("M7.7 reusable shell and controls have no starter site or router dependency", () => {
  const graph = dependencies(["app-shell", "workspace-actions", "workspace-tabs", "preferences", "lock-screen",
    "dashboard-shell", "account-menu", "navigation-search"]
    .map(name => "components/application/workspace/" + name + ".tsx").concat("components/base/breadcrumb/breadcrumb.tsx"));
  assert.deepEqual(graph.files.filter(f => /application\/(app-shell|enterprise|docs)\/|^app\//.test(f)), []);
  assert.deepEqual(graph.packages.filter(name => ["next", "react-router", "react-router-dom"].includes(name)), []);
  const slugs = ["app-shell", "workspace-tabs", "tab-switcher", "favorite-menus", "organization-switcher",
    "navigation-progress", "preference-drawer", "lock-screen", "global-workspace"];
  const entries = localEntries.filter(entry => slugs.includes(slugOf(entry)));
  assert.equal(entries.length, slugs.length);
  for (const text of entries.flatMap(item => [item.name, item.description])) assert.match(translateChinese(text), /[\u4e00-\u9fff]/u, text);
});

test("M7.7 one external tree resolves nested routes in every desktop and drawer layout", () => {
  const groups = [
    { key: "team", label: "Team", items: [{ key: "home", label: "Home" }] },
    { key: "settings", label: "Settings", items: [], sections: [{ title: "System", items: [
      { key: "folder", label: "Folder", children: [{ key: "roles", label: "Roles" }] },
    ] }] },
  ];
  const { available, active, pages, selected } = resolveNavigation(groups, "roles");
  assert.deepEqual([...pages.keys()], ["home", "roles"]);
  assert.equal(selected.key, "roles");
  assert.equal(active.key, "settings");
  for (const layout of layouts) {
    for (const narrow of [true, false]) {
      const { mode, split } = navigationMode(layout, narrow);
      const { sections } = workspaceSidebar(available, active, mode);
      assert.equal(sections.length, split ? 1 : 2);
      assert.equal(sections.at(-1).items[0].children[0].key, "roles");
    }
  }
});

const keys = state => state.tabs.map(tab => tab.key).join("");
const tabs = [..."abcde"].map(key => Object.freeze({ key, label: key, pinned: key === "a", dirty: key === "c" }));
const state = Object.freeze({ active: "c", tabs: Object.freeze(tabs) });

test("M7.7 pin and reorder respect boundaries, opening a duplicate preserves its draft", () => {
  const pinned = updateWorkspace(state, { type: "pin", key: "d" });
  assert.equal(keys(pinned), "adbce");
  assert.equal(keys(updateWorkspace(pinned, { type: "move", key: "b", to: 0 })), "adbce");
  assert.equal(keys(updateWorkspace(pinned, { type: "move", key: "b", to: 4 })), "adceb");
  assert.equal(updateWorkspace(pinned, { type: "pin", key: "d" }).tabs[1].pinned, false);
  const opened = updateWorkspace(state, { type: "open", tab: { key: "c", label: "C" } });
  assert.equal(opened.tabs, state.tabs);
  assert.equal(opened.tabs[2].dirty, true);
  assert.equal(keys(updateWorkspace(opened, { type: "open", tab: { key: "f", label: "F" } })), "abcdef");
  assert.equal(updateWorkspace(state, { type: "select", key: "missing" }), state);
});

test("M7.7 close proposals preserve pins and provide a stable next page without mutating a cancelled draft", () => {
  for (const [type, remaining, active] of [["closeBefore", "acde", "c"], ["closeAfter", "abc", "c"],
    ["closeOthers", "ac", "c"], ["closeAll", "a", "a"], ["close", "abde", "d"]]) {
    const next = updateWorkspace(state, { type, key: "c" });
    assert.equal(keys(next), remaining);
    assert.equal(next.active, active);
    assert.equal(closeTargets(tabs, "c", type).some(tab => tab.dirty), !remaining.includes("c"));
  }
  assert.equal(keys(state), "abcde");
  assert.equal(state.active, "c");
  assert.equal(updateWorkspace(state, { type: "close", key: "a" }), state);
  assert.equal(updateWorkspace({ tabs: [tabs[2]], active: "c" }, { type: "closeAll", key: "c" }).active, undefined);
});

test("M7.7 late completions and duplicate starts cannot overwrite the latest navigation", () => {
  const pending = navigationState({ id: 1, status: "loading" }, { id: 2, status: "loading" });
  for (const status of ["loading", "failed", "done"]) assert.equal(navigationState(pending, { id: 1, status }), pending);
  const failed = navigationState(pending, { id: 2, status: "failed" });
  assert.equal(failed.status, "failed");
  assert.equal(navigationState(failed, { id: 2, status: "done" }), failed);
  const retry = navigationState(failed, { id: 3, status: "loading" });
  assert.equal(navigationState(retry, { id: 3, status: "done" }).status, "done");
});
