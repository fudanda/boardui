// Sort the English relative labels used by the local support and member fixtures.
export function elapsedMinutes(value: string) {
  if (value === "Yesterday") return 1440;
  if (value === "Last month") return 43200;
  const parts = /^(\d+) (min|hour|day|week|month)/.exec(value);
  if (!parts) return value.endsWith("now") ? 0 : Infinity;
  const units: Record<string,number> = { min: 1, hour: 60, day: 1440, week: 10080, month: 43200 };
  return Number(parts[1]) * units[parts[2]];
}
