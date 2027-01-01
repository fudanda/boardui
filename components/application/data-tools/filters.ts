export type FilterField = { id: string; label: string } & (
  | { type: "text" | "number" | "date" }
  | { type: "choice"; options: readonly { id: string; label: string }[] }
);

export type FilterOperator = "eq" | "ne" | "contains" | "startsWith" | "gt" | "lt" | "empty" | "notEmpty";
export type FilterRule = { field: string; operator: FilterOperator; value: string };
export type FilterGroup = { combinator: "and" | "or"; rules: readonly (FilterRule | FilterGroup)[] };

export function filterOperators(field: FilterField): FilterOperator[] {
  const list: FilterOperator[] = ["eq", "ne"];
  if (field.type === "text") list.push("contains", "startsWith");
  if (field.type === "number" || field.type === "date") list.push("gt", "lt");
  return [...list, "empty", "notEmpty"];
}

export function emptyOperator(operator: FilterOperator) {
  return operator === "empty" || operator === "notEmpty";
}

export function invalidRule(field: FilterField | undefined, rule: FilterRule) {
  if (!field) return "Field is unavailable";
  if (!filterOperators(field).includes(rule.operator)) return "Invalid operator";
  if (emptyOperator(rule.operator)) return;
  const value = rule.value;
  if (!value.trim()) return "Enter a value";
  if (field.type === "number" && (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value) || !Number.isFinite(Number(value)))) {
    return "Enter a number";
  }
  if (field.type === "date" && (!/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    !Number.isFinite(Date.parse(value)) || new Date(value).toISOString().slice(0, 10) !== value)) return "Enter a valid date";
  if (field.type === "choice" && !field.options.some(item => item.id === value)) return "Select a value";
}

export function validFilter(fields: readonly FilterField[], group: FilterGroup): boolean {
  return (group.combinator === "and" || group.combinator === "or") &&
    group.rules.every(item => "rules" in item
      ? item.rules.length > 0 && validFilter(fields, item)
      : !invalidRule(fields.find(field => field.id === item.field), item));
}

// For local collections only. Server-backed tables should send the whole tree to their host.
export function matchesFilter(fields: readonly FilterField[], group: FilterGroup, row: Record<string, unknown>) {
  if (!validFilter(fields, group)) return false;
  const matches = (item: FilterRule | FilterGroup): boolean => {
    if ("rules" in item) return !item.rules.length || (item.combinator === "and" ? item.rules.every(matches) : item.rules.some(matches));
    const raw = row[item.field];
    const blank = raw == null || raw === "";
    if (emptyOperator(item.operator)) return item.operator === "empty" ? blank : !blank;
    if (blank) return false;
    const numeric = fields.find(field => field.id === item.field)?.type === "number";
    const actual = numeric ? Number(raw) : String(raw);
    const expected = numeric ? Number(item.value) : item.value;
    switch (item.operator) {
      case "eq": return actual === expected;
      case "ne": return actual !== expected;
      case "gt": return actual > expected;
      case "lt": return actual < expected;
      case "contains": return String(actual).includes(item.value);
      case "startsWith": return String(actual).startsWith(item.value);
      default: return false;
    }
  };
  return matches(group);
}
