import assert from "node:assert/strict";
import test from "node:test";
import { dependencies } from "./inventory.mjs";
import { localEntries, slugOf } from "../../components/application/docs/components-index.ts";
import { translateChinese } from "../../components/foundations/language/messages.ts";
import { clientName } from "../../components/base/feedback/session-client.ts";
import { expired, passwordProblem, sensitiveChange } from "../../components/application/auth/security-model.ts";
import { samplePasswordRules } from "../../components/application/team-settings/password-rules.ts";

test("M7.8 reusable controls have no router, page or sample account dependency", () => {
  const graph = dependencies(["security-forms", "sensitive", "sessions", "external-login", "captcha"]
    .map(name => "components/application/auth/" + name + ".tsx"));
  assert.deepEqual(graph.files.filter(f => /application\/(app-shell|enterprise|docs|team-settings)\/|^app\//.test(f)), []);
  assert.deepEqual(graph.packages.filter(name => ["next", "react-router", "react-router-dom"].includes(name)), []);
});

test("M7.8 all 12 controls and the security example have translated local catalogue entries", () => {
  const slugs = ["password-input", "password-strength", "sensitive-text", "sensitive-input", "secret-display",
    "session-client-tag", "login-form", "captcha-input", "external-login", "session-conflict-dialog",
    "session-list", "change-password-form", "authentication-security"];
  assert.deepEqual(localEntries.map(slugOf).filter(id => slugs.includes(id)).sort(), slugs.sort());
  for (const entry of localEntries.filter(entry => slugs.includes(slugOf(entry)))) {
    for (const text of [entry.name, entry.description]) assert.match(translateChinese(text), /[\u4e00-\u9fff]/u, text);
  }
});

test("C103 mask and blank replacement cannot be submitted as a new value", () => {
  const mask = "demo••••";
  assert.deepEqual(sensitiveChange({ action: "keep" }, mask), { action: "keep" });
  assert.deepEqual(sensitiveChange({ action: "clear" }, mask), { action: "clear" });
  for (const value of ["", mask]) assert.equal(sensitiveChange({ action: "replace", value }, mask), null);
  const edit = { action: "replace", value: " example " };
  assert.deepEqual(sensitiveChange(edit, mask), edit);
});

test("C106 known clients are mapped and missing or unrecognized devices use a fallback", () => {
  for (const name of ["Web", "Desktop", "Mobile", "Tablet"]) assert.equal(clientName(" " + name.toLowerCase()), name);
  for (const value of ["", "unregistered", "constructor", undefined]) assert.equal(clientName(value), "Unknown");
});

test("C114 a verification challenge expires at the deadline even before the next timer tick", () => {
  assert.equal(expired(undefined, 101), false);
  assert.equal(expired(100, 99), false);
  assert.equal(expired(100, 100), true);
  assert.equal(expired(0, 101), true);
});

test("C51 C118 required fields, all host rules and confirmation must pass before submit", () => {
  const rules = samplePasswordRules(label => label);
  const valid = "example-Ab12";
  assert.equal(passwordProblem("", valid, valid, rules), "Complete all password fields");
  for (const invalid of ["Short1!", "example-ab12", "Example-NoNumbers", "Example12345"]) {
    assert.equal(passwordProblem("demo", invalid, invalid, rules), "Meet every password requirement");
  }
  assert.equal(passwordProblem("demo", valid, valid + " ", rules), "Passwords do not match");
  assert.equal(passwordProblem("demo", valid, valid, rules), undefined);
  assert.equal(passwordProblem("demo", "x", "x", []), undefined);
});
