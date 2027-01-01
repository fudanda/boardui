import test from "node:test";
import assert from "node:assert/strict";
import { initialRecords, findRecords, recordPath } from "../../components/application/enterprise/extension-demo.ts";
import { localEntries, slugOf } from "../../components/application/docs/components-index.ts";
import { translateChinese } from "../../components/foundations/language/messages.ts";
import { dependencies } from "./inventory.mjs";

test("extension records reuse the public responsive shell, table, record links, details and form", () => {
  const demo = dependencies(["components/application/enterprise/extension-records.tsx"]);
  for (const item of ["application/page-layout/extension-layout", "application/page-layout/page-container",
    "application/configuration/details", "application/pro-table/pro-table", "application/pro-form/pro-form",
    "base/feedback/details", "application/analytics/presentation"]) {
    assert.ok(demo.files.includes("components/" + item + ".tsx"), item);
  }
  const graph = dependencies(["components/application/page-layout/extension-layout.tsx"]);
  assert.deepEqual(graph.files.filter(name => /extension-demo|extension-records|app-shell|\/docs\/|^app\//.test(name)), []);
  const entry = localEntries.find(item => slugOf(item) === "extension-records");
  assert.ok(entry);
  for (const text of [entry.name, entry.description, "Standalone layout", "Exit standalone layout", "Edit record",
    "Record not found", "Back to list", "Region", "Record details", "Record ID"]) {
    assert.doesNotMatch(translateChinese(text), /[a-z]/i, text);
  }
});

test("details are hidden under the list route and back preserves the layout and other search parameters", () => {
  const path = "/enterprise/extensions";
  assert.equal(recordPath(path, "", "1", false), path + "?id=1");
  assert.equal(recordPath(path, "id=1", "1", true), path + "?id=1&layout=standalone");
  assert.equal(recordPath(path, "id=1&layout=standalone", null, true), path + "?layout=standalone");
  assert.equal(recordPath(path, "layout=standalone", null, false), path);
  assert.equal(recordPath(path, "id=404&page=3", null, false), path + "?page=3");
});

test("record search accepts IDs, codes, names and optional regions without modifying source data", () => {
  assert.deepEqual(findRecords(initialRecords, " ML-003  "), [initialRecords[2]]);
  assert.deepEqual(findRecords(initialRecords, "northwind"), [initialRecords[0]]);
  assert.deepEqual(findRecords(initialRecords, "SHANGHAI"), [initialRecords[0]]);
  assert.deepEqual(findRecords(initialRecords, "4"), [initialRecords[3]]);
  assert.deepEqual(findRecords(initialRecords, "absent"), []);
  assert.deepEqual(findRecords(initialRecords, ""), initialRecords);
});
