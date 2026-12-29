export const teams = ["Product", "Design", "Sales", "Operations", "Support", "Labs"];
const first = ["Ava", "Noah", "Alex", "Mia", "Leo", "Isla", "Eli", "Nina", "Rae", "Kai", "Sara", "Felix"];
const last = ["Kim", "Patel", "Rivera", "Chen", "Singh", "Taylor", "Ross", "Lee"];
export const employees = Array.from({ length: 96 }, (_, i) => ({
  id: i, name: first[i % first.length] + " " + last[Math.floor(i / first.length)],
  team: teams[i % 5], office: ["Berlin", "London", "Tokyo", "Remote"][i % 4],
  joined: Math.floor(i / 6) - 3, left: i % 7 === 0 ? Math.min(12, Math.floor(i / 6) + 1) : null,
  score: 60 + i * 17 % 40,
}));
export const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function hrReport(team: string, span: number) {
  const start = 13 - span;
  const list = employees.filter(e => team === "All teams" || e.team === team);
  const active = list.filter(e => e.left === null);
  const hires = list.filter(e => e.joined >= start);
  const exits = list.filter(e => e.left !== null && e.left >= start);
  const trend = months.slice(-span).map((label, i) => ({ label, values: [
    hires.filter(e => e.joined === start + i).length, exits.filter(e => e.left === start + i).length,
  ] }));
  const engagement = active.length ? active.reduce((sum, e) => sum + e.score, 0) / active.length : null;
  return { list, active, hires, exits, trend, engagement };
}

export const categories = ["Payroll", "Cloud", "Office", "Travel"];
export const ledger = Array.from({ length: 31 }, (_, i) => {
  const day = i + 1;
  return [
    { name: i % 2 ? "Subscriptions" : "Services", amount: 1450 + i * 557 % 2300 },
    { name: categories[i % 4], amount: -(400 + i * 373 % 1200) },
    { name: categories[(i + 1) % 4], amount: -(120 + i * 73 % 570) },
  ].map((r, index) => ({ ...r, day, id: "TX-" + (1030 + i * 3 + index) }));
});
export function financeReport(span: number) {
  const days = ledger.slice(-span);
  const rows = days.flat().reverse();
  const sum = (list: typeof rows) => list.reduce((n, r) => n + r.amount, 0);
  const opening = 48000 + sum(ledger.slice(0, -span).flat());
  const income = sum(rows.filter(r => r.amount > 0));
  const spend = income - sum(rows);
  const balance = opening + income - spend;
  const expenses = categories.map(label => ({ label, value: -sum(rows.filter(r => r.name === label)) }));
  const sources = ["Subscriptions", "Services"];
  const flow = {
    nodes: [...sources, "Revenue", ...categories, "Savings"].map(name => ({ name })),
    links: [
      ...sources.map((name, source) => ({ source, target: 2, value: sum(rows.filter(r => r.name === name)) })),
      ...[...expenses, { value: income - spend }].map(({ value }, i) => ({ source: 2, target: i + 3, value })),
    ],
  };
  const daily = days.map(day => ({ label: "Dec " + day[0].day, value: -sum(day.filter(t => t.amount < 0)) }));
  return { opening, income, spend, balance, expenses, flow, daily, rows };
}
