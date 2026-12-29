import type { Customer } from "../data-table/customer-data";

export const periods = ["Weekly", "Monthly", "Yearly"] as const;
export type Period = typeof periods[number];
export const ranges = {
  Weekly: { label: "Dec 21–27, 2026", comparison: "Previous week" },
  Monthly: { label: "Jan–Dec 2026", comparison: "Previous year" },
  Yearly: { label: "2022–2026", comparison: "2017–2021" },
};
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const day = 86_400_000;
const weekStart = Date.UTC(2026, 11, 21);

// Give the seeded customer fixture a stable reporting clock. Keep enough
// samples in the final two weeks to exercise every period in the demo.
export function dashboardCustomers(customers: Customer[]) {
  return customers.map((row, index) => {
    const hour = (index * 11 + Math.floor(index / 7)) % 24;
    const date = new Date(row.updatedTs);
    const updatedTs = index < 49
      ? weekStart + ((index % 7) - (index < 28 ? 0 : 7)) * day + hour * 3_600_000
      : Date.UTC(index < 270 ? 2026 : index < 490 ? 2025 : 2017 + index % 8,
          index < 270 ? index % 11 : date.getMonth(), date.getDate(), hour);
    const stamp = new Date(updatedTs);
    const updated = months[stamp.getUTCMonth()] + " " + String(stamp.getUTCDate()).padStart(2, "0") + ", " + stamp.getUTCFullYear();
    return { ...row, updatedTs, updated };
  });
}

export type Point = { label: string; current: number; previous: number };

function bucket(timestamp: number, period: Period) {
  if (period === "Weekly") return Math.floor((timestamp - weekStart) / day);
  const date = new Date(timestamp);
  const year = date.getUTCFullYear();
  return period === "Monthly" ? (year - 2026) * 12 + date.getUTCMonth() : year - 2022;
}

export function dashboardReport(customers: Customer[], period: Period) {
  const labels = period === "Weekly" ? days : period === "Monthly" ? months : ["2022", "2023", "2024", "2025", "2026"];
  const series = (): Point[] => labels.map(label => ({ label, current: 0, previous: 0 }));
  const revenue = series();
  const earnings = series();
  const activity = days.map(label => ({ label, hours: Array<number>(24).fill(0) }));
  const rows: Customer[] = [];
  const counts = () => ({ customers: 0, completed: 0, processing: 0, waiting: 0 });
  const totals = { current: counts(), previous: counts() };

  for (const customer of customers) {
    const offset = bucket(customer.updatedTs, period);
    if (offset < -labels.length || offset >= labels.length) continue;
    const range = offset < 0 ? "previous" : "current";
    const index = offset < 0 ? labels.length + offset : offset;
    totals[range].customers++;
    totals[range][customer.purchase]++;
    if (range === "current") {
      rows.push(customer);
      const at = new Date(customer.updatedTs);
      activity[(at.getUTCDay() + 6) % 7].hours[at.getUTCHours()]++;
    }
    if (customer.purchase === "completed") {
      revenue[index][range] += customer.price;
      // Sample net proceeds after a 15% fee, rounded once per order to whole USD.
      earnings[index][range] += Math.round(customer.price * 85 / 100);
    }
  }
  return { rows, totals, revenue, earnings, activity };
}

export type DashboardReport = ReturnType<typeof dashboardReport>;

export function change(current: number, previous: number) {
  const percent = previous === 0 ? 0 : Math.round((current - previous) / previous * 1000) / 10;
  if (previous === 0 && current > 0) return { label: "New", color: "neutral" as const };
  if (percent === 0) return { label: "0%", color: "neutral" as const };
  return {
    label: (percent > 0 ? "+" : "") + percent + "%",
    color: percent > 0 ? "lime" as const : "rose" as const,
  };
}
