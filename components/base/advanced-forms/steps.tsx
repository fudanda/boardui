"use client";

import { useRef, useState, type ReactNode } from "react";
import { RiCheckLine } from "@remixicon/react";
import { Form } from "react-aria-components";
import { Button } from "@/components/base/buttons/button";
import { Drawer } from "@/components/base/drawer/drawer";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { cx } from "@/utils/cx";
import { checkSteps, type StepCheck } from "./model";

export type StepItem = { id: string; title: string; description?: string };
export type StepsProps = {
  label: string;
  items: readonly StepItem[];
  current: number;
  vertical?: boolean;
  onChange?: (index: number) => void;
};

export function Steps({ label, items, current, vertical, onChange }: StepsProps) {
  return <div data-slot="steps" className="@container min-w-0">
    <ol aria-label={label} className={cx("flex flex-col gap-3", !vertical && "@md:flex-row @md:flex-wrap")}>
      {items.map(({ id, title, description }, index) => {
        const active = index === current;
        const complete = index < current;
        return <li key={id} aria-current={active ? "step" : undefined}
          className={cx("flex min-w-0 items-start gap-2", !vertical && "@md:flex-[1_1_8rem]")}>
          <span aria-hidden className={cx("grid size-7 shrink-0 place-items-center rounded-full text-body-2-medium",
            active ? "bg-accent-600 text-text-white" : complete
              ? "bg-accent-500/10 text-(--fanoquench-ui-emphasis)" : "bg-background-tertiary-default text-text-secondary")}>
            {complete ? <RiCheckLine className="size-4" /> : index + 1}
          </span>
          <div className="min-w-0 flex-1 wrap-anywhere">
            <div className={cx("flex min-h-7 items-center gap-3 text-body-medium",
              active ? "text-(--fanoquench-ui-emphasis)" : complete ? "text-text-primary" : "text-text-secondary")}>
              {onChange && !active ? <Button size="xs" variant="ghost"
                className="h-auto min-w-0 px-0 text-start [&_[data-slot=button-label]]:whitespace-normal"
                onClick={() => onChange(index)}>{title}</Button> : title}
              {!vertical && index < items.length - 1 && <span aria-hidden className={cx("hidden flex-1 border-t @md:block",
                complete ? "border-accent-500" : "border-separator-border")} />}
            </div>
            {description && <div className="text-body-2-regular text-text-secondary">{description}</div>}
          </div>
        </li>;
      })}
    </ol>
  </div>;
}

export type FormStep<T extends object> = StepItem & {
  render: (values: T, patch: (changes: Partial<T>) => void) => ReactNode;
  validate?: StepCheck<T>;
};

export type StepsFormProps<T extends object> = {
  label: string;
  steps: readonly FormStep<T>[];
  initialValues: T;
  onSubmit: (values: T) => void | Promise<void>;
  onCancel?: () => void;
  submitLabel?: string;
};

export type OverlayStepsFormProps<T extends object> = StepsFormProps<T> & {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
};

function StepFields<T extends object>({ label, steps, initialValues, onSubmit, onCancel, submitLabel, overlay, onBusyChange }:
  StepsFormProps<T> & { overlay?: boolean; onBusyChange?: (next: boolean) => void }) {
  const t = useTranslate();
  const [values, setValues] = useState(initialValues);
  const [index, select] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const panel = useRef<HTMLDivElement>(null);
  const notice = useRef<HTMLDivElement>(null);
  const pending = useRef(false);
  if (!steps.length) return null;
  const current = Math.min(index, steps.length - 1);
  const step = steps[current];
  const last = current === steps.length - 1;

  function go(next: number, message = "") {
    select(next);
    setError(message);
    requestAnimationFrame(() => (message ? notice : panel).current?.focus());
  }

  async function advance() {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    onBusyChange?.(true);
    setError("");
    try {
      const issue = await checkSteps(steps.map(item => item.validate), current, values);
      if (issue) return go(issue.index, issue.error);
      if (!last) return go(current + 1);
      await onSubmit(values);
    } catch {
      go(current, t("Save failed. Try again."));
    } finally {
      pending.current = false;
      setBusy(false);
      onBusyChange?.(false);
    }
  }

  const fields = <div className="grid min-w-0 grid-cols-1 gap-5">
    <Steps label={label} current={current} items={steps} />
    <div key={step.id} role="group" tabIndex={-1} aria-label={step.title} ref={panel}
      className="grid min-w-0 grid-cols-1 gap-3 outline-none">
      {error && <div ref={notice} tabIndex={-1} role="alert" className="text-body-regular text-text-error-primary">{error}</div>}
      <div inert={busy} className="grid min-w-0 grid-cols-1 gap-3">
        {step.render(values, patch => { setValues(old => ({ ...old, ...patch })); setError(""); })}
      </div>
    </div>
  </div>;
  const buttons = <>
    {onCancel && <Button variant="ghost" disabled={busy} onClick={onCancel}>{t("Cancel")}</Button>}
    {current > 0 && <Button variant="secondary" disabled={busy} onClick={() => go(current - 1)}>{t("Previous step")}</Button>}
    <Button type="submit" pending={busy}>{last ? submitLabel ?? t("Submit form") : t("Next step")}</Button>
  </>;
  return <Form data-slot="steps-form" aria-label={label} aria-busy={busy}
    className={cx("flex min-h-0 min-w-0 flex-col gap-5", overlay && "flex-1")}
    onSubmit={event => { event.preventDefault(); void advance(); }}>
    {overlay ? <><ModalBody>{fields}</ModalBody><ModalFooter>{buttons}</ModalFooter></> :
      <>{fields}<div className="flex flex-wrap items-center justify-end gap-2 border-t border-separator-border pt-4">{buttons}</div></>}
  </Form>;
}

export function StepsForm<T extends object>(props: StepsFormProps<T>) {
  return <StepFields {...props} />;
}

function OverlaySteps<T extends object>({ drawer, isOpen, onOpenChange, onSubmit, onCancel, ...props }:
  OverlayStepsFormProps<T> & { drawer?: boolean }) {
  const [busy, setBusy] = useState(false);
  const Overlay = drawer ? Drawer : Modal;
  function close() {
    if (busy) return;
    onCancel?.();
    onOpenChange(false);
  }
  return <Overlay size="lg" isOpen={isOpen} onOpenChange={next => { if (!next) close(); }}>
    <ModalHeader title={props.label} showCloseButton={!busy} />
    <StepFields {...props} overlay onBusyChange={setBusy} onCancel={close}
      onSubmit={async values => { await onSubmit(values); onOpenChange(false); }} />
  </Overlay>;
}

export function ModalStepsForm<T extends object>(props: OverlayStepsFormProps<T>) {
  return <OverlaySteps {...props} />;
}

export function DrawerStepsForm<T extends object>(props: OverlayStepsFormProps<T>) {
  return <OverlaySteps {...props} drawer />;
}
