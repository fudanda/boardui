import assert from "node:assert/strict";
import test from "node:test";
import { canToggle, defaultMatrix, events, groupedUsage, quietAt, validEndpoint, validateField } from "../../components/application/team-settings/model.ts";
import { MODEL_USAGE, renewalTotal } from "../../components/application/settings/settings-billing-data.ts";
import { counts, updateTeam } from "../../components/application/team-members/team.ts";
import { sampleTeam } from "../../components/application/team-members/sample-team.ts";

test("billing capacity applies to reactivation and preserves existing members", () => {
  const used = counts(sampleTeam).Members;
  assert.equal(used, 24);
  const action = { type: "reactivate", email: sampleTeam.find(p => p.status === "Deactivated").email };
  assert.throws(() => updateTeam(sampleTeam, action, used), /No seats/);
  assert.equal(counts(updateTeam(sampleTeam, action, used + 1), used + 1).available, 0);
  assert.equal(counts(sampleTeam, 35).available, 11);
});

test("renewal accounts for plan, seats and cycle", () => {
  assert.equal(renewalTotal({ plan: "pro", cycle: "yearly" }, 30), 17640);
  assert.equal(renewalTotal({ plan: "pro", cycle: "monthly" }, 24), 1416);
});

test("usage groups preserve the cycle total", () => {
  for (const group of ["model", "member"]) {
    const rows = groupedUsage(group, MODEL_USAGE);
    assert.equal(rows.reduce((sum, [, n]) => sum + n, 0), 61240);
    assert.equal(new Set(rows.map(([name]) => name)).size, rows.length);
  }
});

test("channel availability is independent of stored choices and reset returns fresh preferences", () => {
  const matrix = defaultMatrix();
  assert.equal(Object.keys(matrix).length, events.length);
  assert.equal(canToggle("New sign-in", "Email", true, true), false);
  assert.equal(canToggle("Mentions", "Push", true, false), false);
  assert.equal(canToggle("Mentions", "Slack", false, true), false);
  assert.equal(canToggle("Mentions", "Slack", true, true), true);
  matrix.Mentions.Slack = false;
  assert.equal(defaultMatrix().Mentions.Slack, true);
});

test("quiet hours include the start, exclude the end and span midnight", () => {
  for (const [time, expected] of [["21:59", false], ["22:00", true], ["00:00", true], ["07:59", true], ["08:00", false]]) {
    assert.equal(quietAt(time, "22:00", "08:00"), expected);
  }
  assert.equal(quietAt("12:00", "11:00", "13:00"), true);
  assert.equal(quietAt("14:00", "11:00", "13:00"), false);
});

test("workspace fields reject invalid drafts while tax ID remains optional", () => {
  assert.ok(validateField("slug", "Upper Case"));
  assert.ok(validateField("slug", "-space"));
  assert.equal(validateField("slug", "team-42"), "");
  assert.ok(validateField("email", "no-at"));
  assert.ok(validateField("text", ""));
  assert.equal(validateField("tax", ""), "");
  assert.ok(validateField("tax", "!!!"));
});

test("webhook forms accept HTTPS examples without embedded login details", () => {
  assert.equal(validEndpoint("https://example.org/events"), true);
  for (const url of ["http://example.org", "not a url", "https://user@example.org", "file:///doc"]) {
    assert.equal(validEndpoint(url), false);
  }
});
