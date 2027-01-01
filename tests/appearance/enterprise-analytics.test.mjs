import test from "node:test";
import assert from "node:assert/strict";
import { dependencies } from "./inventory.mjs";
import { localEntries, slugOf } from "../../components/application/docs/components-index.ts";
import { translateChinese } from "../../components/foundations/language/messages.ts";
import { formatShare, formatValue, indexFlow, logMask, position, prepareJson, seriesRows, treeTiles } from "../../components/application/analytics/model.ts";
import { measureFlow } from "../../components/application/insights/analytics-model.ts";
import { auditReport, initialAudit } from "../../components/application/enterprise/analytics-data.ts";

test("M7.12 documents all public controls independently of site routes and demos", () => {
  const slugs = ["json-viewer","log-detail","timeline","stat-card","stat-grid","chart-panel","line-chart","area-chart","bar-chart","pie-chart","heatmap-chart","scatter-chart","sankey-chart","treemap-chart","mixed-chart","data-bar","chart-state","data-analytics"];
  const controls = localEntries.filter(entry => slugs.includes(slugOf(entry)));
  assert.equal(controls.length, 18);
  for (const item of controls) for (const label of [item.name, item.description]) assert.match(translateChinese(label), /[\u4e00-\u9fff]/u, label);
  const graph = dependencies(["series", "presentation", "records", "distributions"].map(n => "components/application/analytics/" + n + ".tsx"));
  assert.deepEqual(graph.files.filter(f => /application\/(app-shell|enterprise|docs)\/|^app\//.test(f)), []);
  assert.deepEqual(graph.packages.filter(name => ["next", "react-router", "react-router-dom"].includes(name)), []);
});

test("C107 C111 viewer and copy use the same recursively masked record without mutating input", () => {
  const original = { id: 0, items: [{ auth: { ACCESS_TOKEN: "private", email: "secret@example.org", room: 0 } }],
    "set-cookie": "sensitive", phone: null, other: false, custom: "hide" };
  const { valid, text, value } = prepareJson(original, [...logMask, "custom"]);
  assert.ok(valid);
  assert.deepEqual(JSON.parse(text), value);
  assert.doesNotMatch(text, /private|secret@|sensitive|hide/);
  assert.equal(value.items[0].auth.room, 0);
  assert.equal(value.other, false);
  assert.equal(original.items[0].auth.ACCESS_TOKEN, "private");
  assert.equal(prepareJson(JSON.stringify(original), [...logMask, "custom"]).text, text);
});

test("M8.2-D redacts aliases, nested serialized payloads and truncated fragments before copy", () => {
  const original = {
    headers: { "X-Api-Key": "key-hidden", "proxy-authorization": "auth-hidden" },
    changes: [{ oldPassword: "pw-hidden", new_password: "new-hidden", "csrf.token": "csrf-hidden" }],
    body: JSON.stringify([{ count: 0, enabled: false, client_secret: "nested-hidden" }]),
    invalid: '{"access_token":"truncated-hidden"',
    url: "/settings?session=param-hidden", header: "Bearer bearer-hidden",
    form: "password=form-hidden",
  };
  const result = prepareJson(original, logMask);
  assert.ok(result.valid);
  assert.doesNotMatch(result.text, /-hidden/);
  assert.deepEqual(result.value.body, [{ count: 0, enabled: false, client_secret: "••••" }]);
  assert.deepEqual(JSON.parse(result.text), result.value);
  assert.equal(original.changes[0].oldPassword, "pw-hidden");
  assert.equal(prepareJson(original).value.body, original.body);
});

test("C107 C111 invalid JSON and cyclic payloads fail closed for masked logs", () => {
  const data = { name: "unsafe" };
  data.self = data;
  assert.equal(prepareJson(data, logMask).text, "");
  assert.equal(prepareJson('{"token":"not-for-display"', logMask).text, "");
  assert.deepEqual(prepareJson("not JSON"), { valid: false, text: "not JSON" });
  assert.equal(prepareJson("null").text, "null");
  assert.equal(prepareJson(0).text, "0");
});

test("C128 C129 C130 C136 keep zero, negative and missing readings distinct with arbitrary keys", () => {
  const series = [{ id: "x.y", label: "X" }, { id: "a", label: "A" }];
  const points = [{ label: "One", values: { "x.y": 0, a: -1 } }, { label: "Two", values: { a: Infinity } }];
  assert.deepEqual(seriesRows(points, series).map(row => row.plot), [[0, -1], [null, null]]);
  assert.equal(formatValue(null), "—");
  assert.equal(formatValue(0, { unit: "ms" }), "0 ms");
  assert.equal(formatValue(4, { format: n => "x" + n }), "x4");
});

test("C131 C135 small nonzero amounts never round to zero or a full share", () => {
  assert.deepEqual([0, 1, 1000, 9999, 10000].map(v => formatShare(v, 10000)),
    ["0.0%", "<0.1%", "10.0%", ">99.9%", "100.0%"]);
});

test("C134 identity resolves duplicate names, invalid references, cycles and unbalanced flows", () => {
  const nodes = ["a", "b", "c"].map(id => ({ id, label: "API" }));
  const edges = [{ source: "a", target: "b", value: 10 }, { source: "b", target: "c", value: 10 }];
  const flow = indexFlow(nodes, edges);
  assert.deepEqual(flow.nodes.map(n => n.name), ["API", "API (2)", "API (3)"]);
  assert.deepEqual(indexFlow([...nodes.slice(0, 2), { id: "c", label: "API (2)" }], edges).nodes.map(n => n.name),
    ["API", "API (3)", "API (2)"]);
  assert.equal(measureFlow(flow).total, 10);
  assert.equal(indexFlow(nodes, [{ ...edges[0], target: "missing" }]), null);
  assert.equal(indexFlow([...nodes, nodes[0]], edges), null);
  assert.equal(measureFlow(indexFlow(nodes, [...edges, { source: "c", target: "a", value: 10 }])), null);
  assert.equal(measureFlow(indexFlow(nodes, [edges[0], { ...edges[1], value: 5 }])), null);
});

test("C135 parent weights equal leaf totals, small positive leaves keep full paths and exact areas", () => {
  const tiles = treeTiles([{ label: "A", children: [{ label: "X", value: 20 }, { label: "Y", value: 1 }] },
    { label: "B", value: 79 }, { label: "Z", value: -2 }, { label: "Missing" }]);
  assert.equal(tiles.length, 3);
  assert.deepEqual(tiles[1].path, ["A", "Y"]);
  for (const tile of tiles) {
    assert.ok(Math.abs(tile.w * tile.h - tile.value * 100) < .0001);
    assert.ok(tile.x >= 0 && tile.y >= 0 && tile.x + tile.w <= 100.001 && tile.y + tile.h <= 100.001);
  }
  assert.deepEqual(treeTiles([{ label: "Zero", value: 0 }]), []);
});

test("C137 bounded bars clamp visuals and reject missing or invalid ranges", () => {
  assert.deepEqual([-11, -10, 0, 10, 12].map(v => position(v, -10, 10)), [0, 0, .5, 1, 1]);
  assert.equal(position(null, 0, 1), null);
  assert.equal(position(3, 2, 2), null);
});

test("M7.12 every date and status report reconciles chart counts with filtered table records", () => {
  for (const kind of ["all", "login", "operation"]) for (const days of [7, 14])
    for (const status of ["all", "success", "failed"]) for (const slow of [false, true]) {
      const report = auditReport({ ...initialAudit, kind, days, status, slow });
      assert.equal(report.points.length, days);
      assert.equal(report.points.reduce((n, p) => n + p.values.total, 0), report.rows.length);
      assert.ok(report.rows.every(row => (!slow || row.duration >= 500) && (kind === "all" || kind === row.kind)
        && (status === "all" || (status === "failed") === row.failed)));
      for (const { values } of report.points) {
        assert.equal(values.total, values.success + values.failed);
        assert.equal(values.duration === null, !values.total);
      }
    }
});
