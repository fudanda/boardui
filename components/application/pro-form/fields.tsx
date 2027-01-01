"use client";

import { createContext, useContext, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { RiAddLine, RiArrowDownSLine, RiDeleteBinLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { cx } from "@/utils/cx";
import { useFormControls } from "./form";

const Reveal = createContext(() => {});

export interface FormFieldProps {
  name: string;
  label: string;
  value: string;
  onChange: (next: string) => void;
  required?: boolean;
  readOnly?: boolean;
  hint?: ReactNode;
  type?: "email" | "text" | "url" | "tel" | "password";
  inputMode?: "numeric" | "decimal" | "email";
  placeholder?: string;
  maxLength?: number;
  validate?: (value: string) => string | undefined;
  hideLabel?: boolean;
  className?: string;
}

export function FormField({ name, label, value, onChange, validate, required, readOnly, hint, hideLabel, className,
  ...props }: FormFieldProps) {
  const t = useTranslate();
  const { errors, register, readOnly: locked, busy, clear } = useFormControls();
  const node = useRef<HTMLDivElement>(null);
  const reveal = useContext(Reveal);
  const error = Object.hasOwn(errors, name) ? errors[name] : undefined;
  useLayoutEffect(() => register(name, { node: node.current!, reveal,
    check: () => required && !value.trim() ? t("This field is required.") : validate?.(value),
  }), [register, name, reveal, value, required, validate, t]);
  return <div data-field={name} ref={node} className={cx("min-w-0", className)}>
    <Input {...props} name={name} value={value} label={hideLabel ? undefined : label}
      aria-label={hideLabel ? label : undefined} isReadOnly={locked || readOnly || busy}
      isRequired={required} isInvalid={!!error} errorMessage={error} hint={hint}
      onChange={next => { clear(name); onChange(next); }} />
  </div>;
}

export function FormGrid({ columns = 2, children, className }: {
  columns?: 1 | 2 | 3 | 4; children: ReactNode; className?: string;
}) {
  return <div className="@container min-w-0"><div data-slot="form-grid" className={cx(
    "grid grid-cols-1 items-start gap-[var(--fq-form-gap,1rem)]",
    columns > 1 && "@md:grid-cols-2", columns >= 3 && "@2xl:grid-cols-3",
    columns === 4 && "@4xl:grid-cols-4", className)}>
    {children}
  </div></div>;
}

export function FormSection({ title, description, children, collapsible = false, defaultCollapsed = false }: {
  title: string; description?: ReactNode; children: ReactNode; collapsible?: boolean; defaultCollapsed?: boolean;
}) {
  const heading = useId();
  const body = useId();
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const hidden = collapsible && collapsed;
  const revealParent = useContext(Reveal);
  return <section aria-labelledby={heading} data-slot="form-section" className="min-w-0">
    <h3 id={heading} className="text-headline-medium text-text-primary">
      {collapsible ? <Button variant="ghost" className="h-auto w-full justify-between px-0 text-start" aria-expanded={!hidden}
        aria-controls={body} onClick={() => setCollapsed(!collapsed)}>{title}
        <RiArrowDownSLine aria-hidden className={cx("size-4", !hidden && "rotate-180")} />
      </Button> : title}
    </h3>
    {description && <p className="mt-1 text-body-2-regular text-text-secondary">{description}</p>}
    <div id={body} hidden={hidden} className="mt-3">
      <Reveal.Provider value={() => { revealParent(); setCollapsed(false); }}>{children}</Reveal.Provider>
    </div>
  </section>;
}

export interface FormListProps<T> {
  label: string;
  value: T[];
  getKey: (item: T) => string;
  create: () => T;
  onChange: (next: T[], changedKey: string) => void;
  children: (item: T, update: (next: T) => void, key: string) => ReactNode;
  max?: number;
  min?: number;
  isDisabled?: boolean;
}

export function FormList<T>({ label, value, getKey, create, onChange, children, max, min = 0, isDisabled }: FormListProps<T>) {
  const t = useTranslate();
  const group = useRef<HTMLDivElement>(null);
  function focus(index: number) {
    requestAnimationFrame(() => {
      const items = group.current?.querySelectorAll<HTMLElement>("[data-list-item]");
      const field = items?.[index]?.querySelector<HTMLElement>('input,button,[tabindex="0"]');
      (field ?? group.current?.querySelector<HTMLElement>("[data-add-item]"))?.focus();
    });
  }
  return <div ref={group} role="group" aria-label={label} className="grid min-w-0 gap-2">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="text-body-medium text-text-primary">{label}</span>
      <Button size="small" variant="secondary" data-add-item leadingIcon={RiAddLine}
        disabled={isDisabled || (max != null && value.length >= max)} onClick={() => {
          const item = create();
          onChange([...value, item], getKey(item));
          focus(value.length);
        }}>{t("Add row")}</Button>
    </div>
    {value.map((item, index) => {
      const key = getKey(item);
      return <div data-list-item={key} key={key} className="flex min-w-0 items-start gap-2">
        <div className="min-w-0 flex-1">{children(item, next =>
          onChange(value.map(row => getKey(row) === key ? next : row), key), key)}</div>
        <Button size="small" variant="ghost" leadingIcon={RiDeleteBinLine} iconOnly
          aria-label={t("Remove row") + " " + (index + 1)} disabled={isDisabled || value.length <= min}
          onClick={() => {
            onChange(value.filter(row => getKey(row) !== key), key);
            focus(Math.min(index, value.length - 2));
          }} />
      </div>;
    })}
  </div>;
}
