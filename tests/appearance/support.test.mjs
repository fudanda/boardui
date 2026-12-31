import assert from "node:assert/strict";
import test from "node:test";
import { changeTicket, createTicket, requestPage, summary } from "../../components/application/support/tickets.ts";
import { sampleTickets } from "../../components/application/support/sample-tickets.ts";

const fields = { subject: "  Missing invoice  ", description: "  March  ", category: "Billing", urgent: true };
const first = sampleTickets[0];

test("new requests validate both fields, normalize text and allocate IDs independently of sorting", () => {
  for (const key of ["subject", "description"]) {
    assert.throws(() => createTicket([], { ...fields, [key]: "  " }, "Now"));
  }
  const ticket = createTicket([...sampleTickets].reverse(), fields, "Now");
  assert.equal(ticket.id, "SUP-2319");
  assert.equal(ticket.subject, "Missing invoice");
  assert.equal(ticket.urgent, true);
  assert.equal(ticket.diagnostics, undefined);
  assert.deepEqual(ticket.messages, [{ from: "you", time: "Now", body: "March" }]);
  const next = createTicket([ticket], { ...fields, diagnostics: "FanoQuench team" }, "Now");
  assert.equal(next.id, "SUP-2320");
  assert.equal(next.diagnostics, "FanoQuench team");
});

test("filters combine status and case-insensitive request ID, subject, category or assignee", () => {
  for (const query of [" sup-2318 ", "tax ID", "BILLING", "livia"]) {
    assert.deepEqual(requestPage(sampleTickets, "Waiting on you", query, 1).rows, [first]);
  }
  assert.equal(requestPage(sampleTickets, "Solved", "sup-2318", 1).total, 0);
  assert.equal(requestPage(sampleTickets, "All statuses", "", 2).rows.length, 1);
  assert.equal(requestPage(sampleTickets, "Solved", "", 2).current, 1);
});

test("a reply leaves the waiting queue without mutating previous messages", () => {
  const reply = { type: "reply", body: "  March  ", time: "Now" };
  assert.throws(() => changeTicket(first, { ...reply, body: "  " }));
  const changed = changeTicket(first, reply);
  assert.equal(changed.status, "In progress");
  assert.equal(first.messages.length, 2);
  assert.equal(changed.messages.length, 3);
  assert.equal(changed.messages.at(-1).body, "March");
  assert.equal(summary([changed]).waiting, 0);
  assert.equal(summary([changed]).open, 1);
});

test("only solved tickets accept ratings and reopening clears the old rating", () => {
  const solved = changeTicket(first, { type: "solve" });
  assert.throws(() => changeTicket(solved, { type: "reply", body: "Oops", time: "Now" }));
  assert.throws(() => changeTicket(first, { type: "rate", helpful: false }));
  const rated = changeTicket(solved, { type: "rate", helpful: false });
  assert.equal(summary([rated]).satisfaction, 0);
  const reopened = changeTicket(rated, { type: "reopen" });
  assert.equal(reopened.status, "In progress");
  assert.equal(reopened.helpful, undefined);
  assert.deepEqual(reopened.messages, first.messages);
  assert.equal(summary([reopened]).satisfaction, null);
});

test("summary distinguishes waiting from open and ignores unrated requests", () => {
  assert.deepEqual(summary(sampleTickets), { open: 4, waiting: 2, solved: 4, satisfaction: 100 });
  const negative = changeTicket(changeTicket(first, { type: "solve" }), { type: "rate", helpful: false });
  assert.deepEqual(summary([negative, ...sampleTickets.slice(1)]),
    { open: 3, waiting: 1, solved: 5, satisfaction: 75 });
});
