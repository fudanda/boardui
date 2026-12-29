export type Axis = { label: string; max: number; current: number; previous: number };
export const skills: Axis[] = [
  { label: "Quality", max: 10, current: 9, previous: 6 },
  { label: "Delivery", max: 50, current: 38, previous: 45 },
  { label: "Mentoring", max: 20, current: 16, previous: 10 },
  { label: "Planning", max: 100, current: 65, previous: 86 },
  { label: "Teamwork", max: 5, current: 4.6, previous: 3 },
  { label: "Growth", max: 10, current: 8, previous: 7 },
];

export function fraction(value: number, max: number) {
  return max > 0 && Number.isFinite(max) && Number.isFinite(value)
    ? Math.min(1, Math.max(0, value / max)) : null;
}

export type Goal = { label: string; value: number; target: number };
export const goals: Goal[] = [
  { label: "Product", value: 41500, target: 48000 },
  { label: "Growth", value: 25200, target: 36000 },
  { label: "Operations", value: 12000, target: 24000 },
  { label: "Support", value: 4900, target: 14000 },
];

export type Flow = { nodes: { name: string }[]; links: { source: number; target: number; value: number }[] };
export const cashFlow: Flow = {
  nodes: ["Subscriptions", "Services", "Partners", "Revenue", "Product", "Growth", "Operations", "Support"].map(name => ({ name })),
  links: [
    { source: 0, target: 3, value: 48500 },
    { source: 1, target: 3, value: 23600 },
    { source: 2, target: 3, value: 11500 },
    ...goals.map(({ value }, i) => ({ source: 3, target: i + 4, value })),
  ],
};

// Recharts requires an acyclic graph. A transfer through an internal node is counted only once.
export function measureFlow({ nodes, links }: Flow) {
  const incoming = nodes.map(() => 0);
  const outgoing = nodes.map(() => 0);
  const degrees = nodes.map(() => 0);
  const edges = nodes.map((): number[] => []);
  if (!links.length) return null;
  for (const { source, target, value } of links) {
    if (!Number.isInteger(source) || !Number.isInteger(target) || !nodes[source] || !nodes[target] ||
      !Number.isFinite(value) || value <= 0) return null;
    incoming[target] += value;
    outgoing[source] += value;
    degrees[target]++;
    edges[source].push(target);
  }
  const queue = degrees.flatMap((n, i) => n ? [] : [i]);
  const total = queue.reduce((sum, i) => sum + outgoing[i], 0);
  for (const i of queue) {
    if (!incoming[i] && !outgoing[i]) return null;
    if (incoming[i] && outgoing[i] && Math.abs(incoming[i] - outgoing[i]) > 1e-8) return null;
    for (const target of edges[i]) if (--degrees[target] === 0) queue.push(target);
  }
  if (queue.length !== nodes.length || !Number.isFinite(total)) return null;
  return { total, amounts: incoming.map((n, i) => n || outgoing[i]), ends: outgoing.flatMap((n, i) => n ? [] : [i]) };
}

export type Investment = { name: string; group: string; risk: number; change: number; amount?: number };
export const portfolio: Investment[] = [
  { name: "Atlas", group: "Equity", risk: 16, change: 8, amount: 22000 },
  { name: "Cedar", group: "Equity", risk: 21, change: 11, amount: 12000 },
  { name: "Brook", group: "Equity", risk: 13, change: 5, amount: 8000 },
  { name: "Coral", group: "Equity", risk: 18, change: -3, amount: 5500 },
  { name: "Orchid", group: "Equity", risk: 24, change: 7, amount: 14000 },
  { name: "Willow", group: "Bonds", risk: 4, change: 2, amount: 19000 },
  { name: "Dawn", group: "Bonds", risk: 8, change: 3, amount: 6000 },
  { name: "North", group: "Bonds", risk: 6, change: 5, amount: 3200 },
  { name: "Lake", group: "Bonds", risk: 11, change: -1, amount: 7100 },
  { name: "Harbor", group: "Mixed", risk: 10, change: 7, amount: 10500 },
  { name: "Sierra", group: "Mixed", risk: 14, change: 1, amount: 10000 },
  { name: "Echo", group: "Mixed", risk: 19, change: 4, amount: 18000 },
  { name: "Grove", group: "Mixed", risk: 8, change: 3 },
];

export function bubbleRadius(value: number | undefined, max: number) {
  return value != null && value > 0 && max > 0 ? 20 * Math.sqrt(value / max) : 5;
}
