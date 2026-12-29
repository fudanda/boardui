export type Amount = { label: string; value: number };
export type Series = { label: string; values: (number | null)[] };
export type ComboPoint = { label: string; spend: number; revenue: number | null };

export function ratio(n: number, d: number) {
  return d > 0 ? n / d : null;
}

export function shares(values: (number | null)[]) {
  const total = values.reduce<number>((sum, n) => sum + (n ?? 0), 0);
  return values.map(value => value === null ? null : total ? value / total * 100 : 0);
}

export function returns(data: ComboPoint[]) {
  const measured = data.filter(row => row.revenue !== null && row.spend > 0);
  const spend = data.reduce((sum, row) => sum + row.spend, 0);
  return {
    spend,
    roas: ratio(measured.reduce((n, row) => n + row.revenue!, 0), measured.reduce((n, row) => n + row.spend, 0)),
  };
}

export function intensity(value: number | null, max: number) {
  if (value === null) return null;
  return value && max > 0 ? 0.2 + 0.8 * value / max : 0;
}

export const channels = ["Google Ads", "Meta", "LinkedIn", "Email", "Referral", "X Ads"];
export const objectives = ["Conversions", "Traffic", "Awareness", "Leads", "Retargeting"];
export const statuses = ["Active", "Paused", "Draft"];
export const periods = ["7 days", "30 days", "12 months"] as const;
export type Period = typeof periods[number];
export type Campaign = {
  id: number; name: string; channel: string; objective: string; status: string; budget: number;
  page: string; updated: string; noHistory?: boolean;
};
const names = ["Product launch", "Founder stories", "Brand search", "Cart reminders", "Partner program",
  "Trial onboarding", "Autumn collection", "Design webinar", "Creator series", "Weekly digest"];
export const campaigns: Campaign[] = Array.from({ length: 80 }, (_, i) => ({
  id: i + 1, name: names[i % names.length] + " · " + ["US", "EU", "UK", "India", "Japan", "Canada", "France", "Global"][Math.floor(i / 10)],
  channel: channels[i % channels.length], objective: objectives[(i + Math.floor(i / 4)) % objectives.length],
  status: ["Active", "Paused", "Active", "Draft", "Active", "Active", "Paused"][i % 7],
  budget: 200 + i * 7919 % 28000, page: ["/pricing", "/trial", "/blog", "/events", "/shop"][i % 5],
  updated: new Date(Date.UTC(2026, 11, 28 - i)).toISOString().slice(0, 10),
}));

// The reporting clock is fixed so SSR and the interactive dashboard agree.
// Each campaign has a daily series. A new campaign starts with no historical spend.
function sample(row: Campaign, day: number) {
  const seed = row.id * 73 + day * 37;
  const weight = 0.5 + ((seed * seed) % 97) / 100 + 0.23 * Math.sin(day / 4) + day / 1800;
  const spend = row.status === "Draft" || row.noHistory || (row.status === "Paused" && day > 720)
    ? 0 : Math.round(row.budget * weight / 365);
  const clicks = Math.round(spend * (0.42 + row.id % 9 / 10));
  const visits = Math.round(clicks * 0.94);
  const conversions = Math.round(visits * (0.02 + row.id % 8 / 100));
  return { spend, clicks, visits, conversions, revenue: conversions * (38 + row.id % 47), impressions: clicks * (41 + row.id % 80) };
}

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function report(rows: Campaign[], period: Period, previous = false) {
  const year = period === "12 months";
  const length = year ? 365 : period === "7 days" ? 7 : 30;
  const end = 730 - (previous ? length : 0);
  const totals = { spend: 0, clicks: 0, visits: 0, conversions: 0, revenue: 0, impressions: 0 };
  const labels = year ? months : Array.from({ length }, (_, i) => {
    const d = new Date(Date.UTC(2026, 11, 32 - length + i - (previous ? length : 0)));
    return months[d.getUTCMonth()] + " " + d.getUTCDate();
  });
  const combo = labels.map(label => ({ label, spend: 0, revenue: 0 }));
  const traffic = labels.map(label => ({ label, values: [0, 0, 0] }));
  const details = rows.map(row => {
    let spend = 0, visits = 0;
    const source = ["Email", "Referral"].includes(row.channel) ? 0 : row.channel === "Google Ads" ? 1 : 2;
    for (let day = end - length; day < end; day++) {
      const index = year ? new Date(Date.UTC(2025, 0, 1 + day)).getUTCMonth() : day - end + length;
      const item = sample(row, day);
      spend += item.spend;
      visits += item.visits;
      for (const key of Object.keys(totals) as (keyof typeof totals)[]) totals[key] += item[key];
      combo[index].spend += item.spend;
      combo[index].revenue += item.revenue;
      traffic[index].values[source] += item.visits;
    }
    return { ...row, spend, visits };
  });
  function rank(key: "channel" | "name" | "page", metric: "spend" | "visits") {
    const map = new Map<string, number>();
    for (const row of details) map.set(row[key], (map.get(row[key]) ?? 0) + row[metric]);
    return [...map].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
  }
  const stages = [
    { label: "Visits", value: totals.visits },
    { label: "Sign-ups", value: Math.round(totals.visits * 0.4) },
    { label: "Trials", value: Math.round(totals.visits * 0.19) },
    { label: "Customers", value: totals.conversions },
  ];
  return { totals, details, combo, traffic, stages, channels: rank("channel", "spend"),
    ranks: { Channels: rank("channel", "visits"), Campaigns: rank("name", "visits"), Pages: rank("page", "visits") } };
}
