"use client";

import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { SensitiveInput, sensitiveChange } from "@/components/application/auth/sensitive";
import { FormField, FormGrid, FormSection } from "@/components/application/pro-form/fields";
import { Form, useFormControls, type FormProps, type FormState } from "@/components/application/pro-form/form";
import { Button } from "@/components/base/buttons/button";
import { Banner } from "@/components/base/feedback/feedback";
import { NumberField } from "@/components/base/number-field/number-field";
import { Select, SelectItem } from "@/components/base/select/select";
import { Switch } from "@/components/base/switch/switch";
import { TagInput } from "@/components/base/tag-input/tag-input";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { asEdit, asRecord, clearReplacements, fieldValue, type ConfigValues } from "./model";
import { SettingRow } from "./settings";

export type { ConfigValues };

type FieldControl = {
  label: string; value: unknown; onChange: (value: unknown) => void; readOnly: boolean; error?: string;
};

export type SchemaField = {
  /** Unique sibling key, without dots. Nested errors use e.g. "server.port". */
  name: string;
  label: string;
  hint?: string;
  required?: boolean;
  readOnly?: boolean;
  validate?: (value: unknown) => string | undefined;
  visible?: (root: ConfigValues) => boolean;
} & (
  | { type: "string"; inputType?: "text" | "url" | "email" | "tel" }
  | { type: "boolean" }
  | { type: "number"; min?: number; max?: number }
  | { type: "enum"; options: readonly { id: string; label: string }[] }
  | { type: "strings"; max?: number }
  | { type: "object"; fields: readonly SchemaField[] }
  | { type: "sensitive"; masked: string; allowClear?: boolean }
  | { type: "custom"; render: (control: FieldControl) => ReactNode }
  | { type: "unknown" }
);

export interface SchemaFormProps extends Omit<FormProps<ConfigValues>, "children" | "toSavedValues"> {
  fields: readonly SchemaField[];
  /** Supply custom actions or contextual status. Read mode has no default actions. */
  footer?: (form: FormState<ConfigValues>) => ReactNode;
}

export function SchemaForm({ fields, footer, ...props }: SchemaFormProps) {
  const t = useTranslate();
  return <Form {...props} toSavedValues={values => clearReplacements(fields, values)}>
    {form => <div className="grid min-w-0 grid-cols-1 gap-5">
      <div key={form.revision} inert={form.busy}>
        <Fields fields={fields} root={form.values} values={form.values} locked={form.readOnly} prefix=""
          change={(patch, path) => form.patch(patch, [path])} />
      </div>
      {footer ? footer(form) : !form.readOnly && <div className="flex flex-wrap justify-end gap-2">
        <Button variant="secondary" disabled={!form.dirty || form.busy} onClick={form.reset}>{t("Reset")}</Button>
        <Button type="submit" pending={form.busy}>{t("Save")}</Button>
      </div>}
    </div>}
  </Form>;
}

function Fields({ fields, root, values, change, prefix, locked }: {
  fields: readonly SchemaField[]; root: ConfigValues; values: ConfigValues; prefix: string; locked: boolean;
  change: (patch: ConfigValues, path: string) => void;
}) {
  return <FormGrid>{fields.map(field => {
    if (field.visible && !field.visible(root)) return null;
    const name = prefix + field.name;
    const readOnly = locked || !!field.readOnly;
    const value = fieldValue(values, field.name);
    const set = (next: unknown, path = name) => { if (!readOnly) change({ [field.name]: next }, path); };
    if (field.type === "string") return <FormField key={name} name={name} type={field.inputType} label={field.label} hint={field.hint}
      value={typeof value === "string" ? value : ""} onChange={set} readOnly={readOnly}
      required={field.required && !readOnly} validate={readOnly ? undefined : field.validate} />;
    if (field.type === "object") {
      const record = asRecord(value);
      return <div key={name} className="col-span-full min-w-0"><FormSection title={field.label} description={field.hint}>
        <Fields fields={field.fields} prefix={name + "."} root={root} values={record} locked={readOnly}
          change={(patch, path) => set({ ...record, ...patch }, path)} />
      </FormSection></div>;
    }
    return <BoundField key={name} field={field} name={name} value={value} onChange={set} readOnly={readOnly} />;
  })}</FormGrid>;
}

