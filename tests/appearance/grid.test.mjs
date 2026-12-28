import assert from "node:assert/strict";
import test from "node:test";
import { anchoredScrollTop } from "../../components/application/data-grid/data-grid-utils.ts";

const indices = new Map(Array.from({ length: 200 }, (_, i) => ["r" + i, i]));

test("the first visible row stays in place in both directions", () => {
  assert.equal(anchoredScrollTop({ top: 4400, pitch: 44, rowId: "r100" }, indices, 36, 396), 3600);
  assert.equal(anchoredScrollTop({ top: 3609, pitch: 36, rowId: "r100" }, indices, 44, 396), 4409);
});

test("identity wins after reordering, and offsets stay within the new row", () => {
  assert.equal(anchoredScrollTop({ top: 4442, pitch: 44, rowId: "r22" }, indices, 36, 396), 22 * 36 + 35);
  assert.equal(anchoredScrollTop({ top: 4407, pitch: 44, rowId: "removed" }, indices, 36, 396), 3607);
});

test("clamp at empty, start and end boundaries", () => {
  assert.equal(anchoredScrollTop({ top: 0, pitch: 36 }, indices, 44, 396), 0);
  assert.equal(anchoredScrollTop({ top: 8404, pitch: 44 }, indices, 36, 396), 6804);
  assert.equal(anchoredScrollTop({ top: 4400, pitch: 44 }, new Map(), 36, 396), 0);
});
