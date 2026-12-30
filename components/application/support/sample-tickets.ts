import type { Ticket } from "./tickets";

export const agents: Record<string, string> = {
  "Livia Saris": "/avatars/livia-saris.webp",
  "John Clarkson": "/avatars/john-clarkson.webp",
  "Maria Lubin": "/avatars/maria-lubin.webp",
};

export const sampleTickets: Ticket[] = [
  {
    id: "SUP-2318", subject: "Update the tax ID on our invoice", category: "Billing",
    agent: "Livia Saris", updated: "12 min ago", status: "Waiting on you", urgent: false,
    messages: [
      { from: "you", body: "Our new tax ID is saved in settings but the last invoice still has the previous one.", time: "09:15 AM" },
      { from: "support", body: "I can reissue the invoice. Which billing month should I check?", time: "09:27 AM" },
    ],
  },
  {
    id: "SUP-2311", subject: "Webhook retries after a timeout", category: "Integrations",
    agent: "John Clarkson", updated: "1 hour ago", status: "In progress", urgent: true,
    messages: [
      { from: "you", body: "We see delivery timeouts on our orders endpoint. Can you check whether these events will retry?", time: "08:40 AM" },
      { from: "support", body: "I’m checking the delivery logs against the current webhook incident.", time: "08:51 AM" },
    ],
  },
  {
    id: "SUP-2304", subject: "Increase our seat limit before renewal", category: "Billing",
    agent: "Maria Lubin", updated: "Yesterday", status: "In progress", urgent: false,
    messages: [{ from: "you", body: "Can we increase the limit by five seats on the next invoice?", time: "Yesterday" }],
  },
  {
    id: "SUP-2297", subject: "An invitation link has expired", category: "Account and access",
    agent: "Livia Saris", updated: "2 days ago", status: "Solved", urgent: false, helpful: true,
    messages: [
      { from: "you", body: "Our new designer can’t join using an old invitation.", time: "3 days ago" },
      { from: "support", body: "The invitation expired. You can resend it from Team members → Invited.", time: "2 days ago" },
    ],
  },
  {
    id: "SUP-2290", subject: "Include archived projects in CSV exports", category: "Something is broken",
    agent: "John Clarkson", updated: "3 days ago", status: "Waiting on you", urgent: false,
    messages: [
      { from: "you", body: "I need archived projects in the monthly report.", time: "4 days ago" },
      { from: "support", body: "Can you confirm whether Include archived is enabled in the export settings?", time: "3 days ago" },
    ],
  },
  {
    id: "SUP-2284", subject: "Duplicate alerts in Slack", category: "Integrations",
    agent: "Maria Lubin", updated: "5 days ago", status: "Solved", urgent: false, helpful: true,
    messages: [
      { from: "you", body: "Each alert arrives twice.", time: "6 days ago" },
      { from: "support", body: "We removed a duplicate subscription. The test alert was delivered once.", time: "5 days ago" },
    ],
  },
  {
    id: "SUP-2271", subject: "Transfer workspace ownership", category: "Account and access",
    agent: "Livia Saris", updated: "1 week ago", status: "Solved", urgent: false,
    messages: [
      { from: "you", body: "Where can I transfer this workspace to another admin?", time: "1 week ago" },
      { from: "support", body: "The owner can start a transfer from the company settings panel.", time: "1 week ago" },
    ],
  },
  {
    id: "SUP-2260", subject: "Change the billing contact", category: "Billing",
    agent: "Maria Lubin", updated: "2 weeks ago", status: "Solved", urgent: false, helpful: true,
    messages: [
      { from: "you", body: "Please help me change who receives receipts.", time: "2 weeks ago" },
      { from: "support", body: "The new billing contact is confirmed for future receipts.", time: "2 weeks ago" },
    ],
  },
];

export function sampleSubject(ticket: Ticket, t: (value: string) => string) {
  return ticket.id === "chat" || sampleTickets.some(seed => seed.id === ticket.id) ? t(ticket.subject) : ticket.subject;
}

// The seeded messages retain object identity when a new reply is appended.
export function sampleBody(ticket: Ticket, index: number, t: (value: string) => string) {
  const message = ticket.messages[index];
  const seed = sampleTickets.find(row => row.id === ticket.id);
  return message.from === "support" || seed?.messages[index] === message ? t(message.body) : message.body;
}
