"use client";

import { createContext, useCallback, useContext, useEffect, useImperativeHandle, useLayoutEffect,
  useRef, useState, type ReactNode, type Ref } from "react";
import { Form as AriaForm } from "react-aria-components";
import { Button } from "@/components/base/buttons/button";
import { Banner } from "@/components/base/feedback/feedback";
import { AlertDialog } from "@/components/base/modal/modal";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { cx } from "@/utils/cx";
import { hasErrors, omitErrors, sameValues, submitValues, type FieldErrors, type FormHandler } from "./model";

export type { FormErrors, FormHandler, FormResult } from "./model";
export type FormGuard = { requestLeave: (leave: () => void) => void };
type Registration = { node: HTMLElement; check: () => string | undefined; reveal: () => void };
type FormControls = FormGuard & {
  busy: boolean; dirty: boolean; readOnly: boolean; errors: FieldErrors;
  reset: () => void; cancel: () => void; clear: (name: string) => void;
  register: (name: string, field: Registration) => () => void;
};

const FormContext = createContext<FormControls | null>(null);

export function useFormControls() {
  const controls = useContext(FormContext);
  if (!controls) throw new Error("Wrap these fields in a Form or ProForm.");
  return controls;
}

export type FormState<T> = FormControls & {
  values: T;
  revision: number;
  replace: (next: T) => void;
  patch: (changes: Partial<T>, clearKeys?: string[]) => void;
  mode: "create" | "edit" | "read";
};

export interface FormProps<T extends object> {
  label: string;
  /** Change the key to start a new record and cancel outstanding work. */
  recordKey?: string;
  initialValues: T;
  mode?: FormState<T>["mode"];
  load?: (signal: AbortSignal) => Promise<T>;
  validate?: FormHandler<T>;
  onSubmit: FormHandler<T>;
  /** Optionally discard write-only inputs before updating the draft, reset baseline and onSaved. */
  toSavedValues?: (values: T) => T;
  onSaved?: (values: T) => void;
  onCancel?: () => void;
  guardRef?: Ref<FormGuard>;
  children: (form: FormState<T>) => ReactNode;
  className?: string;
}

export function Form<T extends object>(props: FormProps<T>) {
  return <RecordForm key={props.recordKey} {...props} />;
}

