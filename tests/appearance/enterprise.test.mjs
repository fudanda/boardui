import test from "node:test";
import assert from "node:assert/strict";
import { CalendarDate } from "@internationalized/date";
import { dependencies } from "./inventory.mjs";
import { pageBounds, summarize, tablePreference, updateSelection } from "../../components/application/pro-table/model.ts";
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
