import { test } from "node:test";
import assert from "node:assert/strict";
import { matchesFilter, validFilter, invalidRule } from "../../components/application/data-tools/filters.ts";
import { viewNameError, snapshotView } from "../../components/application/data-tools/views.ts";
import { permissionChanges, textChanges, recordChanges, changeKind } from "../../components/application/data-tools/differences.ts";
import { prepareJson, logMask } from "../../components/application/analytics/model.ts";

const number = { id: "count", type: "number" };
const date = { id: "created", type: "date" };
const fields = [
  number, date, { id: "name", type: "text" },
  { id: "status", type: "choice", options: [{ id: "open" }, { id: "closed" }] },
];
test("FilterBuilder validates operators and combines AND with nested OR", () => {
  const root = { combinator: "and", rules: [
    { field: "status", operator: "eq", value: "open" },
    { combinator: "or", rules: [
      { field: "count", operator: "lt", value: "10" },
      { field: "name", operator: "startsWith", value: "A" },
    ] },
  ] };
  assert.ok(validFilter(fields, root));
  assert.ok(matchesFilter(fields, root, { status: "open", count: 3 }));
  assert.ok(matchesFilter(fields, root, { status: "open", count: 88, name: "Ann" }));
  assert.ok(!matchesFilter(fields, root, { status: "open", count: 88, name: "Jim" }));
  assert.ok(!matchesFilter(fields, root, { status: "closed", count: 3, name: "Ann" }));
  assert.ok(!matchesFilter(fields, root, { status: "open", count: null }));
  assert.ok(matchesFilter(fields, { combinator: "and", rules: [] }, {}));
  assert.ok(!validFilter(fields, { combinator: "and", rules: [{ combinator: "or", rules: [] }] }));
  assert.ok(!validFilter(fields, { combinator: "and", rules: [{ field: "gone", operator: "empty" }] }));
  assert.ok(!validFilter(fields, { combinator: "or", rules: [{ field: "status", operator: "eq", value: "gone" }] }));
});
test("FilterBuilder rejects stale types, invalid days and nonnumeric values", () => {
  assert.ok(invalidRule(number, { operator: "contains", value: "a" }));
  assert.ok(invalidRule(number, { operator: "lt", value: "0xFE" }));
  assert.ok(invalidRule(date, { operator: "eq", value: "2025-02-29" }));
  assert.equal(invalidRule(date, { operator: "gt", value: "2024-02-29" }), undefined);
  assert.equal(invalidRule(number, { operator: "ne", value: "0" }), undefined);
  assert.equal(invalidRule(number, { operator: "empty", value: "" }), undefined);
});
test("SavedViews retains independent filters and column settings with normalized names", () => {
  const draft = { filters: { team: ["R&D"] }, sort: { id: "name", descending: true },
    pageSize: 50, columns: { hidden: ["id"], widths: { name: 230 }, density: "compact" } };
  const saved = snapshotView(draft);
  assert.deepEqual(saved, draft);
  draft.filters.team.pop();
  draft.columns.widths.name = 100;
  draft.sort.descending = false;
  assert.deepEqual(saved.filters.team, ["R&D"]);
  assert.equal(saved.columns.widths.name, 230);
  assert.equal(saved.sort.descending, true);
  const list = [{ id: "1", name: "Demo" }];
  assert.ok(viewNameError(list, "  "));
  assert.ok(viewNameError(list, " ＤＥＭＯ "));
  assert.equal(viewNameError(list, "demo", "1"), undefined);
});
test("DiffViewer distinguishes absent, null, dotted keys, nested arrays and masked values", () => {
  const before = prepareJson({ "a.b": 1, a: { b: 2, authToken: "hideABC" }, items: [null] }, logMask);
  const after = prepareJson({ "a.b": "1", a: { b: 3, authToken: "hideDEF" }, items: [] }, logMask);
  const diff = recordChanges(before.value, after.value);
  assert.doesNotMatch(JSON.stringify(diff), /hideABC|hideDEF/);
  assert.deepEqual(diff.map(item => [item.path, changeKind(item)]), [
    ['["a.b"]', "Changed"], ["a.b", "Changed"], ["a.authToken", "Unchanged"], ["items[0]", "Removed"],
  ]);
  assert.equal(changeKind(recordChanges({ field: null }, { field: "null" }, false)[0]), "Changed");
});
test("TextDiff aligns inserts and removals and bounds long line matrices", () => {
  assert.deepEqual(textChanges("a\r\nb\r\nc", "a\nx\nb").map(changeKind), ["Unchanged", "Added", "Unchanged", "Removed"]);
  assert.deepEqual(textChanges("old", "new").map(changeKind), ["Changed"]);
  assert.deepEqual(textChanges("", "new").map(changeKind), ["Added"]);
  assert.equal(textChanges("a\n".repeat(1800), "b\n".repeat(1800)).length, 1801);
});
test("PermissionDiff ignores duplicates and grant ordering", () => {
  const diff = permissionChanges(["read", "write", "read"], ["delete", "read"]);
  assert.deepEqual(diff.map(changeKind), ["Unchanged", "Removed", "Added"]);
});
