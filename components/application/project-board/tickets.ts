export const lanes = ["Backlog", "To do", "In progress", "Review", "Done"];
export const priorities = ["Urgent", "High", "Medium", "Low"];
export const members = ["John Clarkson", "Aspen Lubin", "Michael Ekstrom", "Kianna Vaccaro", "Unassigned"];
export const projects = ["Workspace", "Design system", "Agent tools"];
export type Ticket = {
  id: string; title: string; lane: string; project: string; owner: string; priority: string;
  collaborators?: string[]; resource?: string;
  description: string; comments: { author: string; time: string; body: string }[]; usage: number[];
};
const titles = [
  "Add team shortcuts to quick search", "Review the invoice export flow", "Explore agent handoff cards",
  "Connect mobile navigation", "Audit keyboard focus states", "Summarize long conversations",
  "Add conversion reporting", "Update chart palettes", "Preview tool runs",
  "Restore saved dashboard filters", "Document compact controls", "Improve streamed replies",
  "Check notification preferences", "Refine the spacing scale", "Group agent events by task",
];
export const initialTickets: Ticket[] = titles.map((title, i) => ({
  id: "UI-" + (100 + i), title, lane: lanes[Math.floor(i / 3)], project: projects[i % 3],
  owner: members[i % 5], priority: priorities[(i + 1) % 4],
  description: "Verify " + title.toLowerCase() + " across desktop, mobile and reduced motion settings.",
  comments: i % 3 ? [{ author: members[i%4], time: "Dec 14, 10:24", body: "Please include a narrow-screen example." }] : [],
  usage: Array.from({ length: 10 }, (_, j) => 50 + ((i + 1) * (j + 3) * 47) % 500),
}));

export function moveTicket(tickets: Ticket[], id: string, lane: string, before?: string) {
  const ticket = tickets.find(t => t.id === id);
  if (!ticket || !lanes.includes(lane) || before === id) return tickets;
  const rest = tickets.filter(t => t.id !== id);
  const index = before ? rest.findIndex(t => t.id === before && t.lane === lane) : rest.length;
  if (index < 0) return tickets;
  if (ticket.lane === lane) {
    const siblings = tickets.filter(t => t.lane === lane);
    const next = siblings[siblings.indexOf(ticket) + 1];
    if (next?.id === before) return tickets;
  }
  rest.splice(index, 0, { ...ticket, lane });
  return rest;
}

// A translated seed must never replace an edited title or become the saved value.
export function displayTicket(ticket: Ticket, translate: (text: string) => string) {
  const seed = initialTickets.find(row => row.id === ticket.id);
  return {
    title: seed?.title === ticket.title ? translate(ticket.title) : ticket.title,
    description: seed?.description === ticket.description ? translate(ticket.description) : ticket.description,
  };
}

export function visibleTickets(tickets: Ticket[], search: string, priority: string, owner: string, sort: string, translate = (text: string) => text) {
  const term = search.trim().toLowerCase();
  const matches = tickets.filter(t => (priority === "All priorities" || priority === t.priority) &&
    (owner === "All owners" || owner === t.owner || t.collaborators?.includes(owner)) && [t.title, t.id, t.project, displayTicket(t, translate).title, translate(t.project), translate(t.owner)].some(value => value.toLowerCase().includes(term)));
  return sortTickets(matches, sort);
}

function sortTickets(rows: Ticket[], sort: string) {
  if (sort === "Priority") rows.sort((a, b) => priorities.indexOf(a.priority) - priorities.indexOf(b.priority));
  if (sort === "Newest") rows.sort((a, b) => b.id.localeCompare(a.id, "en", { numeric: true }));
  return rows;
}

export type Slot = { lane: string; index: number };
export type Cell = { left: number; top: number; width: number; height: number };

// Measure against the undisturbed layout. A placeholder must not move its own hit target.
export function insertionIndex(cells: Cell[], x: number, y: number, rtl: boolean) {
  for (let i = 0; i < cells.length;) {
    let end = i + 1;
    while (end < cells.length && cells[end].top === cells[i].top) end++;
    const row = cells.slice(i, end);
    if (y < cells[i].top) return i;
    if (row.length === 1) {
      if (y <= row[0].top + row[0].height / 2) return i;
    } else if (y <= Math.max(...row.map(c => c.top + c.height))) {
      const hit = row.findIndex(c => rtl ? x > c.left + c.width / 2 : x < c.left + c.width / 2);
      return hit === -1 ? end : i + hit;
    }
    i = end;
  }
  return cells.length;
}

export function ticketSlot(rows: Ticket[], ticket: Ticket): Slot {
  return { lane: ticket.lane, index: rows.filter(t => t.lane === ticket.lane).findIndex(t => t.id === ticket.id) };
}

// Slot indices exclude the dragged card. Sorted lanes always preview their computed order.
export function destination(rows: Ticket[], ticket: Ticket, lane: string, index: number, order: string): Slot {
  const rest = rows.filter(t => t.lane === lane && t.id !== ticket.id);
  if (order === "Manual") return { lane, index: Math.max(0, Math.min(rest.length, index)) };
  if (ticket.lane === lane) return ticketSlot(rows, ticket);
  return { lane, index: sortTickets([...rest, ticket], order).indexOf(ticket) };
}

export function placeTicket(tickets: Ticket[], rows: Ticket[], ticket: Ticket, target: Slot, order: string) {
  const origin = ticketSlot(rows, ticket);
  if (target.lane === origin.lane && (order !== "Manual" || target.index === origin.index)) return tickets;
  const before = rows.filter(t => t.lane === target.lane && t.id !== ticket.id)[target.index];
  return moveTicket(tickets, ticket.id, target.lane, order === "Manual" ? before?.id : undefined);
}
