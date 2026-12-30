import assert from "node:assert/strict";
import test from "node:test";
import { dependencies } from "./inventory.mjs";
import { localEntries, slugOf } from "../../components/application/docs/components-index.ts";
import { translateChinese } from "../../components/foundations/language/messages.ts";
import { asEdit, asRecord, clearReplacements, effectivePolicy, fieldValue, resetPolicies, visiblePolicies }
  from "../../components/application/configuration/model.ts";

test("M7.9 public controls do not import site routing, pages or examples", () => {
  const graph = dependencies(["schema-form", "settings", "policy-editor", "details"].map(name =>
    "components/application/configuration/" + name + ".tsx"));
  assert.deepEqual(graph.files.filter(f => /application\/(app-shell|enterprise|docs|team-settings)\/|^app\//.test(f)), []);
  assert.deepEqual(graph.packages.filter(name => ["next", "react-router", "react-router-dom"].includes(name)), []);
});

test("M7.9 catalogue has ten translated controls and a local configuration example", () => {
  const ids = ["schema-form","detail-panel","entity-reference","relation-panel","settings-layout","settings-section","setting-row","settings-card","policy-editor","version-info","configuration-records"];
  const entries = localEntries.filter(item => ids.includes(slugOf(item)));
  assert.deepEqual(entries.map(slugOf).sort(), ids.sort());
  for (const item of entries) {
    for (const text of [item.name, item.description]) {
      assert.match(translateChinese(text), /[\u4e00-\u9fff]/u);
      assert.doesNotMatch(translateChinese(text), /[a-z]{2,}/);
    }
  }
  assert.equal(translateChinese("Enable connector"), "启用连接器");
});

test("C48 save sanitizes nested write-only data without mutating the request or losing unrelated fields", () => {
  const fields = [{ name: "token", type: "sensitive" }, { name: "nested", type: "object",
    fields: [{ name: "key", type: "sensitive" }] }];
  const values = { token: { action: "clear" }, nested: { key: { action: "replace", value: "fictional" }, n: 0 },
    flag: false, tags: ["sample"], extra: { key: "public" } };
  const clean = clearReplacements(fields, values);
  assert.deepEqual(clean, { ...values, token: { action: "keep" }, nested: { key: { action: "keep" }, n: 0 } });
  assert.equal(values.nested.key.value, "fictional");
  assert.equal(JSON.stringify(clean).includes("fictional"), false);
  assert.deepEqual(clearReplacements(fields, {}), {});
});

test("C48 keys are local to the record, malformed sensitive edits never become a replacement", () => {
  assert.equal(fieldValue({}, "constructor"), undefined);
  assert.deepEqual(asRecord(["not a record"]), {});
  assert.deepEqual(asEdit("masked"), { action: "keep" });
  assert.deepEqual(asEdit({ action: "replace", value: false }), { action: "keep" });
  assert.deepEqual(asEdit({ action: "replace", value: "" }), { action: "replace", value: "" });
});

const rules = [
  { id: "parent", label: "Automatic", inheritedValue: "on", defaultValue: "off" },
  { id: "time", label: "Timeout", defaultValue: "30", when: { id: "parent", equals: "on" } },
  { id: "notice", label: "Reminder", description: "Notify first", defaultValue: "on", when: { id: "time", equals: "30" } },
  { id: "locked", label: "Audit", readOnly: true, defaultValue: "on" },
];

test("C123 explicit overrides precede inheritance and defaults, including falsy identifiers", () => {
  assert.equal(effectivePolicy(rules[0], {}), "on");
  assert.equal(effectivePolicy(rules[0], { parent: "off" }), "off");
  assert.equal(effectivePolicy(rules[1], {}), "30");
  assert.equal(effectivePolicy(rules[1], { time: "" }), "");
});

test("C123 filtering follows active parent chains, ignores cycles and never changes overrides", () => {
  const picks = { time: "30" };
  assert.deepEqual(visiblePolicies(rules, picks, " NOTIFY "), [rules[2]]);
  assert.deepEqual(visiblePolicies(rules, { ...picks, parent: "off" }, ""), [rules[0], rules[3]]);
  const cyclic = [{ ...rules[0], when: { id: "time", equals: "30" } }, rules[1]];
  assert.deepEqual(visiblePolicies(cyclic, {}, ""), []);
  assert.deepEqual(visiblePolicies([rules[1]], {}, ""), []);
  assert.deepEqual(picks, { time: "30" });
});

test("C123 reset preserves read-only and unknown keys without mutating the draft", () => {
  const values = { parent: "off", time: "60", locked: "off", extension: "x" };
  assert.deepEqual(resetPolicies(rules, values), { locked: "off", extension: "x" });
  assert.equal(values.time, "60");
});
