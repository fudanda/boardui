// Pass the JSONL files in execution order. Later observations supersede earlier attempts.
import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { localEntries, slugOf } from "../../../components/application/docs/components-index.ts";
import { themes, widths } from "./run.mjs";

const key = r => JSON.stringify([r.slug, r.variant, r.width, r.preset, r.mode, r.lang]);
const expected = new Map();
for (const entry of localEntries) {
  const slug = slugOf(entry);
  const doc = JSON.parse(await readFile(".fanoquench-ui-docs/" + slug + ".json", "utf8"));
  for (const variant of Object.keys(doc.snippets)) {
    for (const width of widths) for (const theme of themes) {
      const row = { slug, variant, width, ...theme };
      expected.set(key(row), row);
    }
  }
}

for (const path of process.argv.slice(2)) {
  for (const line of (await readFile(path, "utf8")).trim().split("\n").filter(Boolean)) {
    const record = JSON.parse(line);
    const row = expected.get(key(record));
    assert.ok(row, "Unexpected case " + key(record));
    row.action = record.action;
    row.method = record.action === "hover" || record.action === "change color" ||
      (record.slug === "multi-tree-select" && record.action === "choose item") ? "browser" : "DOM";
    row.control = record.control;
    row.attempts = (row.attempts || 0) + 1;
    row.error = record.error || (record.overflow ? "overflow " + record.overflow + "px" : "");
  }
}

const rows = [...expected.values()];
const totals = {};
for (const row of rows) {
  const status = row.error ? "failed" : row.action ? "passed" : "missing";
  row.status = status;
  totals[status] = (totals[status] ?? 0) + 1;
}
const columns = ["slug", "variant", "width", "preset", "mode", "lang", "action", "control", "method", "attempts", "status", "error"];
const cell = value => '"' + String(value ?? "").replaceAll('"', '""').replaceAll(/\r?\n/g, " ") + '"';
await writeFile("out/variant-results.csv", "\uFEFF" + [columns.join(","),
  ...rows.map(row => columns.map(col => cell(row[col])).join(","))].join("\r\n") + "\r\n");
console.log(rows.length, totals, "including", rows.filter(row => row.action === "display").length,
  "display cases and", rows.filter(row => row.action === "disabled").length, "disabled cases");
assert.equal(totals.passed, rows.length, "See out/variant-results.csv for missing or failed cases");
