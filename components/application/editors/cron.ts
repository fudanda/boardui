// POSIX-style five numeric fields. Sunday is 0 or 7. All previews use UTC.
function expand(field: string, min: number, max: number) {
  const values = new Set<number>();
  for (const term of field.split(",")) {
    const match = /^(\*|\d+(?:-\d+)?)(?:\/(\d+))?$/.exec(term);
    if (!match) return;
    const step = Number(match[2] ?? 1);
    const [from, to = from] = match[1] === "*" ? [min, max] : match[1].split("-").map(Number);
    if (step < 1 || step > max - min + 1 || from < min || to > max || from > to ||
      (match[2] && match[1] !== "*" && !match[1].includes("-"))) return;
    for (let i = from; i <= to; i += step) values.add(i);
  }
  return [...values].sort((a, b) => a - b);
}

export function cronPreview(expression: string, after: Date) {
  const parts = expression.trim().split(/\s+/);
  if (parts.length !== 5 || !Number.isFinite(after.getTime())) return null;
  const minutes = expand(parts[0], 0, 59);
  const hours = expand(parts[1], 0, 23);
  const days = expand(parts[2], 1, 31);
  const months = expand(parts[3], 1, 12);
  const weekdays = expand(parts[4], 0, 7)?.map(day => day % 7);
  if (!minutes || !hours || !days || !months || !weekdays) return null;
  const date = new Date(after);
  date.setUTCHours(0, 0, 0, 0);
  const result: Date[] = [];
  // Bound impossible dates, while still covering three leap days around a century.
  for (let i = 0; i < 366 * 17; i++, date.setUTCDate(date.getUTCDate() + 1)) {
    if (!months.includes(date.getUTCMonth() + 1)) continue;
    const dom = days.includes(date.getUTCDate());
    const dow = weekdays.includes(date.getUTCDay());
    const match = parts[2].startsWith("*") || parts[4].startsWith("*") ? dom && dow : dom || dow;
    if (!match) continue;
    for (const hour of hours) for (const minute of minutes) {
      const time = date.getTime() + (hour * 60 + minute) * 60000;
      if (time > after.getTime()) result.push(new Date(time));
      if (result.length === 3) return result;
    }
  }
  return result;
}
