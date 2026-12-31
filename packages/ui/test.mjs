// Run after build:ui. Exercise Node's ESM resolver through the workspace package.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const root = resolve(import.meta.dirname, "../..");
const library = join(root, "packages/ui");
const read = path => readFileSync(path, "utf8").replaceAll("\r", "");
const pkg = JSON.parse(read(join(library, "package.json")));
const site = JSON.parse(read(join(root, "package.json")));
assert.equal(site.name, "@fanoquench/ui-site");
assert.equal(site.private, true);
assert.equal(pkg.name, "@fanoquench/ui");
assert.equal(pkg.type, "module");
assert.equal(read(join(library, "LICENSE")), read(join(root, "LICENSE")));
assert.deepEqual(pkg.peerDependencies, { react: "^19.2.4", "react-dom": "^19.2.4" });
assert.deepEqual(Object.keys(pkg.dependencies).sort(),
  ["@remixicon/react", "@tanstack/react-table", "motion", "react-aria-components", "tailwind-merge"]);
for (const peer of Object.keys(pkg.peerDependencies)) {
  assert.equal(createRequire(join(root, "package.json")).resolve(peer), createRequire(import.meta.url).resolve(peer));
}

const paths = { button: "Button", "pro-table": "ProTable", "pro-form": "ProForm",
  "app-shell": "AppShell", appearance: "FanoQuenchUIProvider", modal: "Modal", feedback: "Banner" };
const ui = await import(pkg.name);
assert.deepEqual(Object.keys(pkg.exports).sort(), [".", "./styles.css", ...Object.keys(paths).map(key => "./" + key)].sort());
for (const [key, name] of Object.entries(paths)) {
  const child = await import(pkg.name + "/" + key);
  assert.equal(typeof child[name], "function");
  for (const [symbol, item] of Object.entries(child)) assert.equal(ui[symbol], item, symbol);
}
const modal = await import(pkg.name + "/modal");
const feedback = await import(pkg.name + "/feedback");
assert.deepEqual(Object.keys(modal).sort(), ["AlertDialog", "Modal", "ModalBody", "ModalFooter", "ModalHeader"]);
assert.deepEqual(Object.keys(feedback).sort(), ["Banner", "Toaster", "toast"]);
for (const method of ["success", "error", "info", "update", "dismiss"]) {
  assert.equal(typeof feedback.toast[method], "function", method);
}
for (const tone of ["success", "error", "warning", "info"]) {
  const html = renderToStaticMarkup(createElement(feedback.Banner, { tone }, "Sample"));
  assert.match(html, tone === "error" ? /role="alert"/ : /role="status"/);
  assert.match(html, /Sample/);
}
assert.equal(renderToStaticMarkup(createElement(feedback.Toaster)), "");
assert.deepEqual(ui.presetIds, ["fanoquench-ui", "ant", "semi"]);
const css = read(fileURLToPath(import.meta.resolve(pkg.name + "/styles.css")));
assert.ok(!/@import|@source|url\(|@font-face|agent-progress|\.landing-glass|ai-chat/.test(css));
for (const marker of ["--color-docs-", "--color-ticket-detail-", "--color-chart-agents-", "--color-composer-",
  "--color-map-", "--shadow-waitlist", "settings-modal", "theme-logo", "chat-send", "stat-card", ".recharts-"]) {
  assert.ok(!css.includes(marker), "Site-only CSS marker " + marker);
}
for (const token of ["--color-text-primary", "--color-background-full", "--color-accent-500",
  "--fanoquench-ui-control-radius", ".fanoquench-ui-table", "data-fanoquench-ui-preset"]) {
  assert.ok(css.includes(token), "Missing shared CSS " + token);
}
for (const id of ["ant", "semi"]) assert.ok(css.includes("--fanoquench-ui-" + id + "-ready:1"));

const dist = join(library, "dist");
const files = readdirSync(dist, { recursive: true, withFileTypes: true }).filter(item => item.isFile());
for (const item of files) {
  const path = join(item.parentPath, item.name);
  assert.match(item.name, /^(styles\.css|[\w-]+\.(js|d\.ts))$/);
  const text = read(path);
  assert.doesNotMatch(text, /@\/|@ai-sdk|@fudanda|\bnext\/|boardui|\bbui-|node_modules|\/templates\/|\/brand\//i, path);
}
console.log("Verified", pkg.name, pkg.version, files.length, "files and", Object.keys(pkg.exports).length, "entry points");
