import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { hrReport, employees, financeReport, ledger } from "../../components/application/insights/business.ts";
import { measureFlow } from "../../components/application/insights/analytics-model.ts";
import { initialThreads, saved, serialize } from "../../components/application/studio/sessions.ts";
import { advance } from "../../components/application/studio/prompts.ts";
import { examples } from "../../components/application/app-shell/local-examples.ts";
import { elapsedMinutes } from "../../components/application/relative-time.ts";
import { initialTickets, visibleTickets } from "../../components/application/project-board/tickets.ts";

test("employee edits affect department, headcount, trend and exits together", () => {
  const person = { ...employees[1], team: "Labs", joined: 12 };
  assert.equal(hrReport("Labs",3,[person]).active.length,1);
  const after = hrReport("Labs",3,[{...person,left:12}]);
  assert.equal(after.active.length,0);
  assert.deepEqual(after.trend.at(-1).values,[1,1]);
});

test("a ledger with empty days or a drawdown has no dangling Sankey edges", () => {
  const empty = ledger.map(() => []);
  assert.equal(financeReport(7,empty).daily.length,7);
  assert.equal(financeReport(7,empty).balance,48000);
  for (const row of ledger.at(-1)) {
    const r = financeReport(7,[...empty.slice(1),[row]]);
    assert.equal(measureFlow(r.flow).total,Math.abs(row.amount));
    assert.equal(r.balance,48000+row.amount);
    assert.equal(r.daily.at(-1).label,"Dec 31");
  }
});

test("queued attachments advance in order and removal unblocks the next", () => {
  const q = [1,2,3].map(id => ({id,file:{size:1024},progress:0}));
  const first = advance(q);
  assert.deepEqual(first.map(f => f.progress),[9,0,0]);
  assert.deepEqual(advance(first.slice(1)).map(f => f.progress),[9,0]);
});

test("old, custom and invalid participants are handled explicitly", () => {
  const rows = initialThreads(true);
  assert.equal(saved.safeParse(rows).success,true);
  rows[0].members.push("agent-" + crypto.randomUUID());
  assert.deepEqual(saved.parse(JSON.parse(serialize(rows)))[0].members,rows[0].members);
  rows[0].members.push("Personal");
  assert.equal(saved.safeParse(rows).success,false);
  rows[0].members = ["Unknown"];
  assert.equal(saved.safeParse(rows).success,false);
});

test("additional owners participate in board filtering", () => {
  const row = { ...initialTickets[0], collaborators:["Aspen Lubin"] };
  assert.equal(visibleTickets([row],"","All priorities","Aspen Lubin","Manual").length,1);
});

test("sort active and relative update dates before pagination", () => {
  assert.deepEqual(["Active now","12 min ago","3 hours ago","Yesterday","2 days ago","1 week ago","Last month"]
    .map(elapsedMinutes),[0,12,180,1440,2880,10080,43200]);
});

test("local examples have routes and exclude generative cards and chats", () => {
  assert.equal(Object.keys(examples).length, 59);
  assert.deepEqual(examples["plugin-center"], ["/enterprise/plugins"]);
  assert.deepEqual(examples["extension-records"], ["/enterprise/extensions"]);
  assert.deepEqual(examples["platform-enterprises"], ["/enterprise/companies"]);
  assert.deepEqual(examples["data-analytics"], ["/enterprise/analytics"]);
  assert.deepEqual(examples["configuration-records"], ["/enterprise/configuration"]);
  assert.deepEqual(examples["file-management"], ["/enterprise/files"]);
  assert.deepEqual(examples["authentication-security"], ["/enterprise/security"]);
  assert.deepEqual(examples["global-workspace"], ["/enterprise/workspace"]);
  assert.deepEqual(examples["department-management"], ["/enterprise/departments"]);
  assert.deepEqual(examples["menu-management"], ["/enterprise/menus"]);
  assert.deepEqual(examples["role-management"], ["/enterprise/roles"]);
  assert.deepEqual(examples["dictionary-management"], ["/enterprise/dictionaries"]);
  assert.deepEqual(examples["user-management"], ["/enterprise/users"]);
  assert.deepEqual(examples["online-sessions"], ["/enterprise/sessions"]);
  for (const [slug,[path]] of Object.entries(examples)) {
    assert.doesNotMatch(slug,/weather|stocks|places-map/);
    assert.ok(existsSync(new URL("../../app" + path + "/page.tsx",import.meta.url)),path);
  }
});
