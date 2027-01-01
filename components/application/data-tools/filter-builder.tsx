"use client";

import { RiAddLine, RiCloseLine, RiNodeTree } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";
import { Select, SelectItem } from "@/components/base/select/select";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { cx } from "@/utils/cx";
import { filterOperators, invalidRule, emptyOperator, validFilter, type FilterField, type FilterGroup, type FilterOperator, type FilterRule } from "./filters";

const operatorText = {
  eq: "Equals", ne: "Does not equal", contains: "Contains", startsWith: "Starts with",
  gt: "Greater than", lt: "Less than", empty: "Is empty", notEmpty: "Is not empty",
};

function initialRule(field: FilterField): FilterRule {
  return { field: field.id, operator: "eq", value: field.type === "choice" ? field.options[0]?.id ?? "" : "" };
}

function Choice({ label, options, value, change }: {
  label: string; options: readonly { id: string; label: string }[]; value: string; change: (next: string) => void;
}) {
  return <Select aria-label={label} placeholder={label} selectedKey={value || null}
    onSelectionChange={key => key != null && change(String(key))} className="w-full min-w-0 max-w-full">
    {options.map(item => <SelectItem key={item.id} id={item.id}>{item.label}</SelectItem>)}
  </Select>;
}

export interface FilterBuilderProps {
  fields: readonly FilterField[];
  value: FilterGroup;
  onChange: (next: FilterGroup) => void;
  onApply?: (next: FilterGroup) => void;
  maxDepth?: number;
}

function Rule({ rule, fields, change, remove }: {
  rule: FilterRule; fields: readonly FilterField[]; change: (next: FilterRule) => void; remove: () => void;
}) {
  const t = useTranslate();
  const field = fields.find(item => item.id === rule.field);
  const error = invalidRule(field, rule);
  return <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-start gap-1">
    <div className="grid min-w-0 gap-2">
      <div className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] gap-2">
        <Choice label={t("Field")} value={rule.field} options={fields} change={id => {
          const next = fields.find(item => item.id === id);
          if (next) change(initialRule(next));
        }} />
        {field && <Choice label={t("Comparison operator")} value={rule.operator}
          options={filterOperators(field).map(id => ({ id, label: t(operatorText[id]) }))}
          change={id => change({ ...rule, operator: id as FilterOperator,
            value: emptyOperator(id as FilterOperator) ? "" : emptyOperator(rule.operator) ? initialRule(field).value : rule.value })} />}
        {field && !emptyOperator(rule.operator) && (field.type === "choice" ?
          <Choice label={t("Value")} options={field.options} value={rule.value}
            change={value => change({ ...rule, value })} /> :
          <Input aria-label={t("Value")} placeholder={field.type === "date" ? "YYYY-MM-DD" : t("Value")}
            inputMode={field.type === "number" ? "decimal" : "text"} value={rule.value}
            validationBehavior="aria" isInvalid={!!error} onChange={value => change({ ...rule, value })} />)}
      </div>
      {error && <p role="alert" className="text-caption-1-medium text-text-error-primary">{t(error)}</p>}
    </div>
    <Button variant="ghost" iconOnly leadingIcon={RiCloseLine} aria-label={t("Remove condition")} onClick={remove} />
  </div>;
}

function Group({ fields, value, onChange, maxDepth = 4, depth = 0, remove }: FilterBuilderProps & {
  depth?: number; remove?: () => void;
}) {
  const t = useTranslate();
  const { rules } = value;
  const update = (next: FilterGroup["rules"]) => onChange({ ...value, rules: next });
  const first = fields[0];
  return <div role="group" aria-label={t("Filter group")} className={cx("grid min-w-0 grid-cols-1 gap-3",
    depth > 0 && "border-s-2 border-accent-500 ps-2 sm:ps-3", depth === 1 && "rounded-e-xl bg-background-secondary-default py-3 pe-2")}>
    <div className="flex flex-wrap items-center gap-2">
      <SegmentedControl aria-label={t("Match conditions")} selectedKeys={[value.combinator]}
        onSelectionChange={keys => onChange({ ...value, combinator: keys.has("or") ? "or" : "and" })}>
        <SegmentedControlItem id="and">{t("Match all")}</SegmentedControlItem>
        <SegmentedControlItem id="or">{t("Match any")}</SegmentedControlItem>
      </SegmentedControl>
      {remove && <Button size="small" className="ms-auto" variant="ghost" iconOnly leadingIcon={RiCloseLine}
        aria-label={t("Remove group")} onClick={remove} />}
    </div>
    {!rules.length && <span className="text-body-2-regular text-text-secondary">{t(depth ? "Add a condition to this group" : "All records")}</span>}
    {rules.map((item, index) => {
      const drop = () => update(rules.filter((_, i) => i !== index));
      const replace = (next: FilterRule | FilterGroup) => update(rules.map((old, i) => i === index ? next : old));
      return "rules" in item
        ? <Group key={index} depth={depth + 1} maxDepth={maxDepth} fields={fields} value={item} onChange={replace} remove={drop} />
        : <Rule key={index} fields={fields} rule={item} change={replace} remove={drop} />;
    })}
    <div className="flex flex-wrap gap-2">
      <Button size="small" variant="secondary" leadingIcon={RiAddLine} disabled={!first}
        onClick={() => update([...rules, initialRule(first)])}>{t("Add condition")}</Button>
      {depth < maxDepth && <Button size="small" variant="ghost" leadingIcon={RiNodeTree} disabled={!first}
        onClick={() => update([...rules, { combinator: "or", rules: [initialRule(first)] }])}>{t("Add group")}</Button>}
    </div>
  </div>;
}

export function FilterBuilder(props: FilterBuilderProps) {
  const t = useTranslate();
  return <div data-slot="filter-builder" className="grid min-w-0 grid-cols-1 gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-3 sm:p-5">
    <Group {...props} />
    {props.onApply && <div className="flex flex-wrap justify-end gap-2 border-t border-separator-border pt-3">
      <Button size="small" variant="ghost" onClick={() => props.onChange({ combinator: "and", rules: [] })}>{t("Clear")}</Button>
      <Button size="small" disabled={!validFilter(props.fields, props.value)}
        onClick={() => props.onApply?.(props.value)}>{t("Apply filters")}</Button>
    </div>}
  </div>;
}
