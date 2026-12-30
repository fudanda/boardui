import type { PasswordRule } from "@/components/base/input/password";

export type SensitiveEdit = { action: "keep" } | { action: "clear" } | { action: "replace"; value: string };

export function sensitiveChange(edit: SensitiveEdit, mask: string): SensitiveEdit | null {
  if (edit.action === "replace" && (!edit.value || edit.value === mask)) return null;
  return edit;
}

export function passwordProblem(current: string, next: string, repeat: string, rules: readonly PasswordRule[]) {
  if (!current || !next || !repeat) return "Complete all password fields";
  if (rules.some(rule => !rule.test(next))) return "Meet every password requirement";
  if (next !== repeat) return "Passwords do not match";
}

export function expired(expiresAt: number | undefined, now: number) {
  return expiresAt !== undefined && now >= expiresAt;
}

export type Client = { device?: string; os?: string; browser?: string };
export function clientName(device?: string) {
  switch (device?.trim().toLowerCase()) {
    case "desktop": return "Desktop";
    case "tablet": return "Tablet";
    case "mobile": return "Mobile";
    default: return "Unknown";
  }
}
