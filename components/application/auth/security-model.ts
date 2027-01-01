import type { PasswordRule } from "@/components/base/input/password";

export type SensitiveEdit = { action: "keep" } | { action: "clear" } | { action: "replace"; value: string };

export function sensitiveChange(edit: SensitiveEdit, mask: string): SensitiveEdit | null {
  if (edit.action === "replace" && (!edit.value || edit.value === mask)) return null;
  return edit;
}

export function passwordProblem(current: string, next: string, repeat: string, rules: readonly PasswordRule[], setup = false) {
  if ((!setup && !current) || !next || !repeat) return "Complete all password fields";
  if (rules.some(rule => !rule.test(next))) return "Meet every password requirement";
  if (next !== repeat) return "Passwords do not match";
}

export function expired(expiresAt: number | undefined, now: number) {
  return expiresAt !== undefined && now >= expiresAt;
}
