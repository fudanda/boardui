export const statuses = ["In progress", "Waiting on you", "Solved"] as const;
export const categories = ["Billing", "Account and access", "Integrations", "Something is broken", "Something else"] as const;
export type Status = typeof statuses[number];

export interface RequestFields {
  subject: string;
  category: typeof categories[number];
  urgent: boolean;
  description: string;
  diagnostics?: string;
}

export interface Message {
  from: "you" | "support";
  body: string;
  time: string;
}

export interface Ticket {
  id: string;
  subject: string;
  category: RequestFields["category"];
  urgent: boolean;
  status: Status;
  agent: string;
  updated: string;
  messages: Message[];
  diagnostics?: string;
  helpful?: boolean;
}

export function summary(tickets: Ticket[]) {
  const solved = tickets.filter(t => t.status === "Solved");
  const rated = solved.filter(t => t.helpful !== undefined);
  return {
    open: tickets.length - solved.length,
    waiting: tickets.filter(t => t.status === "Waiting on you").length,
    solved: solved.length,
    satisfaction: rated.length ? Math.round(100 * rated.filter(t => t.helpful).length / rated.length) : null,
  };
}

export function requestPage(tickets: Ticket[], status: string, search: string, page: number, translate = (text: string) => text) {
  const term = search.toLowerCase().trim();
  const filtered = tickets.filter(t => (status === "All statuses" || t.status === status) &&
    [t.id, t.subject, t.agent, t.category, translate(t.subject), translate(t.agent), translate(t.category)].some(value => value.toLowerCase().includes(term)));
  const size = 7;
  const pages = Math.ceil(filtered.length / size);
  const current = Math.max(1, Math.min(page, pages));
  return { total: filtered.length, pages, current, rows: filtered.slice((current - 1) * size, current * size) };
}

export function createTicket(tickets: Ticket[], fields: RequestFields, time: string): Ticket {
  const { subject, description, category, urgent, diagnostics } = fields;
  if (!subject.trim() || !description.trim()) throw new Error("Enter a subject and description.");
  const number = Math.max(0, ...tickets.map(t => Number(t.id.slice(4)))) + 1;
  return {
    id: "SUP-" + number, subject: subject.trim(), category, urgent, diagnostics,
    status: "In progress", agent: "Support team", updated: "Just now",
    messages: [{ from: "you", body: description.trim(), time }],
  };
}

export type Change = { type: "reply"; body: string; time: string }
  | { type: "solve" } | { type: "reopen" } | { type: "rate"; helpful: boolean };

export function changeTicket(ticket: Ticket, change: Change): Ticket {
  if (ticket.status === "Solved") {
    if (change.type === "reopen") return { ...ticket, status: "In progress", updated: "Just now", helpful: undefined };
    if (change.type === "rate") return { ...ticket, helpful: change.helpful };
  } else {
    if (change.type === "solve") return { ...ticket, status: "Solved", updated: "Just now" };
    if (change.type === "reply" && change.body.trim()) {
      return {
        ...ticket, status: "In progress", updated: "Just now",
        messages: [...ticket.messages, { from: "you", body: change.body.trim(), time: change.time }],
      };
    }
  }
  throw new Error("This action is not available for the current request.");
}

// In-memory send boundary. Keep drafts available for a manual retry on failure.
export async function demoSend() {
  await new Promise(resolve => setTimeout(resolve, 350));
  if (!navigator.onLine) throw new Error("You’re offline. Reconnect and try again.");
}

export function messageTime() {
  return new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
}
