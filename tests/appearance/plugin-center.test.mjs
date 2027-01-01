import test from "node:test";
import assert from "node:assert/strict";
import { changeEnterprise, changePackage } from "../../components/application/enterprise/plugin-demo.ts";
import { localEntries, slugOf } from "../../components/application/docs/components-index.ts";
import { translateChinese } from "../../components/foundations/language/messages.ts";
import { dependencies } from "./inventory.mjs";

test("plugin catalog shares installed-plugin UI without publishing example data or handlers", () => {
  const graph = dependencies(["components/application/enterprise/plugin-catalog.tsx"]);
  for (const item of ["application/settings/plugin-row", "application/settings/settings-rows", "base/search-field/search-field",
    "base/switch/switch"]) {
    assert.ok(graph.files.includes("components/" + item + ".tsx"), item);
  }
  assert.deepEqual(graph.files.filter(name => /settings-plugins-data|plugin-demo|plugin-center|app-shell|\/docs\/|^app\//.test(name)), []);
  const settings = dependencies(["components/application/settings/settings-plugins.tsx"]);
  assert.ok(settings.files.includes("components/application/settings/plugin-row.tsx"));
  const entry = localEntries.find(item => slugOf(item) === "plugin-center");
  assert.ok(entry);
  for (const text of [entry.name, entry.description, "Platform packages", "Search plugins", "Plugin scope", "Upgrade plugin",
    "Roll back version", "Installed", "Not installed", "No plugins available", "Available plugins will appear here."]) {
    assert.doesNotMatch(translateChinese(text), /[a-z]/i, text);
  }
});

const sample = { id: "sample", installed: false, version: "1.0", next: "1.1", northwind: false, maple: false };

test("demo package upgrade and rollback retain independent enterprise switches", () => {
  assert.equal(changePackage(sample, "upgrade"), sample);
  assert.equal(changeEnterprise(sample, "northwind", true), sample);
  const installed = changePackage(sample, "install");
  assert.equal(changeEnterprise(installed, "platform", true), installed);
  const active = changeEnterprise(installed, "maple", true);
  assert.equal(active.maple, true);
  assert.equal(active.northwind, false);
  const upgraded = changePackage(active, "upgrade");
  assert.equal(upgraded.version, "1.1");
  assert.equal(upgraded.previous, "1.0");
  assert.equal(upgraded.maple, true);
  assert.equal(changePackage(upgraded, "upgrade"), upgraded);
  const previous = changePackage(upgraded, "rollback");
  assert.equal(previous.version, "1.0");
  assert.equal(previous.next, "1.1");
  assert.equal(previous.maple, true);
  assert.equal(changePackage(previous, "rollback"), previous);
  const removed = changePackage(changeEnterprise(previous, "northwind", true), "uninstall");
  assert.equal(removed.installed || removed.northwind || removed.maple, false);
  assert.equal(changePackage(removed, "rollback"), removed);
});