function BoundField({ field, name, value, onChange, readOnly }: Omit<FieldControl, "label"> & {
  field: SchemaField; name: string;
}) {
  const t = useTranslate();
  const node = useRef<HTMLDivElement>(null);
  const message = useId();
  const { register, errors } = useFormControls();
  const error = Object.hasOwn(errors, name) ? errors[name] : undefined;
  const label = field.label;
  useLayoutEffect(() => register(name, { node: node.current!, reveal: () => {}, check: () => {
    if (readOnly || field.type === "unknown") return;
    if (field.type === "sensitive") {
      const edit = asEdit(value);
      if (!sensitiveChange(edit, field.masked)) return t("Enter a new value, not the mask");
      if (edit.action === "clear" && (field.allowClear === false || field.required))
        return t("This field is required.");
      if (field.required && edit.action === "keep" && !field.masked) return t("This field is required.");
    } else if (field.required && (value == null || value === "" || Array.isArray(value) && !value.length)) {
      return t("This field is required.");
    }
    if (field.type === "enum" && value != null && value !== "" && !field.options.some(o => o.id === value))
      return t("Select a valid option");
    if (field.type === "number" && value != null && (typeof value !== "number" || !Number.isFinite(value) ||
      value < (field.min ?? -Infinity) || value > (field.max ?? Infinity))) return t("Check the number range");
    return field.validate?.(value);
  } }), [name, field, register, value, readOnly, t]);

  function control() {
    switch (field.type) {
      case "number": return <NumberField label={label} value={typeof value === "number" ? value : NaN}
        isReadOnly={readOnly} isRequired={field.required} isInvalid={!!error} minValue={field.min} maxValue={field.max}
        onChange={next => onChange(Number.isNaN(next) ? null : next)} />;
      case "boolean": return <SettingRow label={label} description={field.hint} readOnly={readOnly}
        readOnlyValue={t(value === true ? "Enabled" : "Disabled")}>
        <Switch aria-label={label} isSelected={value === true} onChange={onChange} />
      </SettingRow>;
      case "enum": return <Select label={label} placeholder={t("Select an option")} isDisabled={readOnly}
        isRequired={field.required} isInvalid={!!error} selectedKey={typeof value === "string" && value ? value : null}
        onSelectionChange={key => { if (key != null) onChange(String(key)); }}>
        {field.options.map(option => <SelectItem key={option.id} id={option.id}>{option.label}</SelectItem>)}
      </Select>;
      case "strings": return <TagInput label={label} max={field.max} isDisabled={readOnly}
        value={Array.isArray(value) ? value.filter(item => typeof item === "string") : []} onChange={onChange} />;
      case "sensitive": return readOnly ? <SettingRow label={label} readOnly readOnlyValue={field.masked || t("Not configured")} /> :
        <SensitiveInput label={label} masked={field.masked} allowClear={!field.required && field.allowClear !== false}
          value={asEdit(value)} onChange={onChange} />;
      case "custom": return field.render({ label, value, onChange, readOnly, error });
      default: return <Banner>{t("Unsupported field")} · {label}</Banner>;
    }
  }

  return <div ref={node} data-field={name} role="group" aria-label={label} aria-describedby={error ? message : undefined}
    className={["number", "enum"].includes(field.type) ? "min-w-0" : "col-span-full min-w-0"}>
    {control()}
    {field.type !== "boolean" && field.hint && <p className="mt-1 text-body-2-regular text-text-secondary">{field.hint}</p>}
    {error && <p id={message} role="alert" className="mt-1 text-body-2-regular text-text-error-primary">{error}</p>}
  </div>;
}
