"use client";

import { useId, type ReactNode } from "react";
import { CheckboxGroup } from "react-aria-components";
import { RadioGroup } from "@/components/base/radio/radio";
import { RadioCard } from "@/components/base/radio/radio-card";
import { CheckboxCard } from "@/components/base/checkbox/checkbox-card";

export type CheckCardOption = { id: string; label: string; description?: ReactNode; disabled?: boolean };

export type CheckCardProps = {
  label: string;
  options: readonly CheckCardOption[];
  isDisabled?: boolean;
} & (
  { multiple: true; value: string[]; onChange: (next: string[]) => void } |
  { multiple?: false; value: string; onChange: (next: string) => void }
);

const grid = "grid grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-2";
const card = "min-w-0 gap-2 px-3 data-[selected]:border-accent-500 data-[selected]:bg-accent-500/10 data-[focus-visible]:ring-2 data-[focus-visible]:ring-border-focus-ring [&_.truncate]:whitespace-normal [&_.truncate]:wrap-anywhere";

export function CheckCard(props: CheckCardProps) {
  const id = useId();
  const { label, options, isDisabled } = props;
  return <div data-slot="check-card" className="grid min-w-0 grid-cols-1 gap-2">
    <span id={id} className="text-body-medium text-text-primary">{label}</span>
    {props.multiple ? <CheckboxGroup aria-labelledby={id} className={grid} isDisabled={isDisabled}
      value={props.value} onChange={props.onChange}>
      {options.map(item => <CheckboxCard key={item.id} className={card} value={item.id} isDisabled={item.disabled}
        title={item.label} description={item.description} />)}
    </CheckboxGroup> : <RadioGroup aria-labelledby={id} className={grid} isDisabled={isDisabled}
      value={props.value} onChange={props.onChange}>
      {options.map(item => <RadioCard key={item.id} className={card} value={item.id} isDisabled={item.disabled}
        title={item.label} description={item.description} />)}
    </RadioGroup>}
  </div>;
}
