// UTC midnight throughout. The demo clock is fixed to match the marketing report.
export const dayMs = 86400000;
export const lastDay = Date.UTC(2026, 11, 31);
const formatDay = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short", day: "numeric", year: "numeric" });
export const dateLabel = (date: number) => formatDay.format(date);

export function yearGrid(year: number, first: 0 | 1) {
  const jan = Date.UTC(year, 0, 1);
  const end = Date.UTC(year + 1, 0, 1);
  const offset = (new Date(jan).getUTCDay() - first + 7) % 7;
  const start = jan - offset * dayMs;
  const columns = Math.ceil((end - start) / (7 * dayMs));
  return Array.from({ length: columns }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const date = start + (7 * w + d) * dayMs;
      return date < jan || date >= end ? null : date;
    }));
}

export function weekDates(offset: number, base = lastDay) {
  const monday = base - ((new Date(base).getUTCDay() + 6) % 7) * dayMs;
  return Array.from({ length: 7 }, (_, i) => monday + (offset * 7 + i) * dayMs);
}

export type DaySteps = { date: number; value: number | null };
export function weekTotal(days: DaySteps[], through = lastDay) {
  const synced = days.filter(d => d.date <= through && d.value !== null);
  return { value: synced.length ? synced.reduce((n, d) => n + d.value!, 0) : null, synced: synced.length };
}

export type Sleep = { score: number | null; duration: number | null; quality: number | null; regularity: number | null };
export function sleepSample(offset: number, sample = 0): Sleep {
  if (offset === 0) return { score: null, duration: 435 + sample, quality: 80 - sample, regularity: null };
  const week = Math.abs(offset) + sample;
  return { score: 70 + week * 13 % 26, duration: 370 + week * 87 % 125,
    quality: 65 + week * 15 % 33, regularity: 60 + week * 31 % 37 };
}
