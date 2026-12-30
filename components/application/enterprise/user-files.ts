import type { ImportPreview, ImportRow } from "@/components/application/data-transfer/model";
import type { DirectoryUser } from "./directory-forms";

type Change = { name: string; email: string; existingId?: string };
type Plan = { changes: Change[]; rows: ImportRow[] };

export const userTemplate = "\uFEFFname,email\r\nLin Chen,lin.chen@example.com\r\nAlex Kim,alex.kim@example.com\r\n";

// Read only the two-column user template. Preserve source line numbers, including blank lines.
function parseTemplate(source: string) {
  const text = source.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const records: { row: number; fields: string[] }[] = [];
  let row = 1;
  let start = 1;
  let fields: string[] = [];
  let cell = "";
  let quoted = false;
  let closed = false;
  for (let i = 0; i <= text.length; i++) {
    const char = text[i] ?? "\n";
    if (quoted) {
      if (char === '"') {
        if (text[i + 1] === '"') { cell += '"'; i++; }
        else { quoted = false; closed = true; }
      } else {
        if (char === "\n") row++;
        cell += char;
      }
    } else if (char === "," || char === "\n") {
      // Keep at most one surplus column for the per-row error.
      if (fields.length < 3) fields.push(cell.trim());
      if (char === "\n") {
        if (fields.length > 1 || fields[0] || closed) records.push({ row: start, fields });
        if (records.length > 501) return { error: "Import up to 500 users at a time." };
        fields = [];
        start = ++row;
      }
      cell = "";
      closed = false;
    } else if (closed || (char === '"' && cell)) {
      return { error: "Invalid CSV quoting. Check the file and try again." };
    } else if (char === '"') quoted = true;
    else cell += char;
  }
  if (quoted) return { error: "Invalid CSV quoting. Check the file and try again." };
  return { records };
}

export function previewUsers(source: string, strategy: string, all: readonly DirectoryUser[], department: string):
  ImportPreview<Plan> | { error: string } {
  const parsed = parseTemplate(source);
  if (!parsed.records) return { error: parsed.error };
  const [header, ...data] = parsed.records;
  if (header?.fields.length !== 2 || header.fields[0].toLowerCase() !== "name" || header.fields[1].toLowerCase() !== "email")
    return { error: "Use the template columns name,email in that order." };
  if (!data.length) return { error: "Add at least one user below the header." };
  const seen = new Set<string>();
  const existing = new Map(all.map(user => [user.email.toLowerCase(), user]));
  const changes: Change[] = [];
  const rows = data.map(({ row, fields }): ImportRow => {
    const [name, email] = fields;
    const invalid = (message: string): ImportRow => ({ row, status: "error", message });
    if (fields.length !== 2) return invalid("Expected two columns");
    if (!name || name.length > 100 || /[\u0000-\u001f]/.test(name)) return invalid("Enter a name of up to 100 characters.");
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return invalid("Enter a valid email address.");
    const key = email.toLowerCase();
    if (seen.has(key)) return invalid("Duplicate email within this file");
    seen.add(key);
    const user = existing.get(key);
    if (user && strategy !== "update") return { row, label: name, status: "skip", message: "Email already exists" };
    if (user && department !== "all" && !(department === "unassigned" ? !user.teams.length : user.teams.includes(department)))
      return invalid("This email belongs to another department.");
    if (user && user.name === name) return { row, label: name, status: "skip", message: "No change" };
    changes.push({ name, email, existingId: user?.id });
    return { row, label: name, status: user ? "update" : "create" };
  });
  return { rows, payload: { rows, changes } };
}

export function applyUsers(all: DirectoryUser[], plan: Plan, create: () => DirectoryUser) {
  if (!plan.changes.length || plan.rows.some(row => row.status === "error")) return all;
  const names = new Map(plan.changes.filter(c => c.existingId).map(c => [c.existingId, c.name]));
  const added = plan.changes.filter(c => !c.existingId).map(({ name, email }) => ({ ...create(), name, email }));
  return [...added, ...all.map(user => names.has(user.id) ? { ...user, name: names.get(user.id)! } : user)];
}

function csvCell(value: string) {
  const text = /^[\s\u0000-\u001f]*[=+\-@＝＋－＠]/u.test(value) ? "'" + value : value;
  return '"' + text.replaceAll('"', '""') + '"';
}

// Only these fields leave the directory. Do not spread the account into the output.
export function exportUsers(users: readonly DirectoryUser[], format: string, displayName: (user: DirectoryUser) => string) {
  const rows = users.map(user => ({
    name: displayName(user),
    email: "***@" + user.email.slice(user.email.lastIndexOf("@") + 1),
    role: user.role,
    status: user.status,
  }));
  if (format === "json") return { name: "users.json", blob: new Blob([JSON.stringify(rows, null, 2)], { type: "application/json" }) };
  const csv = ["name,email,role,status", ...rows.map(row => Object.values(row).map(csvCell).join(","))].join("\r\n");
  return { name: "users.csv", blob: new Blob(["\uFEFF", csv, "\r\n"], { type: "text/csv;charset=utf-8" }) };
}
