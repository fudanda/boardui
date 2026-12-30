export type AuditRow = {
  id: string;
  day: string;
  time: string;
  kind: "login" | "operation";
  action: string;
  duration: number;
  failed: boolean;
  actor: string;
};

const actions = ["Update settings", "Upload files", "Export users"];
export const records: AuditRow[] = Array.from({ length: 14 }, (_, i) =>
  Array.from({ length: 5 + i * 3 % 7 }, (_, j): AuditRow => {
    const login = (i + j) % 3 === 0;
    return {
      id: "EV-" + (i * 100 + j + 1000),
      day: "2026-12-" + (30 - i),
      time: String(19 - j).padStart(2, "0") + ":" + String((i * 13 + j * 7) % 60).padStart(2, "0"),
      kind: login ? "login" : "operation",
      action: login ? "Sign in" : actions[(i + j * 2) % actions.length],
      duration: 35 + (i * 157 + j * 300) % 965,
      failed: (i * 7 + j) % 5 === 1,
      actor: "U-" + (101 + (i * 3 + j) % 7),
    };
  })).flat();

export type AuditFilter = {
  kind: "all" | AuditRow["kind"];
  status: "all" | "failed" | "success";
  days: 7 | 14;
  slow: boolean;
};

export const initialAudit: AuditFilter = { kind: "all", status: "all", days: 7, slow: false };

export function auditReport(filters: AuditFilter) {
  const days = Array.from(new Set(records.map(row => row.day))).slice(0, filters.days).reverse();
  const scope = records.filter(row => days.includes(row.day) && (filters.kind === "all" || filters.kind === row.kind)
    && (!filters.slow || row.duration >= 500));
  const rows = scope.filter(row => filters.status === "all" || row.failed === (filters.status === "failed"));
  const points = days.map(day => {
    const group = rows.filter(row => row.day === day);
    const failed = group.filter(row => row.failed).length;
    return { label: day.slice(5), values: { failed, success: group.length - failed, total: group.length,
      duration: group.length ? Math.round(group.reduce((sum, row) => sum + row.duration, 0) / group.length) : null } };
  });
  return { scope, rows, days, points };
}
