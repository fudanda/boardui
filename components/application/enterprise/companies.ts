import type { EnterpriseFormValues } from "./enterprise-form";
import type { EnterpriseRow } from "./enterprise-table";

export type Company = EnterpriseRow;

export const initialCompanies: Company[] = [
  { id: "north", name: "Northwind Studio", enabled: true, administrator: "john.clarkson" },
  { id: "atlas", name: "Atlas Design", enabled: true, external: "active" },
  { id: "maple", name: "Maple Labs", enabled: false, administrator: "ann.press" },
  { id: "pine", name: "Pine Digital", enabled: true, external: "paused" },
];

export function saveCompany(rows: Company[], editing: Company | "new", values: EnterpriseFormValues):
  { rows: Company[]; issue: boolean } | { error: string } {
  const { name, administrator, mode } = values;
  if (editing === "new") {
    if (rows.some(row => row.name.toLowerCase() === name.toLowerCase())) {
      return { error: "This enterprise name is already in use." };
    }
    const company = { id: crypto.randomUUID(), name, administrator, enabled: true };
    return { rows: [company, ...rows], issue: mode === "new" };
  }
  return {
    rows: rows.map(row => row.id === editing.id && !row.external ? { ...row, administrator } : row),
    issue: false,
  };
}
