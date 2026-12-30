import type { PasswordRule } from "@/components/base/input/password";

// Demonstration policy shared by the account preview and the enterprise example.
export function samplePasswordRules(t: (label: string) => string): PasswordRule[] {
  return [
    { id: "length", label: t("12 characters"), test: value => value.length >= 12 },
    { id: "case", label: t("Upper and lowercase"), test: value => /[A-Z]/.test(value) && /[a-z]/.test(value) },
    { id: "number", label: t("Number"), test: value => /\d/.test(value) },
    { id: "symbol", label: t("Symbol"), test: value => /[^a-zA-Z0-9\s]/.test(value) },
  ];
}
