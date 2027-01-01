import { presets } from "../../styles/presets/presets.ts";
import assert from "node:assert/strict";
import postcss from "postcss";
import { dependencies, directories, inventory, read } from "./inventory.mjs";

const groups = {};
const gallery = read("components/application/docs/base-gallery.tsx");
for (const [, id, block] of gallery.matchAll(/<section id="group-([A-G])"([\s\S]*?)<\/section>/g)) {
  for (const [, name] of block.matchAll(/<Sample name="([\w-]+)"/g)) {
    assert.ok(!groups[name], name + " duplicated");
    groups[name] = id;
  }
}
assert.deepEqual(Object.keys(groups).sort(), directories);
const all = new Set();
const manifest = {};
const parts = code => [...new Set(Array.from(code.matchAll(/data-slot="([\w-]+)"/g), match => match[1]))];
const core = ["styles/core.css", "styles/theme.css", "styles/typography.css", "styles/tokens/controls.css",
  "styles/components/table.css", "styles/components/feedback.css", "styles/components/preferences.css"];
for (const name of directories) {
  const { files, packages } = inventory(name);
  files.forEach(file => all.add(file));
  const own = files.filter(file => file.startsWith("components/base/" + name + "/")).map(read).join("\n");
  const variants = own.split("\n").filter(line => /^  (?:variant|size|shape|color|placement|tone|appearance)\??: /.test(line))
    .map(line => line.trim()).filter(line => line.endsWith(";"));
  manifest[name] = { group: groups[name], slots: parts(own), variants, files, packages };
}
// Shared styles also target editable cells in ProTable and adaptive settings in the preferences drawer.
for (const file of dependencies([
  "components/application/pro-table/editable-table.tsx",
  "components/application/pro-form/fields.tsx",
  "components/application/settings/settings-appearance.tsx",
]).files) all.add(file);
const source = [...all].map(read).join("\n");
const slots = new Set(parts(source));
const tokens = code => new Set(code.match(/--fanoquench-ui-[a-z0-9-]+/g));
const definitions = code => new Set([...code.matchAll(/(--fanoquench-ui-[\w-]+)\s*:/g)].map(m => m[1]));
const shared = core.map(read).join("\n");
const layout = read("app/layout.tsx");
const contract = {};
const counts = {};
assert.equal(new Set(presets.map(p => p.id)).size, presets.length);

// Audit every standalone combination. A different preset must never supply a missing token.
for (const { id, entry } of presets) {
  const extra = id === "fanoquench-ui" ? "" : read(entry);
  const overrides = definitions(extra);
  if (id !== "fanoquench-ui") {
    assert.ok(layout.includes('import "@/' + entry + '"'), "missing application import " + entry);
    assert.ok(extra.includes("--fanoquench-ui-" + id + "-ready: 1"), id + " missing readiness flag");
    assert.ok(extra.includes('data-fanoquench-ui-preset="' + id + '"'), id + " missing root scope");
    counts[id + "Overrides"] = overrides.size;
  }
  const css = shared + "\n" + extra;
  for (const slot of parts(css)) assert.ok(slots.has(slot), id + " missing slot " + slot);
  const defined = definitions(css);
  // A compact Table with implicit size and a ProTable with explicit size cannot
  // share a declaration scope. Check both graphs, including every shared token.
  const implicit = new Map();
  const explicit = new Map();
  postcss.parse(css).walkDecls(/^--fanoquench-ui-/, ({ prop, value, parent }) => {
    if (/^-?[\d.]+$/.test(value)) assert.ok(["0", "1"].includes(value), "unexpected unitless " + prop);
    const selector = parent.selector ?? "";
    const targets = selector.includes('[data-slot="table"][data-auto-size]') ? [implicit] :
      selector.endsWith(" .fanoquench-ui-pro-table") ? [explicit] : [implicit, explicit];
    for (const graph of targets) graph.set(prop, new Set([...(graph.get(prop) ?? []), ...tokens(value)]));
  });
  function check(graph, name, path = []) {
    assert.ok(!path.includes(name), id + " cyclic reference " + [...path, name].join(" -> "));
    for (const ref of graph.get(name) ?? []) check(graph, ref, [...path, name]);
  }
  for (const name of tokens(css + source)) {
    check(implicit, name);
    check(explicit, name);
    const fallback = (css + source).includes("var(" + name + ",");
    const runtime = source.includes('"' + name + '"') || source.includes(name + ":");
    assert.ok(defined.has(name) || fallback || runtime, id + " unknown token " + name);
    contract[name] ??= { fallback, runtime };
    contract[name][id] = overrides.has(name) ? "override" : "inherit";
  }
}
if (process.argv.includes("--json")) console.log(JSON.stringify({ core, manifest, contract }, null, 2));
else console.log({ directories: directories.length, files: all.size, slots: slots.size,
  variables: Object.keys(contract).length, ...counts });
