"use client";

import { useState, type ReactNode } from "react";
import { RiRestartLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Empty } from "@/components/base/feedback/feedback";
import { SearchField } from "@/components/base/search-field/search-field";
import { Select, SelectItem } from "@/components/base/select/select";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { effectivePolicy, resetPolicies, visiblePolicies, type PolicyRule, type PolicyValues } from "./model";
import { SettingRow, SettingsSection } from "./settings";

export type { PolicyRule, PolicyValues };

export function PolicyEditor({ label, rules, value, onChange, readOnly, searchable = true, filters, matches, defaultControl }: {
  label: string;
  rules: readonly PolicyRule[];
  /** Overrides only. Missing keys inherit the parent value, then fall back to the rule default. */
  value: PolicyValues;
  onChange: (next: PolicyValues) => void;
  readOnly?: boolean;
  /** Hide the filter for short rule sets, keeping every rule visible. */
  searchable?: boolean;
  /** Additional filters affect visibility only. Reset continues to include hidden rows. */
  filters?: ReactNode;
  matches?: (rule: PolicyRule) => boolean;
  /** Edit the organization default alongside the per-user override policy. */
  defaultControl?: (rule: PolicyRule, readOnly: boolean) => ReactNode;
}) {
  const t = useTranslate();
  const [filter, search] = useState("");
  const shown = visiblePolicies(rules, value, searchable ? filter : "").filter(rule => !matches || matches(rule));
  const canReset = rules.some(rule => !rule.readOnly && Object.hasOwn(value, rule.id));
  return <SettingsSection title={label} action={!readOnly &&
    <Button size="small" leadingIcon={RiRestartLine} variant="secondary" disabled={!canReset}
      onClick={() => onChange(resetPolicies(rules, value))}>{t("Reset all policies")}</Button>}>
    {searchable && <SearchField aria-label={t("Filter policies")} placeholder={t("Filter policies")} value={filter} onChange={search} />}
    {filters}
    <div className="min-w-0">
      {!shown.length && <Empty filtered={searchable && !!filter} title={t("No policies found")} />}
      {shown.map(rule => {
        const explicit = Object.hasOwn(value, rule.id);
        const source = rule.inheritedValue === undefined ? t("Default") : t("Inherited");
        const effective = effectivePolicy(rule, value);
        const display = rule.options.find(o => o.id === effective)?.label ?? t("Unknown");
        const fallback = rule.options.find(o => o.id === (rule.inheritedValue ?? rule.defaultValue))?.label ?? t("Unknown");
        const locked = !!(readOnly || rule.readOnly);
        const extra = defaultControl?.(rule, locked);
        return <SettingRow key={rule.id} label={rule.label} readOnly={locked}
          description={<>{rule.description}<span className="block">{source} · {fallback}</span></>}
          readOnlyValue={<>{extra}{display}</>}>
          <div className="grid min-w-0 grid-cols-1 gap-2">
          {extra}
          <Select aria-label={rule.label} selectedKey={explicit ? "option:" + effective : "fallback"}
            className="w-full min-w-0" onSelectionChange={key => {
              if (key === "fallback") onChange(resetPolicies([rule], value));
              const option = rule.options.find(o => "option:" + o.id === key);
              if (option) onChange({ ...value, [rule.id]: option.id });
            }}>
            <SelectItem id="fallback">{source + " · " + fallback}</SelectItem>
            {rule.options.map(o => <SelectItem key={o.id} id={"option:" + o.id}>{o.label}</SelectItem>)}
          </Select>
          </div>
        </SettingRow>;
      })}
    </div>
  </SettingsSection>;
}
