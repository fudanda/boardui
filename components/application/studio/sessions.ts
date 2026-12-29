import { z } from "zod";

export const members = ["Personal", "Jules", "Lena"] as const;
const member = z.union([z.enum(members),z.string().regex(/^agent-[a-f0-9-]{36}$/)]);
export type Member = z.infer<typeof member>;
export const plugins = ["Documents", "Spreadsheets", "Videos"] as const;
const message = z.object({
  author: z.string(), text: z.string(), mine: z.boolean().optional(), search: z.boolean().optional(),
  files: z.array(z.string()).optional(), meta: z.string().optional(), vote: z.enum(["Helpful", "Retry"]).optional(),
});
export type Message = z.infer<typeof message>;
const thread = z.object({
  id: z.string(), title: z.string(), project: z.string(), members: z.array(member).min(1).max(15).refine(ids => new Set(ids).size === ids.length),
  messages: z.array(message), draft: z.string().max(4000), plugins: z.array(z.enum(plugins)), reverted: z.array(z.number().int().min(0).max(2)).optional(), brief: z.boolean().optional(),
});
export const saved = z.array(thread).min(1).max(30).refine(rows => new Set(rows.map(t => t.id)).size === rows.length);
export type Thread = z.infer<typeof thread> & { pending?: Message[] };

export function makeThread(id: string, title: string, project: string, participants: Member[], intro: string): Thread {
  return { id, title, project, draft: "", members: participants, plugins: [], messages: [{ author: "Workspace", text: intro }] };
}
export function initialThreads(group: boolean) {
  return group ? [
    makeThread("launch", "Launch room", "Team", [...members], "Review a launch plan with your strategist, designer and analyst."),
    makeThread("solo", "Direct message", "Direct", ["Personal"], "Plan your next sprint with your personal assistant."),
  ] : [
    makeThread("store", "Storefront hero", "Web", ["Personal"], "I updated the landing page headline and the call to action. Inspect the changes or open Preview."),
    makeThread("pricing", "Plan comparison", "Web", ["Personal"], "The pricing card now includes annual billing."),
    makeThread("docs", "Quick start", "Docs", ["Personal"], "The setup guide includes an example project."),
  ];
}

export function deliver(threads: Thread[], id: string) {
  return threads.map(t => {
    if (t.id !== id || !t.pending?.length) return t;
    const [next, ...pending] = t.pending;
    return { ...t, messages: [...t.messages, next], pending };
  });
}

export function serialize(threads: Thread[]) {
  return JSON.stringify(threads.map(({ pending, ...t }) => ({
    ...t, messages: t.messages.slice(-100),
  })));
}

export function usage(year: number, month: number) {
  const count = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return Array.from({ length: count }, (_, i) => {
    const date = new Date(Date.UTC(year, month, i + 1));
    const idle = date.getUTCDay() === 0 || (i + month) % 11 === 3;
    const values = members.map((_, n) => idle ? 0 : ((i + 12) * (n + 31) * (month + 2) * 41 + year * (n + 2)) % 2600);
    return { label: String(i + 1), values, total: values.reduce((a, b) => a + b, 0) };
  });
}
