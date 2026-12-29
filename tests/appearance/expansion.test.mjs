import test from "node:test";
import assert from "node:assert/strict";
import { employees, teams, hrReport, ledger, financeReport } from "../../components/application/insights/business.ts";
import { measureFlow } from "../../components/application/insights/analytics-model.ts";
import { sleepSample } from "../../components/application/insights/activity-model.ts";
import { agenda, monthCells, validMeeting, meetingsOn } from "../../components/application/schedule/dates.ts";
import { canSubmit, domains, advance } from "../../components/application/studio/prompts.ts";
import { initialThreads, saved, serialize, deliver, usage } from "../../components/application/studio/sessions.ts";
import { history, startJob, tickJobs } from "../../components/application/studio/image-jobs.ts";

test("HR distinguishes hires from current employees, including an empty department", () => {
  for (const team of [...teams, "All teams"]) for (const span of [3, 6, 12]) {
    const r = hrReport(team, span);
    assert.equal(r.hires.length, r.trend.reduce((n, d) => n + d.values[0], 0));
    assert.equal(r.exits.length, r.trend.reduce((n, d) => n + d.values[1], 0));
    assert.equal(r.active.length, employees.filter(e => e.left === null && (team === "All teams" || e.team === team)).length);
  }
  assert.equal(hrReport("Labs", 6).engagement, null);
});

test("Ledger opening, outgoings, categories and Sankey reconcile", () => {
  for (const span of [7, 14, 31]) {
    const r = financeReport(span);
    assert.equal(r.balance, ledger.flat().reduce((n, t) => n + t.amount, 48000));
    assert.equal(r.balance, r.opening + r.income - r.spend);
    assert.equal(measureFlow(r.flow).total, r.income);
    assert.equal(r.spend, r.daily.reduce((sum, d) => sum + d.value, 0));
    assert.equal(r.spend, r.expenses.reduce((sum, d) => sum + d.value, 0));
    assert.equal(r.rows.length, 3 * span);
  }
});

test("Monday calendar includes leap day, full weeks, crowded days and both ends of a cross-year event", () => {
  assert.equal(monthCells(2024, 1)[0], "2024-01-29");
  assert.ok(monthCells(2024, 1).includes("2024-02-29"));
  assert.equal(monthCells(2026, 11).length % 7, 0);
  assert.equal(meetingsOn(agenda, "2026-12-15", "All calendars").length, 4);
  assert.equal(meetingsOn(agenda, "2026-12-15", "Launch").length, 2);
  for (const day of ["2026-12-31","2027-01-01","2027-01-02"]) assert.equal(meetingsOn(agenda, day, "Team")[0].id, 10);
  assert.equal(meetingsOn(agenda, "2027-01-03", "Team").length, 0);
  assert.ok(agenda.every(validMeeting));
  for (const patch of [{ title: " " }, { time: "24:00" }, { end: "2025-11-11" }]) assert.equal(validMeeting({ ...agenda[0], ...patch }), false);
});

test("IME confirmation and newline do not submit", () => {
  assert.equal(canSubmit("Enter", false, false, 13), true);
  for (const args of [[true,false,13],[false,true,13],[false,false,229]]) assert.equal(canSubmit("Enter", ...args), false);
});

test("Attachment tick respects cancellation and completion", () => {
  const uploads = [1,2].map(id => ({ id, progress: 96, file: { size: 1000 } }));
  const next = advance(uploads.filter(q => q.id !== 1));
  assert.deepEqual(advance(next).map(q => [q.id, q.progress]), [[2, 100]]);
});

test("Search links deduplicate fragments while preserving separate pages and rejecting unsafe schemes", () => {
  const groups = domains(["https://example.org/a","https://example.org/b","https://example.org/b#intro","javascript:void(0)","x"]
    .map(url => ({ title: "Test", url })));
  assert.equal(groups.length, 1);
  assert.equal(groups[0][1].length, 2);
});

test("Delayed agent replies stay in the source thread, cancellation discards future deliveries", () => {
  const [a, b] = initialThreads(true);
  a.pending = [{ author: "A", text: "One" }, { author: "B", text: "Two" }];
  const next = deliver([a,b], a.id);
  assert.equal(next[0].messages.at(-1).author, "A");
  assert.equal(next[1], b);
  assert.equal(next[0].pending.length, 1);
  const restored = saved.parse(JSON.parse(serialize(next)));
  assert.equal(restored[0].pending, undefined);
  assert.deepEqual(deliver(restored, a.id), restored);
  assert.equal(saved.safeParse([a, a]).success, false);
});

test("Monthly usage preserves idle days and leap years", () => {
  assert.equal(usage(2024, 1).length, 29);
  const rows = usage(2026, 1);
  assert.equal(rows.length, 28);
  assert.equal(rows[0].total, 0);
  assert.ok(rows.some(r => r.total > 0));
});

test("Image countdown retains conversation and never recreates cancelled jobs", () => {
  let jobs = [startJob(8, "A", "Test", "1 / 1"), startJob(9, "B", "Sun", "4 / 5"), ...history];
  jobs = tickJobs(jobs).filter(j => j.id !== 9);
  for (let i = 0; i < 6; i++) jobs = tickJobs(jobs);
  assert.equal(jobs[0].room, "A");
  assert.equal(jobs[0].seconds, 0);
  assert.ok(jobs.every(j => j.id !== 9));
  assert.equal(jobs[1], history[0]);
});

test("Switching medical examples changes samples without inventing missing scores", () => {
  assert.notDeepEqual(sleepSample(-1, 1), sleepSample(-1, 2));
  assert.equal(sleepSample(0, 1).score, null);
});
