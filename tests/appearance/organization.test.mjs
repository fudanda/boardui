import test from "node:test";
import assert from "node:assert/strict";
import { dependencies } from "./inventory.mjs";
import { localEntries, slugOf } from "../../components/application/docs/components-index.ts";
import { translateChinese } from "../../components/foundations/language/messages.ts";
import { departments, menus } from "../../components/application/enterprise/hierarchy-model.ts";
import { initialRoles, scopeValid, setUserRoles } from "../../components/application/enterprise/roles.ts";
import { indexTree, projectTree, visibleRows } from "../../components/base/tree-view/model.ts";
import { changeSelection, matches, partialGrants, scopedDepartments, toggleGrant } from "../../components/application/organization/model.ts";

const tree = indexTree(menus.map(item => ({ ...item, disabled: !item.enabled })));

test("M7.6 organization controls depend only on reusable components", () => {
  const graph = dependencies(["permissions", "transfer", "entity-picker", "user-display"].map(file =>
    "components/application/organization/" + file + ".tsx"));
  assert.deepEqual(graph.files.filter(f => /app-shell|\/enterprise\/|\/docs\/|team-members|^app\//.test(f)), []);
  assert.deepEqual(graph.packages.filter(p => ["next", "react-router", "react-router-dom"].includes(p)), []);
});

test("M7.6 includes eleven translated examples and a local role management template", () => {
  const slugs = ["transfer", "tree-transfer", "entity-picker", "user-picker", "role-picker", "department-picker",
    "permission-tree", "permission-picker", "data-scope-picker", "user-display", "user-preview-card", "role-management"];
  const entries = localEntries.filter(item => slugs.includes(slugOf(item)));
  assert.equal(entries.length, 12);
  for (const label of entries.flatMap(item => [item.name, item.description])) assert.doesNotMatch(translateChinese(label), /[a-z]/i, label);
});

test("C61–C64 filtering and bidirectional moves keep hidden, missing and locked identities", () => {
  const rows = [{ id: "1", label: "John", keywords: "Engineering" }, { id: "2", label: "Lee" },
    { id: "3", label: "John Doe", disabled: true }];
  assert.equal(matches(rows[0], " ENGINEERING "), true);
  const value = ["legacy", "2"];
  const visible = rows.filter(row => matches(row, "john"));
  assert.deepEqual(changeSelection(value, visible, true), ["legacy", "2", "1"]);
  assert.deepEqual(changeSelection(["1", "legacy", "2", "3"], visible, false), ["legacy", "2", "3"]);
  assert.deepEqual(value, ["legacy", "2"]);
});

test("C65 no restriction, an empty scope and a subtree are distinct", () => {
  const index = indexTree(departments);
  assert.equal(scopedDepartments(index).length, departments.length);
  assert.deepEqual(scopedDepartments(index, []), []);
  const engineering = scopedDepartments(index, ["eng", "web"]);
  assert.deepEqual(engineering.map(row => row.id), ["eng", "platform", "web", "qa"]);
  assert.equal(engineering[0].parentId, null);
  assert.equal(index.byId.get("eng").parentId, "hq");
});

test("C66 user assignment preserves the immutable role and unrelated users", () => {
  const user = "john.clarkson@example.com";
  const updated = setUserRoles(initialRoles, user, ["analyst"]);
  assert.deepEqual(updated.filter(row => row.members.includes(user)).map(row => row.id), ["analyst", "system"]);
  assert.equal(updated[3], initialRoles[3]);
  assert.equal(updated[1], initialRoles[1]);
  assert.ok(!setUserRoles(updated, "other", ["system"])[3].members.includes("other"));
});

test("C67 one explicit button stays the only grant after display, filter and save", () => {
  const grants = Object.freeze([...initialRoles[0].menus]);
  assert.deepEqual(grants, ["admin.users.edit"]);
  const expected = new Set(["admin", "admin.organization", "admin.users"]);
  assert.deepEqual(partialGrants(tree, grants), expected);
  const filtered = projectTree(tree, "admin.users.edit");
  assert.deepEqual(filtered.included, new Set([...expected, "admin.users.edit"]));
  assert.deepEqual(partialGrants(tree, grants), expected);
  assert.deepEqual(JSON.parse(JSON.stringify(grants)), ["admin.users.edit"]);
  assert.deepEqual(partialGrants(tree, ["admin.users.edit", "admin.users.create"]), expected);
});

test("C67 explicit branch operations are independent of filtering and cannot add disabled grants", () => {
  const one = toggleGrant(tree, [], "admin.users", true, false);
  assert.deepEqual(one, ["admin.users"]);
  const full = toggleGrant(tree, one, "admin", true, true);
  assert.ok(full.includes("admin.users.create") && full.includes("admin.users.edit"));
  assert.ok(!full.includes("admin.audit"));
  assert.equal(partialGrants(tree, full).size, 0);
  assert.deepEqual(toggleGrant(tree, full, "admin", false, true), []);
  assert.deepEqual(toggleGrant(tree, [], "admin.audit", true, true), []);
  assert.deepEqual(partialGrants(tree, ["admin.audit"]), new Set(["admin"]));
});

test("C67 supplied linkage can add a menu path but cannot unlock disabled or unknown keys", () => {
  const custom = toggleGrant(tree, ["legacy"], "admin.users.create", true, true,
    ({ id }) => [id, "admin.users", "admin.audit", "new-unknown"]);
  assert.deepEqual(new Set(custom), new Set(["legacy", "admin.users", "admin.users.create"]));
  assert.deepEqual(toggleGrant(tree, ["admin.audit"], "admin", false, true, () => []), ["admin.audit"]);
});

test("C68 bulk checks do not grant disabled permissions or erase locked grants", () => {
  assert.deepEqual(changeSelection([], tree.order, true).includes("admin.audit"), false);
  assert.deepEqual(changeSelection(["admin.users", "admin.audit"], tree.order, false), ["admin.audit"]);
});

test("C69 null and inherited scopes stay distinct, a specific scope requires departments", () => {
  assert.equal(initialRoles[2].scope, null);
  assert.deepEqual(initialRoles[0].scope, { mode: "inherit" });
  assert.ok(scopeValid(null) && scopeValid({ mode: "inherit" }));
  assert.ok(!scopeValid({ mode: "specific", departments: [] }));
  assert.ok(scopeValid({ mode: "specific", departments: ["support"] }));
});

test("virtual permission rows preserve offscreen grants, branch expansion and filtered ancestors", () => {
  const nodes = [{ id: "root", label: "Root" }, ...Array.from({ length: 59 }, (_, i) => ({
    id: "grant-" + i, parentId: "root", label: "Option " + i, disabled: i === 41,
  }))];
  const full = indexTree(nodes);
  const all = projectTree(full, "");
  const expanded = new Set(full.branches);
  const filtered = projectTree(full, "Option 58");
  assert.deepEqual(visibleRows(full, filtered.included, expanded).rows.map(n => n.id), ["root", "grant-58"]);
  assert.equal(visibleRows(full, all.included, new Set()).rows.length, 1);
  assert.equal(visibleRows(full, all.included, expanded).rows.length, 60);
  const selected = toggleGrant(full, ["old", "grant-58"], "root", true, true);
  assert.equal(selected.length, 60);
  assert.ok(!selected.includes("grant-41"));
  assert.deepEqual(toggleGrant(full, selected, "root", false, true), ["old"]);
});
