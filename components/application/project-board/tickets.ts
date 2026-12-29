export const lanes = ["Backlog", "To do", "In progress", "Review", "Done"];
export const priorities = ["Urgent", "High", "Medium", "Low"];
export const members = ["John Clarkson", "Aspen Lubin", "Michael Ekstrom", "Kianna Vaccaro", "Unassigned"];
export const projects = ["Workspace", "Design system", "Agent tools"];
export type Ticket = {
  id: string; title: string; lane: string; project: string; owner: string; priority: string;
  description: string; comments: string[]; usage: number[];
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
  comments: i % 3 ? ["Please include a narrow-screen example."] : [],
  usage: Array.from({ length: 10 }, (_, j) => 50 + ((i + 1) * (j + 3) * 47) % 500),
}));

export function moveTicket(tickets: Ticket[], id: string, lane: string, before?: string) {
  const ticket = tickets.find(t => t.id === id);
  if (!ticket || !lanes.includes(lane) || before === id) return tickets;
  const rest = tickets.filter(t => t.id !== id);
  const index = before ? rest.findIndex(t => t.id === before && t.lane === lane) : rest.length;
  if (index < 0) return tickets;
  rest.splice(index, 0, { ...ticket, lane });
  return rest;
}

export function visibleTickets(tickets: Ticket[], search: string, priority: string, owner: string, sort: string) {
  const term = search.trim().toLowerCase();
  const matches = tickets.filter(t => (priority === "All priorities" || priority === t.priority) &&
    (owner === "All owners" || owner === t.owner) && [t.title, t.id, t.project].some(value => value.toLowerCase().includes(term)));
  if (sort === "Priority") matches.sort((a, b) => priorities.indexOf(a.priority) - priorities.indexOf(b.priority));
  if (sort === "Newest") matches.sort((a, b) => b.id.localeCompare(a.id, "en", { numeric: true }));
  return matches;
}
