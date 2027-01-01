import test from "node:test";
import assert from "node:assert/strict";
import { CalendarDate } from "@internationalized/date";
import { dependencies } from "./inventory.mjs";
import { collapsedColumns, columnOrder, pageBounds, summarize, tablePreference, tableWidths, updateSelection } from "../../components/application/pro-table/model.ts";
import { createSessions, endSessions, initialFilters, listSessions } from "../../components/application/enterprise/sessions.ts";

test("enterprise controls have no host router, example, or session dependency", () => {
  const { files, packages } = dependencies([
    "components/application/pro-table/pro-table.tsx", "components/application/pro-table/virtual-table.tsx",
    "components/application/query-filter/query-filter.tsx", "components/base/feedback/details.tsx",
  ]);
  assert.deepEqual(files.filter(f => /app-shell|\/enterprise\/|\/docs\/|^app\//.test(f)), []);
  assert.deepEqual(packages.filter(p => ["next", "react-router", "react-router-dom"].includes(p)), []);
});

test("preferences migrate missing and duplicate IDs, constrain widths and protect primary/actions", () => {
  const columns = [{ id: "name", minWidth: 128 }, { id: "title" }, { id: "actions", required: true }];
  const p = tablePreference(columns, {
    order: ["title", "old", "title"], hidden: ["title", "actions", "name"], pinned: ["old", "name"],
    widths: { name: -3, title: 1200, actions: NaN }, striped: "false", density: "obsolete",
  });
  assert.deepEqual(p.order, ["title", "name", "actions"]);
  assert.deepEqual(p.hidden, ["title"]);
  assert.deepEqual(p.pinned, ["name"]);
  assert.deepEqual({ ...p.widths }, { name: 128, title: 640, actions: 160 });
  assert.equal(p.striped, false);
  assert.equal(p.density, "inherit");
  assert.deepEqual(tablePreference(columns, JSON.parse(JSON.stringify(p))), p);
  assert.deepEqual(tablePreference(columns, { order: "corrupted" }), tablePreference(columns));
});

test("container column thresholds preserve actions, active sort, pinned and manually revealed fields", () => {
  const columns = [
    { id: "name" }, { id: "code" }, { id: "status", required: true }, { id: "scope" },
    { id: "time" }, { id: "memo" }, { id: "actions", pinEnd: true },
  ].map(col => ({ ...col, hideBelow: 900 }));
  const prefs = tablePreference(columns, { pinned: ["scope"], hidden: ["memo"] });
  assert.deepEqual(collapsedColumns(columns, prefs, 0, []), []);
  assert.deepEqual(collapsedColumns(columns, prefs, 900, []), []);
  assert.deepEqual(collapsedColumns(columns, prefs, 899, []), ["code", "time"]);
  assert.deepEqual(collapsedColumns(columns, prefs, 375, ["code"], "time"), []);
  assert.deepEqual(prefs.hidden, ["memo"]);
});

test("settings follow pinned groups without losing the underlying order on unpin", () => {
  const columns = ["name", "code", "type", "status"].map(id => ({ id }));
  const prefs = tablePreference(columns, { pinned: ["status", "name"], hidden: ["type"], striped: true, bordered: true });
  assert.deepEqual(columnOrder(prefs), ["name", "status", "code", "type"]);
  assert.deepEqual(columnOrder({ ...prefs, pinned: [] }), ["name", "code", "type", "status"]);
  assert.equal(prefs.striped, true);
  assert.equal(prefs.bordered, true);
});

test("resizing a stretched column uses its rendered width and moves spare space to the next automatic column", () => {
  const cols = [{ id: "name", width: 300, pinned: true }, { id: "code", width: 194 }, { id: "type", width: 112 }];
  const initial = tablePreference(cols);
  assert.deepEqual(tableWidths(cols, initial, 802), { name: 300, code: 390, type: 112 });
  const smaller = tablePreference(cols, { widths: { code: 382 }, resized: ["code", "obsolete"] });
  assert.deepEqual(smaller.resized, ["code"]);
  assert.deepEqual(tableWidths(cols, smaller, 802), { name: 300, code: 382, type: 120 });
  assert.deepEqual(tableWidths(cols, smaller, 320), { name: 300, code: 382, type: 112 });
  assert.deepEqual(tableWidths(cols, tablePreference(cols, { widths: { code: 398 } }), 802),
    { name: 300, code: 398, type: 112 });
  assert.equal(tableWidths(cols, tablePreference(cols, { resized: ["code"] }), 802).code, 194);
  assert.equal(tableWidths(cols, initial, 802).code, 390);
  assert.equal(tableWidths(cols, initial, 802.8).code, 390);
});

test("selection respects scope and excludes locked rows and stale IDs on the current page", () => {
  const args = [["other", "locked"], ["a", "b"], ["a", "locked", "unknown", "a"], true];
  assert.deepEqual(updateSelection(...args, "page", ["locked"]), ["a"]);
  assert.deepEqual(updateSelection(...args, "across", ["locked"]), ["other", "a"]);
  assert.deepEqual(updateSelection(["other", "a"], ["a"], ["a"], false, "across"), ["other"]);
});

test("page boundaries and summaries preserve zero but skip unavailable values", () => {
  assert.deepEqual(pageBounds(5, 10, 40), { page: 4, pages: 4, pageSize: 10 });
  assert.deepEqual(pageBounds(0, 0, 0), { page: 1, pages: 1, pageSize: 1 });
  assert.equal(summarize([], "sum"), null);
  assert.equal(summarize([null, 0, 4, NaN], "average"), 2);
  assert.equal(summarize([0, -2, 2, Infinity], "sum"), 0);
});

const rows = createSessions(new Date(2026, 1, 1, 0, 0).getTime());
const query = { page: 1, pageSize: 10 };
const search = (extra, page = query) => listSessions(rows, { ...initialFilters, ...extra }, page, 0);
test("local dates include both bounds, duration accepts 0, keyword works in either locale", () => {
  const day = new CalendarDate(2026, 2, 1);
  assert.equal(search({ dates: { start: day, end: day } }).total, 1);
  assert.equal(search({ dates: { start: day.subtract({ days: 1 }), end: day } }).total, 41);
  assert.equal(search({ minutes: { min: 0, max: 0 } }).total, 1);
  assert.equal(search({ keyword: "林若安", device: "Desktop" }).total, 1);
  assert.equal(search({ keyword: "  rINA lin " }).total, 3);
  assert.equal(search({ keyword: "林若安", status: "Idle" }).total, 1);
  assert.equal(search({ keyword: "nothing" }).total, 0);
});

test("server sorts before slicing, sign-out applies to the selected scope only", () => {
  const result = search({}, { ...query, page: 2, sort: { id: "minutes", descending: true } });
  assert.equal(result.total, 41);
  assert.equal(result.data[0].id, rows[30].id);
  assert.equal(result.data.length, 10);
  assert.equal(endSessions(rows, rows[0], "single").length, 40);
  const remaining = endSessions(rows, rows[0], "all");
  assert.equal(remaining.length, 38);
  assert.ok(remaining.every(r => r.user !== rows[0].user));
  assert.equal(rows.length, 41);
});

test("a small container deficit fits automatic columns without changing saved or pinned widths", () => {
  const cols = [{ id: "name", width: 180, pinned: true }, { id: "code", width: 160, minWidth: 155 },
    { id: "state", width: 116 }, { id: "actions", width: 170, pinEnd: true }];
  const original = tablePreference(cols);
  const preferred = { name: 180, code: 160, state: 116, actions: 170 };
  assert.deepEqual(tableWidths(cols, original, 605), { name: 180, code: 155, state: 100, actions: 170 });
  assert.deepEqual(tableWidths(cols, original, 604), preferred);
  assert.deepEqual(tableWidths(cols, original, 626), preferred);
  assert.deepEqual(tableWidths(cols, tablePreference(cols, { resized: ["code"] }), 605), preferred);
  assert.deepEqual({ ...original.widths }, preferred);
});
