import assert from "node:assert/strict";
import test from "node:test";
import { destination, initialTickets as tickets, insertionIndex, placeTicket, ticketSlot,
  visibleTickets } from "../../components/application/project-board/tickets.ts";

const cell = (top, left = 0, height = 100) => ({ top, left, height, width: 120 });
const ids = (items, lane) => items.filter(t => t.lane === lane).map(t => t.id);
const first = tickets[0];

test("Both halves and the gap map to stable insertion slots, including empty lanes", () => {
  const cells = [cell(45), cell(155, 0, 180), cell(345)];
  assert.equal(insertionIndex([], 20, 80, false), 0);
  assert.deepEqual([10, 95, 96, 150, 244, 246, 341, 500].map(y =>
    insertionIndex(cells, 20, y, false)), [0, 0, 1, 1, 1, 2, 2, 3]);
});

test("Wrapped grids use inline midpoints in both directions and preserve row boundaries", () => {
  const cells = [cell(0), cell(0, 130), cell(110)];
  assert.deepEqual([40, 125, 200].map(x => insertionIndex(cells, x, 60, false)), [0, 1, 2]);
  assert.deepEqual([200, 125, 40].map(x => insertionIndex([cells[1], cells[0]], x, 60, true)), [0, 1, 2]);
  assert.equal(insertionIndex(cells, 3, 105, false), 2);
  assert.equal(insertionIndex(cells, 3, 200, false), 3);
});

test("Moving to a neighboring card swaps positions and unchanged slots do not write", () => {
  const next = placeTicket(tickets, tickets, first, { lane: "Backlog", index: 1 }, "Manual");
  assert.deepEqual(ids(next, "Backlog"), ["UI-101", "UI-100", "UI-102"]);
  const origin = ticketSlot(tickets, first);
  assert.equal(placeTicket(tickets, tickets, first, origin, "Manual"), tickets);
  assert.deepEqual(destination(tickets, first, "Backlog", -1, "Manual"), origin);
  assert.equal(destination(tickets, first, "Backlog", Infinity, "Manual").index, 2);
});

test("Filtered drops use the next visible ID and preserve every other record", () => {
  const rows = tickets.filter(t => t.id !== "UI-104");
  const next = placeTicket(tickets, rows, first, { lane: "To do", index: 1 }, "Manual");
  assert.deepEqual(ids(next, "To do"), ["UI-103", "UI-104", "UI-100", "UI-105"]);
  assert.deepEqual(next.filter(t => t.id !== first.id), tickets.slice(1));
  assert.equal(placeTicket(tickets, rows, first, ticketSlot(rows, first), "Manual"), tickets);
});

test("Sorted lanes preview their actual tie order and never reorder within one stage", () => {
  for (const order of ["Priority", "Newest"]) {
    const sorted = rows => visibleTickets(rows, "", "All priorities", "All owners", order);
    const rows = sorted(tickets);
    assert.equal(placeTicket(tickets, rows, first, { lane: "Backlog", index: 1 }, order), tickets);
    const slot = destination(rows, first, "To do", 0, order);
    const next = placeTicket(tickets, rows, first, slot, order);
    assert.equal(ids(sorted(next), "To do")[slot.index], first.id);
  }
});
