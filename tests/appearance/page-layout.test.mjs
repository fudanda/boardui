import test from "node:test";
import assert from "node:assert/strict";
import { dependencies } from "./inventory.mjs";
import { currentSection, paneBounds, readLayout, resizeSign } from "../../components/application/page-layout/model.ts";

test("C72–76 can be used without a router, business pages, or sample data", () => {
  const files = ["page-container", "master-detail-layout", "split-pane", "nav-list-panel", "section-navigation"];
  const graph = dependencies(files.map(name => "components/application/page-layout/" + name + ".tsx"));
  assert.deepEqual(graph.files.filter(f => /app-shell|\/enterprise\/|\/docs\/|sample-team|^app\//.test(f)), []);
  assert.deepEqual(graph.packages.filter(p => ["next", "react-router", "react-router-dom"].includes(p)), []);
});

test("C73 preferences validate individual fields and tolerate missing or malformed storage", () => {
  const defaults = { width: 304, position: "start", collapsed: false };
  for (const value of [null, "{", "null", "", '{"position":"left","width":-1,"collapsed":"false"}']) {
    assert.deepEqual(readLayout(value, defaults), defaults);
  }
  assert.deepEqual(readLayout('{"width":360,"position":"end","collapsed":true}', defaults),
    { width: 360, position: "end", collapsed: true });
  assert.equal(readLayout('{"width":"300","collapsed":true}', defaults).collapsed, true);
});

test("C74 resize preserves space for details and never changes the preferred width", () => {
  const bounds = (size, preferred = 400) => paneBounds(size, preferred, 240, 480, 360);
  assert.equal(bounds(615).compact, true);
  assert.deepEqual(bounds(616), { compact: false, min: 240, max: 240, width: 240 });
  assert.equal(bounds(700).width, 324);
  assert.equal(bounds(1190).width, 400);
  assert.equal(bounds(1190, 10000).width, 480);
  assert.equal(bounds(1190, -1).width, 240);
  assert.equal(bounds(0).compact, true);
});

test("C74 the same physical movement reverses exactly once for RTL or swapped panes", () => {
  assert.equal(resizeSign("start", "ltr"), 1);
  assert.equal(resizeSign("end", "ltr"), -1);
  assert.equal(resizeSign("start", "rtl"), -1);
  assert.equal(resizeSign("end", "rtl"), 1);
});

test("C76 select the last heading that reached the top, including fractional offsets", () => {
  assert.equal(currentSection([0, 150, 512], 0), 0);
  assert.equal(currentSection([0, 150, 512], 149.75), 1);
  assert.equal(currentSection([0, 150, 512], 300), 1);
  assert.equal(currentSection([0, 150, 512], 550), 2);
});

test("adaptive pane defaults follow the current display and manual widths survive temporary bounds", () => {
  const defaults = { width: 220, position: "start", collapsed: false };
  const swapped = '{"position":"end","collapsed":false}';
  assert.deepEqual(readLayout(swapped, defaults), { ...defaults, position: "end" });
  assert.equal(readLayout(swapped, { ...defaults, width: 304 }).width, 304);
  const saved = readLayout('{"width":350}', defaults);
  assert.equal(paneBounds(715, saved.width, 220, 480, 480).compact, true);
  const narrow = paneBounds(716, saved.width, 220, 480, 480);
  assert.equal(narrow.compact, false);
  assert.equal(narrow.width, 220);
  assert.equal(paneBounds(1220, saved.width, 220, 480, 480).width, 350);
});
