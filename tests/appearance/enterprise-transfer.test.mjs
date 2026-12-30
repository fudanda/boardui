import test from "node:test";
import assert from "node:assert/strict";
import { dependencies } from "./inventory.mjs";
import { localEntries, slugOf } from "../../components/application/docs/components-index.ts";
import { translateChinese } from "../../components/foundations/language/messages.ts";
import { fileProblem } from "../../components/base/file-upload/file-model.ts";
import { summarizeImport } from "../../components/application/data-transfer/model.ts";
import { applyUsers, exportUsers, previewUsers, userTemplate } from "../../components/application/enterprise/user-files.ts";

const original = { id: "u1", name: "Old", email: "one@example.com", role: "Admin", teams: ["Support"],
  contacts: [{ email: "secret@example.org" }], twoFactor: true, tags: ["private"], status: "Members" };
const all = [original];
const duplicate = "name,email\nNew,ONE@Example.com\n";
const create = () => ({ id: "u2", role: "Member", teams: ["Support"] });

test("M7.10 both reusable controls and bilingual examples are independent of site routes", () => {
  const slugs = ["import-dialog", "export-button"];
  const graph = dependencies(slugs.map(slug => "components/application/data-transfer/" + slug + ".tsx"));
  assert.deepEqual(graph.files.filter(f => /application\/(app-shell|enterprise|docs)\/|^app\//.test(f)), []);
  assert.deepEqual(graph.packages.filter(name => ["next", "react-router", "react-router-dom"].includes(name)), []);
  const items = localEntries.filter(entry => slugs.includes(slugOf(entry)));
  assert.equal(items.length, 2);
  for (const item of items) {
    for (const text of [item.name, item.description]) assert.match(translateChinese(text), /[\u4e00-\u9fff]/u);
  }
});

test("C97 selection checks extension, empty file and byte limit before preview", () => {
  const check = (name, size) => fileProblem({ name, size }, ["csv"], 15);
  assert.equal(check("sample.CSV", 15), undefined);
  for (const name of ["users.csv.txt", ".csv", "csv"]) assert.ok(check(name, 3));
  assert.ok(check("users.csv", 16));
  assert.ok(check("users.csv", 0));
});

test("C97 template and quoted values survive BOM, blank lines and escaped quotes", () => {
  const sample = previewUsers(userTemplate, "skip", all, "Support");
  assert.equal(summarizeImport(sample.rows).counts.create, 2);
  const { rows, payload } = previewUsers('\uFEFFname,email\r\n\r\n"Li, ""Alex""",alex@example.com\r\n', "skip", all, "Support");
  assert.deepEqual(rows, [{ row: 3, label: 'Li, "Alex"', status: "create" }]);
  assert.equal(all.length, 1);
  assert.equal(applyUsers(all, payload, create)[0].email, "alex@example.com");
});

test("C97 preview rejects bad headers, malformed quotes, excessive rows and empty files", () => {
  for (const text of ["", "name,email\n", "name,email,role\nAda,a@example.com,Admin",
    'name,email\n"unclosed,a@example.com', 'name,email\n"a"b,a@example.com', "name,email\n" + "a,a@example.com\n".repeat(501)]) {
    assert.ok(previewUsers(text, "skip", [], "all").error);
  }
});

test("C97 any row error blocks the whole batch including valid rows", () => {
  const { rows, payload } = previewUsers("name,email\nA,a@example.com\nB,A@example.com\n,C\nD,nope\nE,e@example.org,extra", "skip", all, "all");
  assert.deepEqual(rows.filter(row => row.status === "error").map(row => row.row), [3, 4, 5, 6]);
  assert.equal(summarizeImport(rows).canCommit, false);
  assert.equal(applyUsers(all, payload, create), all);
  assert.equal(summarizeImport([]).canCommit, false);
});

test("C97 skip cannot submit, update preserves ID, exact email, memberships and permissions", () => {
  const skipped = previewUsers(duplicate, "skip", all, "Support");
  assert.equal(summarizeImport(skipped.rows).canCommit, false);
  assert.equal(skipped.rows[0].status, "skip");
  for (const department of ["Engineering", "unassigned"]) {
    assert.equal(previewUsers(duplicate, "update", all, department).rows[0].status, "error");
  }
  const updated = previewUsers(duplicate, "update", all, "Support");
  assert.equal(updated.rows[0].status, "update");
  assert.equal(original.name, "Old");
  assert.deepEqual(applyUsers(all, updated.payload, create), [{ ...original, name: "New" }]);
  assert.equal(original.name, "Old");
});

test("C98 outputs only allowed fields for supplied rows, with email local parts removed in both formats", async () => {
  const rows = Array.from({ length: 11 }, (_, i) => ({ ...original, name: "User " + i }));
  for (const format of ["csv", "json"]) {
    const { name, blob } = exportUsers(rows, format, user => user.name);
    assert.equal(name, "users." + format);
    const text = await blob.text();
    assert.doesNotMatch(text, /one@|secret@|twoFactor|private|contacts|u1/);
    assert.equal(text.match(/\*\*\*@example\.com/g).length, 11);
    if (format === "json") assert.deepEqual(Object.keys(JSON.parse(text)[0]), ["name", "email", "role", "status"]);
    else assert.equal(text.trim().split("\r\n").length, 12);
  }
});

test("C98 CSV quotes delimiters, escapes double quotes and neutralizes spreadsheet formulas", async () => {
  const text = await exportUsers([original], "csv", () => ' =SUM(1,2)"').blob.text();
  assert.ok(text.includes('"\' =SUM(1,2)"""'));
});
