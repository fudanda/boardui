import test from "node:test";
import assert from "node:assert/strict";
import { dependencies } from "./inventory.mjs";
import { hasErrors, omitErrors, sameValues, submitValues } from "../../components/application/pro-form/model.ts";
import { addTags } from "../../components/base/tag-input/model.ts";
import { translateChinese } from "../../components/foundations/language/messages.ts";
import { localEntries, slugOf } from "../../components/application/docs/components-index.ts";

test("M7.4 forms and editable rows are independent of routers and demonstration data", () => {
  const entries = ["application/pro-form/form", "application/pro-form/fields", "application/pro-form/pro-form",
    "application/pro-table/editable-table", "base/tag-input/tag-input", "base/check-card/check-card", "base/date-picker/date-time-picker"];
  const graph = dependencies(entries.map(path => "components/" + path + ".tsx"));
  assert.deepEqual(graph.files.filter(f => /app-shell|\/enterprise\/|\/docs\/|sample-team|^app\//.test(f)), []);
  assert.deepEqual(graph.packages.filter(p => ["next", "react-router", "react-router-dom"].includes(p)), []);
});

test("all thirteen form demos, field hints and actions have local Chinese copy", () => {
  const slugs = ["form", "form-field", "form-grid", "form-section", "editable-table", "pro-form", "modal-form",
    "drawer-form", "check-card", "date-time-picker", "tag-input", "form-list", "form-actions"];
  const examples = localEntries.filter(item => slugs.includes(slugOf(item)));
  assert.equal(examples.length, 13);
  for (const label of [...examples.flatMap(item => [item.name, item.description]), "This field is required.",
    "Discard unsaved changes?", "Use your work email.", "Duplicate tags skipped.", "Select date", "Edit user", "Add row"]) {
    assert.doesNotMatch(translateChinese(label), /[a-z]/i, label);
  }
});

test("C41 reverting values clears dirty state for nested list, date and optional fields", () => {
  const initial = { tags: ["Design"], active: false, when: new Date(0), contacts: [{ id: "1", email: "a@example.com" }] };
  assert.ok(sameValues(initial, structuredClone(initial)));
  assert.ok(sameValues({ x: null, y: 1 }, { y: 1, x: null }));
  for (const value of [0, "", null, undefined]) assert.ok(!sameValues(initial, { ...initial, active: value }));
  assert.ok(!sameValues(initial, { ...initial, when: new Date(1) }));
  assert.ok(!sameValues(initial, { ...initial, contacts: [] }));
});

test("C18 and C45 validate the complete row before async checks or save, allow retry", async () => {
  const row = { code: "valid" };
  const controller = new AbortController();
  const checks = new Map([["code", () => "required"], ["order", () => "positive"]]);
  let saves = 0;
  let calls = 0;
  const validate = async () => { if (++calls === 1) return { fields: { code: "duplicate" } }; };
  const save = async value => {
    assert.equal(value, row);
    if (++saves === 1) return { message: "failed" };
  };
  const submit = () => submitValues(row, controller.signal, checks, validate, save);
  assert.deepEqual({ ...(await submit()).fields }, { code: "required", order: "positive" });
  assert.equal(calls, 0);
  checks.clear();
  assert.deepEqual(await submit(), { fields: { code: "duplicate" } });
  assert.equal(saves, 0);
  assert.equal(hasErrors(await submit()), true);
  assert.equal(hasErrors(await submit()), false);
  assert.equal(saves, 2);
});

test("C45 ignored cancellation by a late validator cannot submit a stale record", async () => {
  const controller = new AbortController();
  let release;
  const pending = new Promise(resolve => { release = resolve; });
  let saves = 0;
  const first = submitValues({ id: "A" }, controller.signal, new Map(), () => pending, () => { saves++; });
  controller.abort();
  release();
  await assert.rejects(first, { name: "AbortError" });
  assert.equal(saves, 0);
});

test("C49 remove only the affected row errors, including a shared ID prefix", () => {
  const errors = { "aliases.1.email": "invalid", "aliases.10.email": "duplicate", email: "taken" };
  assert.deepEqual(omitErrors(errors, ["aliases.1"]), { "aliases.10.email": "duplicate", email: "taken" });
  assert.deepEqual(omitErrors(errors, ["aliases"]), { email: "taken" });
});

test("C52 pasted tags respect separators, case-insensitive uniqueness and maximum count", () => {
  const old = ["React"];
  assert.deepEqual(addTags(old, " react, 设计，产品；开发、销售\n开发\t", 4),
    { next: ["React", "设计", "产品", "开发"], duplicate: true, overflow: true });
  assert.deepEqual(old, ["React"]);
  assert.deepEqual(addTags([], " ,;\n"), { next: [], duplicate: false, overflow: false });
});
