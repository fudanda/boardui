import test from "node:test";
import assert from "node:assert/strict";
import { initialCompanies, saveCompany } from "../../components/application/enterprise/companies.ts";
import { localEntries, slugOf } from "../../components/application/docs/components-index.ts";
import { translateChinese } from "../../components/foundations/language/messages.ts";
import { dependencies } from "./inventory.mjs";

test("public enterprise form shares drawer controls and the one-time receipt without importing demo records", () => {
  const graph = dependencies(["components/application/enterprise/enterprise-form.tsx", "components/application/enterprise/enterprise-table.tsx"]);
  for (const name of ["pro-form/pro-form.tsx", "pro-form/fields.tsx", "auth/access-tokens.tsx", "pro-table/pro-table.tsx", "pro-table/controls.tsx"]) {
    assert.ok(graph.files.includes("components/application/" + name));
  }
  assert.deepEqual(graph.files.filter(name => /\/enterprise\/(companies|enterprise-management)\.|app-shell|\/docs\/|^app\//.test(name)), []);
  const entry = localEntries.find(item => slugOf(item) === "platform-enterprises");
  assert.ok(entry);
  for (const text of [entry.name, entry.description, "First administrator", "Administrator account",
    "Use an existing account", "Create a new account", "Enterprise name", "Issue setup link", "Initial password setup link"]) {
    assert.doesNotMatch(translateChinese(text), /[a-z]/i, text);
  }
});

test("only a new administrator triggers the one-time setup step", () => {
  const values = { name: "Acorn", mode: "existing", administrator: "alex" };
  const existing = saveCompany(initialCompanies, "new", values);
  const fresh = saveCompany(initialCompanies, "new", { ...values, mode: "new" });
  assert.equal(existing.issue, false);
  assert.equal(fresh.issue, true);
  assert.equal(fresh.rows[0].administrator, "alex");
  assert.equal(fresh.rows[0].enabled, true);
  assert.equal(fresh.rows.length, initialCompanies.length + 1);
  assert.deepEqual(saveCompany(fresh.rows, "new", { ...values, name: "acorn" }),
    { error: "This enterprise name is already in use." });
});

test("reassignment preserves enterprise identity and skips external providers, including paused ones", () => {
  for (const row of initialCompanies) {
    const result = saveCompany(initialCompanies, row, { name: "Ignored", mode: "new", administrator: "new.admin" });
    assert.equal(result.issue, false);
    assert.deepEqual(result.rows, initialCompanies.map(item =>
      item === row && !item.external ? { ...item, administrator: "new.admin" } : item));
  }
});
