import assert from "node:assert/strict";
import { test } from "node:test";
import { flatten, moveItem, visibleActions } from "../../components/base/interactions/model.ts";

const list = (...ids) => ids.map(id => ({ id, label: id }));
const ids = items => flatten(items).map(row => row.item.id);
const path = (items, id) => flatten(items).find(row => row.item.id === id).ancestors;
const tree = [
  { id: "a", label: "A", children: [...list("a1"), { id: "a2", label: "A2", children: list("a3") }] },
  { id: "b", label: "B", children: [] },
  { id: "c", label: "C", disabled: true, children: list("c1") },
];

test("sorting siblings in both directions is immutable and no-ops preserve identity", () => {
  const rows = list("a", "b", "c");
  const up = moveItem(rows, { id: "c", target: "a", position: "before" });
  assert.deepEqual(ids(up), ["c", "a", "b"]);
  assert.deepEqual(ids(rows), ["a", "b", "c"]);
  const down = moveItem(rows, { id: "a", target: "b", position: "after" });
  assert.deepEqual(ids(down), ["b", "a", "c"]);
  assert.equal(moveItem(down, { id: "a", target: "b", position: "after" }), down);
});

test("moving an entire folder, outdenting and returning a descendant do not duplicate nodes", () => {
  const into = moveItem(tree, { id: "a2", target: "b", position: "inside" });
  assert.deepEqual(path(into, "a3"), ["b", "a2"]);
  assert.equal(into[1].children[0], tree[0].children[1]);
  assert.equal(into[2], tree[2]);
  const out = moveItem(into, { id: "a2", target: "b", position: "after" });
  assert.deepEqual(path(out, "a3"), ["a2"]);
  const promoted = moveItem(tree, { id: "a3", target: "a", position: "inside" });
  assert.deepEqual(path(promoted, "a3"), ["a"]);
  for (const updated of [into, out, promoted]) assert.deepEqual(ids(updated).sort(), ids(tree).sort());
  assert.deepEqual(path(tree, "a3"), ["a", "a2"]);
});

test("invalid, cyclic, locked and leaf insertions cannot remove data", () => {
  for (const [id, target, position] of [
    ["a2", "a2", "before"], ["a", "a3", "after"], ["a", "a2", "inside"],
    ["a2", "missing", "after"], ["a", "c", "inside"], ["c", "a", "before"],
    ["c1", "a", "inside"], ["a2", "c1", "before"], ["b", "a1", "inside"],
  ]) assert.equal(moveItem(tree, { id, target, position }), tree);
  assert.throws(() => flatten(list("a", "a")), /Duplicate/);
});

test("overflow reserves the menu and gaps until every action fits", () => {
  const visible = (width, limit = Infinity) => visibleActions(width, [40, 60, 20], 32, 8, limit);
  assert.equal(visible(30), 0);
  assert.equal(visible(79), 0);
  assert.equal(visible(80), 1);
  assert.equal(visible(135), 1);
  assert.equal(visible(136), 3);
  assert.equal(visible(300, 2), 2);
  assert.equal(visible(300, 0), 0);
  assert.equal(visibleActions(100, [], 32, 8, 3), 0);
});