function RecordForm<T extends object>({ label, initialValues, load, validate, onSubmit, toSavedValues, onSaved, onCancel,
  guardRef, children, mode = "edit", className }: FormProps<T>) {
  const t = useTranslate();
  const [original, setOriginal] = useState(initialValues);
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [revision, bump] = useState(0);
  const [loadState, setLoadState] = useState(load ? "loading" : "ready");
  const [attempt, retry] = useState(0);
  const [leave, setLeave] = useState<() => void>();
  const fields = useRef(new Map<string, Registration>());
  const submission = useRef<AbortController | null>(null);
  const notice = useRef<HTMLDivElement>(null);
  const readOnly = mode === "read";
  const dirty = !sameValues(values, original);
  const register = useCallback((name: string, field: Registration) => {
    fields.current.set(name, field);
    return () => { fields.current.delete(name); };
  }, []);

  // A rerender (language, style, parent query) must never reapply the original record.
  const loader = useRef(load);
  useLayoutEffect(() => { loader.current = load; });
  useLayoutEffect(() => {
    const request = new AbortController();
    const { signal } = request;
    const fetch = loader.current;
    if (fetch) {
      setLoadState("loading");
      void Promise.resolve().then(() => { signal.throwIfAborted(); return fetch(signal); }).then(record => {
        if (signal.aborted) return;
        setOriginal(record);
        setValues(record);
        setLoadState("ready");
      }).catch(() => { if (!signal.aborted) setLoadState("failed"); });
    }
    return () => {
      request.abort();
      submission.current?.abort();
    };
  }, [attempt]);

  useEffect(() => {
    if (!dirty) return;
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function reset() {
    if (submission.current) return;
    bump(value => value + 1);
    setValues(original);
    setMessage("");
    setErrors({});
  }
  function requestLeave(action: () => void) {
    if (submission.current) return;
    if (dirty) setLeave(() => action);
    else action();
  }
  function replace(next: T) {
    if (submission.current) return;
    reset();
    setOriginal(next);
    setValues(next);
  }
  useImperativeHandle(guardRef, () => ({ requestLeave }));

  function clearNames(names: string[]) {
    setMessage("");
    setErrors(previous => omitErrors(previous, names));
  }
  function patch(changes: Partial<T>, clearKeys = Object.keys(changes)) {
    if (submission.current || readOnly) return;
    setValues(previous => ({ ...previous, ...changes }));
    clearNames(clearKeys);
  }
  async function submit() {
    if (submission.current || readOnly || leave || loadState !== "ready") return;
    const request = new AbortController();
    submission.current = request;
    let saved = values;
    setBusy(true);
    setMessage("");
    setErrors({});
    try {
      const checks = new Map(Array.from(fields.current, ([name, entry]) => [name, entry.check]));
      const result = await submitValues(values, request.signal, checks, validate, onSubmit);
      if (request.signal.aborted) return;
      if (hasErrors(result)) {
        const issues = result.fields ?? {};
        setErrors(issues);
        const target = Array.from(fields.current).filter(([key]) => Object.hasOwn(issues, key) && issues[key])
          .map(([, field]) => field).sort((a, b) => a.node.compareDocumentPosition(b.node) & Node.DOCUMENT_POSITION_PRECEDING ? 1 : -1)[0];
        setMessage(result.message || (target ? "" : Object.values(issues).find(Boolean) || t("Save failed. Try again.")));
        target?.reveal();
        requestAnimationFrame(() => {
          if (request.signal.aborted) return;
          const node = target?.node.querySelector<HTMLElement>('input:not([type="hidden"],:disabled),textarea,button:not(:disabled),[tabindex="0"]') ?? notice.current;
          node?.focus({ preventScroll: true });
          node?.scrollIntoView({ block: "nearest" });
        });
        return;
      }
      saved = toSavedValues?.(values) ?? values;
      setOriginal(saved);
      setValues(saved);
    } catch {
      if (!request.signal.aborted) {
        setMessage(t("Save failed. Try again."));
        requestAnimationFrame(() => notice.current?.focus());
      }
      return;
    } finally {
      if (!request.signal.aborted) {
        submission.current = null;
        setBusy(false);
      }
    }
    onSaved?.(saved);
  }
  const form = { values, revision, replace, mode, readOnly, patch, errors, busy, dirty, register, reset, requestLeave,
    clear: (name: string) => clearNames([name]), cancel: () => requestLeave(onCancel ?? reset) };

  return <FormContext.Provider value={form}>
    <AriaForm aria-label={label} data-slot="enterprise-form" aria-busy={busy || loadState === "loading"}
      className={cx("min-w-0", className)} validationBehavior="aria" onSubmit={event => {
        event.preventDefault();
        void submit();
      }}>
      {message && <div ref={notice} tabIndex={-1} className="shrink-0 px-3 py-2"><Banner tone="error">{message}</Banner></div>}
      {loadState === "loading" ? <div role="status" className="p-4 text-body-regular text-text-secondary">{t("Loading…")}</div> :
        loadState === "failed" ? <div role="alert" className="flex flex-wrap items-center gap-2 p-4 text-body-regular text-text-error-primary">
          {t("Unable to load this record.")}
          <Button variant="secondary" onClick={() => retry(value => value + 1)}>{t("Retry")}</Button>
        </div> : children(form)}
    </AriaForm>
    <AlertDialog isOpen={!!leave} onOpenChange={open => { if (!open) setLeave(undefined); }}
      title={t("Discard unsaved changes?")} description={t("Your edits will be lost.")}
      cancelLabel={t("Keep editing")} confirmLabel={t("Discard changes")}
      onConfirm={() => { reset(); leave?.(); }} />
  </FormContext.Provider>;
}
