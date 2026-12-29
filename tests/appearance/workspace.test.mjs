import test from "node:test";
import assert from "node:assert/strict";
import { campaigns, intensity, periods, ratio, report, returns, shares } from "../../components/application/insights/model.ts";
import { initialTickets, moveTicket, visibleTickets } from "../../components/application/project-board/tickets.ts";
import { capacity, plan, toggle, uniqueSteps, valid, values } from "../../components/application/ai-workbench/run.ts";

test("Missing cells, zero samples and zero denominators remain distinguishable", () => {
  assert.equal(ratio(1, 0), null);
  assert.deepEqual(shares([null, 0, 0]), [null, 0, 0]);
  assert.deepEqual(shares([1, null, 3]), [25, null, 75]);
  assert.equal(intensity(null, 5), null);
  assert.equal(intensity(0, 0), 0);
  assert.equal(intensity(9, 9), 1);
});

test("ROAS is spend-weighted and excludes unmeasured returns", () => {
  assert.deepEqual(returns([]), { spend: 0, roas: null });
  assert.deepEqual(returns([{ spend: 0, revenue: 10 }, { spend: 3, revenue: 6 },
    { spend: 7, revenue: 0 }, { spend: 5, revenue: null }]), { spend: 15, roas: 0.6 });
});

test("Period totals reconcile with points, rankings, funnel and filtered details", () => {
  const sum = values => values.reduce((a, b) => a + b, 0);
  for (const period of periods) {
    for (const previous of [true, false]) {
      const data = report(campaigns.filter(row => row.channel === "Meta"), period, previous);
      assert.equal(sum(data.combo.map(p => p.spend)), data.totals.spend);
      assert.equal(sum(data.details.map(p => p.spend)), data.totals.spend);
      assert.equal(sum(data.traffic.flatMap(p => p.values)), data.totals.visits);
      for (const rows of Object.values(data.ranks)) {
        assert.equal(sum(rows.map(r => r.value)), data.totals.visits);
        assert.ok(rows.every((r, i) => !i || r.value <= rows[i - 1].value));
      }
      assert.equal(data.stages.at(-1).value, data.totals.conversions);
    }
  }
  assert.equal(report([], "7 days").combo[0].label, "Dec 25");
  assert.equal(report([], "7 days", true).combo.at(-1).label, "Dec 24");
  assert.equal(report([], "12 months").combo.length, 12);
});

test("Drafts and newly activated campaigns have no backfilled spend", () => {
  const newRow = { ...campaigns[0], noHistory: true };
  assert.equal(report([newRow, { ...campaigns[1], status: "Draft" }], "12 months").totals.spend, 0);
  assert.equal(report([], "30 days").details.length, 0);
});

test("Board moves preserve hidden order and ignore stale or invalid targets", () => {
  const moved = moveTicket(initialTickets, "UI-100", "To do", "UI-104");
  assert.deepEqual(moved.filter(t => t.lane === "To do").map(t => t.id), ["UI-103", "UI-100", "UI-104", "UI-105"]);
  assert.deepEqual(moved.filter(t => t.id !== "UI-100"), initialTickets.slice(1));
  assert.equal(initialTickets[0].lane, "Backlog");
  assert.equal(moveTicket(moved, "UI-100", "To do", "UI-100"), moved);
  assert.equal(moveTicket(moved, "UI-100", "Done", "UI-101"), moved);
  assert.equal(moveTicket(moved, "UI-104", "unknown"), moved);
});

test("Search and sorted views leave the manual order intact", () => {
  assert.equal(visibleTickets(initialTickets, " UI-100 ", "High", "John Clarkson", "Manual").length, 1);
  assert.equal(visibleTickets(initialTickets, "", "All priorities", "All owners", "Priority")[0].priority, "Urgent");
  assert.equal(visibleTickets(initialTickets, "", "All priorities", "All owners", "Newest")[0].id, "UI-114");
  assert.equal(initialTickets[0].id, "UI-100");
});

test("Other requires text, multi-select toggles and run plans preserve a snapshot", () => {
  const empty = { selected: [], custom: "" };
  const other = toggle(empty, "Other", false);
  assert.ok(!valid(other));
  const custom = { ...other, custom: "  Operators " };
  assert.deepEqual(values(custom), ["Operators"]);
  const topic = toggle(custom, "Team capacity", false);
  const one = toggle(empty, "Risks", true);
  const two = toggle(one, "Next actions", true);
  assert.deepEqual(toggle(two, "Next actions", true), one);
  const steps = plan([topic, two, custom]);
  assert.equal(steps[1].resource, "seats.csv");
  assert.equal(steps.length, 6);
  assert.deepEqual(uniqueSteps([...steps, steps[0]]), steps);
  assert.match(steps.at(-1).detail, /Operators/);
});

test("Token limits handle missing samples, no allowance and excess usage", () => {
  assert.deepEqual(capacity(0, [null]), { used: 0, free: 0, over: 0, percent: null, incomplete: true });
  assert.deepEqual(capacity(10, [3, 9]), { used: 12, free: 0, over: 2, percent: 120, incomplete: false });
});
