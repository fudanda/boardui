export type ExtensionRecord = { id: number; code: string; name: string; region?: string };

export const initialRecords: ExtensionRecord[] = [
  { id: 1, code: "NW-001", name: "Northwind Studio", region: "Shanghai" },
  { id: 2, code: "AT-002", name: "Atlas Design", region: "Beijing" },
  { id: 3, code: "ML-003", name: "Maple Labs" },
  { id: 4, code: "PD-004", name: "Pine Digital", region: "Singapore" },
];

export function recordPath(path: string, search: string, id: string | null, standalone: boolean) {
  const params = new URLSearchParams(search);
  if (id === null) params.delete("id");
  else params.set("id", id);
  if (standalone) params.set("layout", "standalone");
  else params.delete("layout");
  return path + (params.size ? "?" + params.toString() : "");
}

export function findRecords(rows: ExtensionRecord[], keyword: string) {
  const term = keyword.trim().toLowerCase();
  return rows.filter(row => [row.name, row.code, row.region, String(row.id)].some(value => value?.toLowerCase().includes(term)));
}
