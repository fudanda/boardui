import test from "node:test";
import assert from "node:assert/strict";
import { dependencies } from "./inventory.mjs";
import { localEntries, slugOf } from "../../components/application/docs/components-index.ts";
import { translateChinese } from "../../components/foundations/language/messages.ts";
import { checkStates, indexTree, projectTree, subtreeKeys, toggleCheck, visibleRows } from "../../components/base/tree-view/model.ts";
import { loadPage } from "../../components/base/combobox/async-options.ts";
import { changeKind, childKind, departments, hierarchyErrors, menus, newItem, parentIssue } from "../../components/application/enterprise/hierarchy-model.ts";

test("the hierarchy table and menu icons do not ship demo records, site navigation or sample profiles", () => {
  const graph = dependencies([
    "components/application/enterprise/hierarchy-table.tsx",
    "components/application/enterprise/menu-icons.ts",
  ]);
  assert.deepEqual(graph.files.filter(f => /app-shell|hierarchy-(management|model)|\/docs\/|sample-team|^app\//.test(f)), []);
  assert.deepEqual(graph.packages.filter(p => ["next", "react-router", "react-router-dom"].includes(p)), []);
});

test("M7.5 exports do not depend on app routes, catalog code or sample data", () => {
  const entries = ["application/pro-table/tree-table", "base/tree-view/tree-view", "base/tree-select/tree-select",
    "base/combobox/async-select", "base/icon-picker/icon-picker", "base/feedback/dict-tag"];
  const graph = dependencies(entries.map(name => "components/" + name + ".tsx"));
  assert.deepEqual(graph.files.filter(f => /app-shell|\/enterprise\/|\/docs\/|sample-team|^app\//.test(f)), []);
  assert.deepEqual(graph.packages.filter(p => ["next", "react-router", "react-router-dom"].includes(p)), []);
  const slugs = ["tree-table", "tree-view", "tree-select", "multi-tree-select", "icon-picker", "async-select", "dict-tag"];
  const examples = localEntries.filter(item => slugs.includes(slugOf(item)));
  assert.equal(examples.length, slugs.length);
  for (const label of examples.flatMap(item => [item.name, item.description])) assert.doesNotMatch(translateChinese(label), /[a-z]/i, label);
});

test("C17 unsorted data preserves siblings, missing parents remain visible and cycles fail early", () => {
  const child = { id: "child", parentId: "root", label: "Child" };
  const root = { id: "root", label: "Root" };
  const orphan = { ...child, id: "partial", parentId: "missing" };
  assert.deepEqual(indexTree([child, root, orphan]).order, [root, child, orphan]);
  assert.throws(() => indexTree([child, { ...root, parentId: "child" }]), /Circular/);
  assert.throws(() => indexTree([root, root]), /unique/);
  assert.throws(() => indexTree([{ ...root, id: "" }]), /nonempty/);
});

test("C17 C57 search includes the full ancestor path without matching unrelated siblings", () => {
  const tree = indexTree(departments);
  const results = projectTree(tree, "  frontEND  ");
  assert.deepEqual([...results.matches], ["web"]);
  const { levels, rows } = visibleRows(tree, results.included, new Set(results.branches));
  assert.deepEqual(rows.map(node => node.id), ["hq", "eng", "web"]);
  assert.equal(levels.get("web"), 3);
  assert.equal(visibleRows(tree, results.included, new Set()).rows.length, 1);
  assert.deepEqual(projectTree(tree, "", node => !node.enabled).included, new Set(["growth", "ops"]));
  assert.equal(projectTree(tree, "unmatched").included.size, 0);
});

test("C57 C59 cascade uses hidden siblings, preserves locked and external keys and allows independent checks", () => {
  const tree = indexTree(departments.map(node => ({ ...node, disabled: !node.enabled })));
  const original = ["ops", "external"];
  const one = toggleCheck(tree, original, "marketing", true);
  assert.equal(checkStates(tree, one, true).get("growth"), "mixed");
  const both = toggleCheck(tree, one, "support", true);
  assert.ok(both.includes("growth"));
  assert.deepEqual(toggleCheck(tree, both, "growth", true), original);
  assert.deepEqual(toggleCheck(tree, [], "ops", true), []);
  assert.deepEqual(toggleCheck(tree, [], "growth", false), ["growth"]);
  assert.deepEqual(new Set(toggleCheck(tree, [], "growth", true)), new Set(["growth", "marketing", "support"]));
  const partial = toggleCheck(tree, toggleCheck(tree, [], "hq", true), "web", true);
  for (const id of ["eng", "hq"]) {
    assert.equal(checkStates(tree, partial, true).get(id), "mixed");
    assert.ok(!partial.includes(id));
  }
});

test("C58 department moves reject descendants, self, disabled and missing parents", () => {
  const tree = indexTree(departments);
  const item = tree.byId.get("eng");
  const descendants = subtreeKeys(tree, item.id);
  assert.equal(parentIssue(item, item, descendants), "Current item");
  assert.equal(parentIssue(tree.byId.get("web"), item, descendants), "Descendant");
  assert.equal(parentIssue(tree.byId.get("ops"), item, descendants), "Disabled");
  for (const parentId of ["web", "eng", "missing"]) {
    assert.ok(hierarchyErrors({ ...item, parentId }, departments, descendants).message);
  }
  assert.deepEqual(hierarchyErrors({ ...item, parentId: "product" }, departments, descendants), { fields: {}, message: undefined });
});

test("menu kind changes clear incompatible parents, icons and routes and reject duplicates", () => {
  const tree = indexTree(menus);
  const page = tree.byId.get("admin.users");
  const action = changeKind(page, "Action", tree.byId.get(page.parentId));
  assert.equal(action.parentId, null);
  assert.equal(action.icon, null);
  assert.equal(action.path, "");
  assert.ok(hierarchyErrors(action, menus, new Set()).message);
  assert.equal(childKind(action), null);
  assert.equal(childKind(page), "Action");
  assert.equal(childKind(tree.byId.get("admin.audit")), null);
  const duplicate = { ...newItem("Menu page", "admin"), code: page.code.toUpperCase(), path: page.path };
  assert.deepEqual(Object.keys(hierarchyErrors(duplicate, menus, new Set()).fields), ["code", "path"]);
});

test("C60 pages deduplicate by key, refresh labels and reset results on a new query", async () => {
  const { signal } = new AbortController();
  const old = [{ id: "1", label: "One" }, { id: "2", label: "Previous" }];
  const items = [{ id: "2", label: "Two" }, { id: "3", label: "Three" }];
  const load = async () => ({ items, hasMore: false });
  assert.deepEqual(await loadPage(load, signal, "", 2, old), { items: [old[0], ...items], hasMore: false });
  assert.deepEqual((await loadPage(load, signal, "new", 1, old)).items, items);
});

test("C60 even a loader ignoring cancellation cannot publish stale results", async () => {
  const late = Promise.withResolvers();
  const controller = new AbortController();
  const old = loadPage(() => late.promise, controller.signal, "old", 1, []);
  controller.abort();
  const latest = { items: [{ id: "2", label: "New" }], hasMore: false };
  assert.deepEqual(await loadPage(async () => latest, new AbortController().signal, "new", 1, []), latest);
  late.resolve({ items: [], hasMore: true });
  await assert.rejects(old, { name: "AbortError" });
});
