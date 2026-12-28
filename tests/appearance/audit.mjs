import assert from "node:assert/strict";
import { directories, inventory, read } from "./inventory.mjs";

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
const source = [...all].map(read).join("\n");
const ant = read("styles/presets/ant/index.css");
const css = [...core.map(read), ant].join("\n");
const slots = new Set(parts(source));
for (const slot of parts(css)) assert.ok(slots.has(slot), "missing slot " + slot);
const tokens = code => new Set(code.match(/--bui-[a-z0-9-]+/g));
const overrides = new Set([...ant.matchAll(/(--bui-[\w-]+)\s*:/g)].map(m => m[1]));
const defined = new Set([...css.matchAll(/(--bui-[\w-]+)\s*:/g)].map(m => m[1]));
const graph = new Map();
for (const [, name, value] of css.matchAll(/(--bui-[\w-]+):\s*([^;}]+)/g)) {
  if (/^-?[\d.]+$/.test(value)) assert.ok(["0", "1"].includes(value), "unexpected unitless " + name);
  graph.set(name, new Set([...(graph.get(name) ?? []), ...tokens(value)]));
}
function check(name, path = []) {
  assert.ok(!path.includes(name), "cyclic reference " + [...path, name].join(" -> "));
  for (const ref of graph.get(name) ?? []) check(ref, [...path, name]);
}
const contract = {};
for (const name of tokens(css + source)) {
  check(name);
  const fallback = (css + source).includes("var(" + name + ",");
  const runtime = source.includes('"' + name + '"') || source.includes(name + ":");
  assert.ok(defined.has(name) || fallback || runtime, "unknown token " + name);
  contract[name] = { ant: overrides.has(name) ? "override" : "inherit", fallback, runtime };
}
if (process.argv.includes("--json")) console.log(JSON.stringify({ core, manifest, contract }, null, 2));
else console.log({ directories: directories.length, files: all.size, slots: slots.size,
  variables: Object.keys(contract).length, antOverrides: overrides.size });
