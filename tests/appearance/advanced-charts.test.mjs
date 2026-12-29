import assert from "node:assert/strict";
import test from "node:test";
import { fraction, bubbleRadius, cashFlow, measureFlow, goals, skills } from "../../components/application/insights/analytics-model.ts";
import { dayMs, lastDay, sleepSample, weekDates, weekTotal, yearGrid } from "../../components/application/insights/activity-model.ts";

test("Radar and goal tracks normalize mixed units and clamp only the plot", () => {
  assert.equal(fraction(13, 10), 1);
  assert.equal(fraction(-1, 30), 0);
  assert.equal(fraction(0, 0), null);
  assert.equal(fraction(NaN, 10), null);
  const average = skills.reduce((sum, axis) => sum + fraction(axis.current, axis.max), 0) / skills.length;
  assert.equal(Math.round(average * 1000), 805);
  assert.equal(goals.reduce((sum, goal) => sum + goal.target, 0), 122000);
});

test("Sankey counts inflows once and all destinations reconcile to the same total", () => {
  const { amounts, total, ends } = measureFlow(cashFlow);
  assert.equal(total, 83600);
  assert.equal(amounts[3], total);
  assert.equal(ends.reduce((n, i) => n + amounts[i], 0), total);
  assert.deepEqual(ends.map(i => amounts[i]), goals.map(goal => goal.value));
});

test("Invalid Sankey data including disconnected cycles cannot reach the renderer", () => {
  const nodes = ["A", "B", "C", "D"].map(name => ({ name }));
  const link = (source, target, value = 5) => ({ source, target, value });
  for (const links of [[], [link(0, 4)], [link(0, 0)], [link(0, 1), link(2, 3), link(3, 2)],
    [link(0, 1), link(1, 2, 3), link(2, 3, 3)], [link(0, 1), link(2, 3, -1)],
    [link(0, 1, NaN), link(2, 3)], [link(0, 1), link(2, 3, 0)]]) {
    assert.equal(measureFlow({ nodes, links }), null);
  }
});

test("Holding area scales with amount and a missing weight gets a visible marker", () => {
  assert.equal(bubbleRadius(100, 100) ** 2 / bubbleRadius(25, 100) ** 2, 4);
  assert.ok(bubbleRadius(undefined, 0) > 0);
});

test("Annual grid preserves leap day and correct weekday columns for both week starts", () => {
  for (const year of [2023, 2024, 2026, 2012]) {
    for (const start of [0, 1]) {
      const grid = yearGrid(year, start);
      const dates = grid.flat().filter(d => d !== null);
      const first = Date.UTC(year, 0, 1);
      assert.equal(grid[0].indexOf(first), (new Date(first).getUTCDay() + 7 - start) % 7);
      assert.equal(dates.length, (Date.UTC(year + 1, 0, 1) - first) / dayMs);
      assert.equal(dates.at(-1), Date.UTC(year, 11, 31));
      assert.ok(dates.every((d, i) => d === first + i * dayMs));
    }
  }
  assert.equal(yearGrid(2026, 1).length, 53);
  assert.equal(yearGrid(2012, 1).length, 54);
});

test("A Monday-based week can cross the year without counting future or unsynced records", () => {
  const week = weekDates(0);
  assert.equal(week[0], Date.UTC(2026, 11, 28));
  assert.equal(week.at(-1), Date.UTC(2027, 0, 3));
  assert.equal(weekDates(-1).at(-1) + dayMs, week[0]);
  const records = week.map((date, i) => ({ date, value: [10, 0, null, 20, 900, 900, 900][i] }));
  assert.deepEqual(weekTotal(records), { value: 30, synced: 3 });
  assert.deepEqual(weekTotal(records, lastDay - 7 * dayMs), { value: null, synced: 0 });
});

test("Missing sleep readings and missing overall scores are preserved", () => {
  assert.equal(sleepSample(0).regularity, null);
  assert.equal(sleepSample(0).score, null);
  assert.ok(sleepSample(-1).score > 0);
});
