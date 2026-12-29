export const teams = ["Product", "Design", "Sales", "Operations", "Support", "Labs"];
const first = ["Ava", "Noah", "Alex", "Mia", "Leo", "Isla", "Eli", "Nina", "Rae", "Kai", "Sara", "Felix"];
const last = ["Kim", "Patel", "Rivera", "Chen", "Singh", "Taylor", "Ross", "Lee"];
export const employees = Array.from({ length: 96 }, (_, i) => ({
  id: i, name: first[i % first.length] + " " + last[Math.floor(i / first.length)],
  team: teams[i % 5], office: ["Berlin", "London", "Tokyo", "Remote"][i % 4],
  joined: Math.floor(i / 6) - 3, left: i % 7 === 0 ? Math.min(12, Math.floor(i / 6) + 1) : null,
  salary: 54000 + i * 17000 % 113000, leave: false, source: ["Referral", "Direct", "Recruiter"][i%3],
  score: 60 + i * 17 % 40,
}));
export const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function hrReport(team: string, span: number, staff = employees) {
  const start = 13 - span;
  const list = staff.filter(e => team === "All teams" || e.team === team);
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
  ].map((r, index) => ({ ...r, account: ["Checking", "Savings", "Business"][(day + index) % 3], day, id: "TX-" + (1030 + i * 3 + index) }));
});
export function financeReport(span: number, book = ledger) {
  const days = book.slice(-span);
  const rows = days.flat().reverse();
  const sum = (list: typeof rows) => list.reduce((n, r) => n + r.amount, 0);
  const opening = 48000 + sum(book.slice(0, -span).flat());
  const income = sum(rows.filter(r => r.amount > 0));
  const spend = income - sum(rows);
  const balance = opening + income - spend;
  const expenses = categories.map(label => ({ label, value: -sum(rows.filter(r => r.name === label)) }));
  const sources = ["Subscriptions", "Services"];
  // Draw only non-empty streams. Draw down reserves when spending exceeds revenue.
  const incoming = sources.map(label => ({ label, value: sum(rows.filter(r => r.name === label)) }))
    .concat({ label: "Reserves", value: spend - income }).filter(r => r.value > 0);
  const outgoing = expenses.concat({ label: "Savings", value: income - spend }).filter(r => r.value > 0);
  const center = incoming.length;
  const flow = {
    nodes: [...incoming, { label: "Cash flow" }, ...outgoing].map(r => ({ name: r.label })),
    links: [
      ...incoming.map(({ value }, source) => ({ source, target: center, value })),
      ...outgoing.map(({ value }, i) => ({ source: center, target: center + 1 + i, value })),
    ],
  };
  const daily = days.map((day,i) => ({ label: "Dec " + (32 - days.length + i), value: -sum(day.filter(t => t.amount < 0)) }));
  return { opening, income, spend, balance, expenses, flow, daily, rows };
}
