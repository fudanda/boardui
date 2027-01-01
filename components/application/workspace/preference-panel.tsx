"use client";

import { useState, type ReactNode } from "react";
import { RiCloseLine, RiLockLine, RiSearchLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { DrawerBody } from "@/components/base/drawer/drawer";
import { Input } from "@/components/base/input/input";
import { NumberField } from "@/components/base/number-field/number-field";
import { RadioGroup } from "@/components/base/radio/radio";
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";
import { Select, SelectItem } from "@/components/base/select/select";
import { Switch } from "@/components/base/switch/switch";
import { NavigationLayoutPicker } from "@/components/application/dashboard/navigation-layout-picker";
import type { NavLayout } from "@/components/application/dashboard/navigation-model";
import type { AdaptiveSettings } from "@/components/foundations/appearance/adaptive";
import { AdaptiveControls, DesignStylePicker, ThemeTile } from "@/components/application/settings/settings-appearance";
import { THEME_CHOICES, type ThemeChoice } from "@/components/application/settings/settings-appearance-data";
import { SettingsCard, SettingsSectionLabel } from "@/components/application/settings/settings-rows";
import type { PresetId } from "@/styles/presets/presets";
import { cx } from "@/utils/cx";
import { WorkspaceDensity } from "./preferences";

type Option = { value: string | number; label: string };

type Control =
  | { kind: "design"; value: PresetId; onChange: (value: PresetId) => void }
  | { kind: "layout"; value: NavLayout; onChange: (value: NavLayout) => void }
  | { kind: "theme"; value: ThemeChoice; labels: Record<ThemeChoice, string>; onChange: (value: ThemeChoice) => void }
  | { kind: "adaptive"; value: AdaptiveSettings; horizontal?: boolean; onChange: (value: AdaptiveSettings) => void }
  | { kind: "density"; value: "comfortable" | "compact"; comfortable: string; compact: string; onChange: (value: "comfortable" | "compact") => void }
  | { kind: "switch"; value: boolean; onChange: (value: boolean) => void }
  | { kind: "number"; value: number; min?: number; max?: number; step?: number; onChange: (value: number) => void }
  | { kind: "select"; value: string | number; options: readonly Option[]; onChange: (value: string | number) => void }
  | { kind: "custom"; render: (isDisabled: boolean) => ReactNode };

export type PreferenceField = Control & {
  id: string;
  label: string;
  description?: string;
  keywords?: readonly string[];
  locked?: boolean;
  disabled?: boolean;
  /** Omit for inherited or device-only values. */
  onInherit?: () => void;
};

export interface PreferenceGroup {
  id: string;
  label: string;
  description?: string;
  fields: readonly PreferenceField[];
}

export interface PreferencePanelProps {
  groups: readonly PreferenceGroup[];
  labels: {
    categories: string;
    search: string;
    clear: string;
    empty: string;
    locked: string;
    inherit: string;
  };
  defaultGroup?: string;
}

function ControlView({ field }: { field: PreferenceField }) {
  const common = { "aria-label": field.label, isDisabled: field.disabled || field.locked };
  switch (field.kind) {
    case "layout":
      return <NavigationLayoutPicker label={field.label} value={field.value} onChange={field.onChange} isDisabled={common.isDisabled} />;
    case "design":
      return <DesignStylePicker label={field.label} value={field.value} onChange={field.onChange} isDisabled={common.isDisabled} />;
    case "theme":
      return <RadioGroup {...common} orientation="horizontal" value={field.value}
        onChange={next => field.onChange(next as ThemeChoice)} className="grid w-full grid-cols-3 gap-2.5 pt-1">
        {THEME_CHOICES.map(({ id }) => <ThemeTile key={id} choice={id} label={field.labels[id]} />)}
      </RadioGroup>;
    case "adaptive":
      return <AdaptiveControls label={field.label} value={field.value} horizontal={field.horizontal}
        onChange={field.onChange} isDisabled={common.isDisabled} />;
    case "density":
      return <WorkspaceDensity label={field.label} comfortable={field.comfortable} compact={field.compact}
        value={field.value} onChange={field.onChange} isDisabled={common.isDisabled} />;
    case "switch":
      return <Switch {...common} isSelected={field.value} onChange={field.onChange} />;
    case "number":
      return <NumberField {...common} size="small" className="w-32 max-w-full" minValue={field.min} maxValue={field.max}
        step={field.step} value={field.value} onChange={value => { if (Number.isFinite(value)) field.onChange(value); }} />;
    case "select":
      return <Select {...common} className="max-w-full min-w-0" triggerClassName="w-full min-w-0 gap-1 px-2"
        selectedKey={field.value} onSelectionChange={key => {
          const option = field.options.find(item => item.value === key);
          if (option) field.onChange(option.value);
        }}>
        {field.options.map(item => <SelectItem key={item.value} id={item.value} textValue={item.label}>{item.label}</SelectItem>)}
      </Select>;
    case "custom":
      return field.render(!!common.isDisabled);
  }
}

function Field({ field, labels }: { field: PreferenceField; labels: PreferencePanelProps["labels"] }) {
  const wide = ["theme", "layout", "design", "density", "adaptive", "custom"].includes(field.kind);
  return <div data-preference={field.id} className={cx("flex min-w-0 gap-2 border-b border-separator-border py-2.5 pe-3 last:border-b-0",
    wide ? "flex-col" : field.kind === "switch" ? "items-center justify-between" : "flex-col @xs:flex-row @xs:items-center @xs:justify-between")}>
    <div className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
      {field.kind !== "density" && field.kind !== "adaptive" && <span className="text-body-regular text-text-primary">{field.label}</span>}
      {field.description && <span className="text-body-2-regular text-text-secondary">{field.description}</span>}
      {field.locked ? <span className="inline-flex items-center gap-1 text-caption-1-medium text-text-tertiary">
        <RiLockLine className="size-3.5" aria-hidden />{labels.locked}
      </span> : field.onInherit && <Button variant="ghost" size="small" className="h-auto px-0 py-0 text-caption-1-medium"
        aria-label={labels.inherit + " · " + field.label} onClick={field.onInherit}>{labels.inherit}</Button>}
    </div>
    <div className={cx("min-w-0", field.kind === "select" && "@xs:max-w-1/2", (field.disabled || field.locked) && "opacity-65")}>
      <ControlView field={field} />
    </div>
  </div>;
}

function matches(group: PreferenceGroup, field: PreferenceField, query: string) {
  const values = [group.label, field.id, field.label, field.description, ...field.keywords ?? []];
  if (field.kind === "select") for (const item of field.options) values.push(item.label, String(item.value));
  const text = values.join(" ").toLocaleLowerCase();
  return query.split(/\s+/).every(word => text.includes(word));
}

export function PreferencePanel({ groups, labels, defaultGroup }: PreferencePanelProps) {
  const [selected, setSelected] = useState(defaultGroup);
  const [search, setSearch] = useState("");
  const query = search.trim().toLocaleLowerCase();
  const active = groups.find(item => item.id === selected) ?? groups[0];
  const shown = query ? groups.map(group => ({
    ...group, fields: group.fields.filter(field => matches(group, field, query)),
  })).filter(group => group.fields.length) : active ? [active] : [];
  return <>
    <div className="flex min-w-0 flex-col gap-3 px-(--fanoquench-ui-modal-padding)">
      <div className="flex items-center gap-1">
        <Input aria-label={labels.search} placeholder={labels.search} leadingIcon={RiSearchLine} value={search} onChange={setSearch} />
        {search && <Button size="small" variant="ghost" iconOnly leadingIcon={RiCloseLine} aria-label={labels.clear} onClick={() => setSearch("")} />}
      </div>
      {!query && active && <SegmentedControl variant="plain" aria-label={labels.categories} selectedKeys={[active.id]}
        className="grid w-full grid-cols-4 gap-1 rounded-xl bg-background-secondary-default p-1"
        onSelectionChange={keys => {
          const next = groups.find(group => keys.has(group.id));
          if (next) setSelected(next.id);
        }}>
        {groups.map(group => <SegmentedControlItem key={group.id} id={group.id}
          className={cx("min-w-0 px-1 text-caption-1-medium", group.id === active.id && "bg-segmented-control-selected-background shadow-2xs")}>
          <span className="truncate">{group.label}</span>
        </SegmentedControlItem>)}
      </SegmentedControl>}
    </div>
    <DrawerBody key={query ? "search" : active?.id}>
      <div data-slot="preference-panel" className="@container grid min-w-0 grid-cols-1 gap-5 p-1">
        {shown.map(group => <section key={group.id} aria-label={group.label} className="grid min-w-0 grid-cols-1 gap-2">
          {query && <SettingsSectionLabel>{group.label}</SettingsSectionLabel>}
          {!query && group.description && <p className="text-body-2-regular text-text-secondary">{group.description}</p>}
          <SettingsCard>{group.fields.map(field => <Field key={field.id} field={field} labels={labels} />)}</SettingsCard>
        </section>)}
        {shown.length === 0 && <div role="status" className="flex flex-col items-center gap-3 py-8 text-body-regular text-text-secondary">
          {labels.empty}<Button size="small" variant="secondary" onClick={() => setSearch("")}>{labels.clear}</Button>
        </div>}
      </div>
    </DrawerBody>
  </>;
}
