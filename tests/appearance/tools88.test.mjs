import assert from "node:assert/strict";
import { test } from "node:test";
import { cronPreview } from "../../components/application/editors/cron.ts";

const runs = (pattern, from) => cronPreview(pattern, new Date(from))?.map(x => x.toISOString().slice(0, 16));
test("cron excludes the anchor, honors weekday ranges and crosses UTC midnight", () => {
  assert.deepEqual(runs("0,30 9-10 * * 1-5", "2027-01-01T10:00Z"),
    ["2027-01-01T10:30", "2027-01-04T09:00", "2027-01-04T09:30"]);
  assert.deepEqual(runs("*/15 * * * *", "2027-01-01T23:30:30Z"),
    ["2027-01-01T23:45", "2027-01-02T00:00", "2027-01-02T00:15"]);
});

test("cron accepts either Sunday number, combines restricted days and skips non-leap years", () => {
  const from = "2027-01-01T00:00Z";
  assert.deepEqual(runs("0 0 * * 0", from), runs("0 0 * * 7", from));
  assert.deepEqual(runs("0 0 1 * 1", "2027-01-29T00:00Z"),
    ["2027-02-01T00:00", "2027-02-08T00:00", "2027-02-15T00:00"]);
  assert.deepEqual(runs("0 0 29 2 *", "2096-03-01T00:00Z"),
    ["2104-02-29T00:00", "2108-02-29T00:00", "2112-02-29T00:00"]);
  assert.deepEqual(runs("0 0 31 2 *", from), []);
});

test("invalid cron fields never become runnable schedules", () => {
  for (const pattern of ["0 0", "0 24 * * *", "* * 0 * *", "* * * 13 *", "* * * * 8", "*/0 * * * *", "1-0 * * * *", "1.5 * * * *"])
    assert.equal(cronPreview(pattern, new Date()), null, pattern);
});
