import assert from "node:assert/strict";
import { test } from "node:test";
import { cascadeIndex, checkSteps, matchPaths, toggleLeaf } from "../../components/base/advanced-forms/model.ts";

test("Cascader searches whole paths, including lazily loaded branches", () => {
  const branch = { id: "team", label: "Product team", hasChildren: true };
  const options = [{ id: "region", label: "上海", children: [branch] }];
  const loaded = new Map([["team", [{ id: "web", label: "Web", disabled: true }]]]);
  const { paths, children } = cascadeIndex(options, loaded);
  assert.deepEqual(matchPaths(paths, "WEB  上海").map(path => path.map(node => node.id)), [["region", "team", "web"]]);
  assert.equal(paths.get("web").at(-1).disabled, true);
  assert.equal(children(branch), loaded.get("team"));
  assert.deepEqual(matchPaths(cascadeIndex(options, new Map()).paths, "web"), []);
  assert.equal(branch.children, undefined);
});

test("Cascader rejects ambiguous IDs and preserves unrelated selections", () => {
  const duplicate = { id: "duplicate", label: "Duplicate" };
  assert.throws(() => cascadeIndex([duplicate, { ...duplicate }], new Map()), /unique ids/);
  const original = Object.freeze(["a", "b"]);
  assert.deepEqual(toggleLeaf(original, "b"), ["a"]);
  assert.deepEqual(toggleLeaf(original, "c"), ["a", "b", "c"]);
  assert.deepEqual(original, ["a", "b"]);
});

test("StepsForm checks only the current step until final submission", async () => {
  const visited = [];
  const checks = [
    draft => { visited.push(0); return !draft.name ? "Name required" : undefined; },
    async draft => { visited.push(1); return !draft.team ? "Team required" : undefined; },
    undefined,
  ];
  const draft = { name: "", team: "" };
  assert.deepEqual(await checkSteps(checks, 1, draft), { index: 1, error: "Team required" });
  assert.deepEqual(visited.splice(0), [1]);
  assert.deepEqual(await checkSteps(checks, 2, draft), { index: 0, error: "Name required" });
  assert.deepEqual(visited.splice(0), [0]);
  assert.deepEqual(await checkSteps(checks, 2, { ...draft, name: "A" }), { index: 1, error: "Team required" });
  assert.deepEqual(visited.splice(0), [0, 1]);
  assert.equal(await checkSteps(checks, 2, { name: "A", team: "B" }), undefined);
  assert.deepEqual(visited, [0, 1]);
});

test("StepsForm propagates a failed remote check so submission is blocked", async () => {
  let subsequent = false;
  await assert.rejects(checkSteps([async () => { throw new Error("offline"); }, () => { subsequent = true; }], 1, {}), /offline/);
  assert.equal(subsequent, false);
});
