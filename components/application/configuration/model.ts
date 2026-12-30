import type { SensitiveEdit } from "@/components/application/auth/security-model";

export type ConfigValues = Record<string, unknown>;

/** Field names are individual keys. Dotted paths are used only for form errors. */
export function asRecord(value: unknown): ConfigValues {
  return value && typeof value === "object" && !Array.isArray(value) ? value as ConfigValues : {};
}

export function fieldValue(record: ConfigValues, key: string) {
  return Object.hasOwn(record, key) ? record[key] : undefined;
}

export function asEdit(value: unknown): SensitiveEdit {
  const edit = asRecord(value);
  if (edit.action === "clear") return { action: "clear" };
  if (edit.action === "replace" && typeof edit.value === "string") return { action: "replace", value: edit.value };
  return { action: "keep" };
}

type FieldShape = { name: string; type: string; fields?: readonly FieldShape[] };

/** Never make a submitted replacement the reset baseline. */
export function clearReplacements(fields: readonly FieldShape[], values: ConfigValues): ConfigValues {
  const next = { ...values };
  for (const field of fields) {
    const current = fieldValue(values, field.name);
    if (current === undefined) continue;
    if (field.type === "sensitive") next[field.name] = { action: "keep" };
    if (field.type === "object" && field.fields && current != null) {
      next[field.name] = clearReplacements(field.fields, asRecord(current));
    }
  }
  return next;
}

export type PolicyValues = Record<string, string>;
export type PolicyRule = {
  id: string;
  label: string;
  description?: string;
  options: readonly { id: string; label: string }[];
  defaultValue: string;
  inheritedValue?: string;
  when?: { id: string; equals: string };
  readOnly?: boolean;
};

export function effectivePolicy(rule: PolicyRule, values: PolicyValues) {
  const explicit = fieldValue(values, rule.id);
  if (typeof explicit === "string") return explicit;
  return rule.inheritedValue ?? rule.defaultValue;
}

export function visiblePolicies(rules: readonly PolicyRule[], values: PolicyValues, filter: string) {
  const byId = new Map(rules.map(rule => [rule.id, rule]));
  const query = filter.trim().toLowerCase();
  return rules.filter(rule => {
    if (![rule.label, rule.description].some(text => text?.toLowerCase().includes(query))) return false;
    const seen = new Set([rule.id]);
    let condition = rule.when;
    while (condition) {
      const parent = byId.get(condition.id);
      if (!parent || seen.has(parent.id) || effectivePolicy(parent, values) !== condition.equals) return false;
      seen.add(parent.id);
      condition = parent.when;
    }
    return true;
  });
}

export function resetPolicies(rules: readonly PolicyRule[], values: PolicyValues): PolicyValues {
  const next = { ...values };
  for (const rule of rules) if (!rule.readOnly) delete next[rule.id];
  return next;
}
