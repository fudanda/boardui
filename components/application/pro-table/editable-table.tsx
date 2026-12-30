"use client";

import { useImperativeHandle, useRef, useState, type ReactNode, type Ref } from "react";
import { Button } from "@/components/base/buttons/button";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { Form, type FormGuard, type FormHandler, type FormState } from "@/components/application/pro-form/form";
import { FormActions } from "@/components/application/pro-form/pro-form";
import { ProTable, type ProColumn, type ProTableProps } from "./pro-table";

export type EditableColumn<T> = ProColumn<T> & { edit?: (form: FormState<T>) => ReactNode };

export interface EditableTableProps<T extends object> extends Omit<ProTableProps<T>, "columns" | "selection"> {
  columns: EditableColumn<T>[];
  validate?: FormHandler<T>;
  onSave: FormHandler<T>;
  onSaved?: (next: T) => void;
  rowActions?: (row: T, guard: FormGuard) => ReactNode;
  guardRef?: Ref<FormGuard>;
}

export function EditableTable<T extends object>({ columns, validate, onSave, onSaved, rowActions, guardRef,
  ...props }: EditableTableProps<T>) {
  const t = useTranslate();
  const [active, select] = useState<string>();
  const root = useRef<HTMLDivElement>(null);
  const formGuard = useRef<FormGuard>(null);
  useImperativeHandle(guardRef, () => ({
    requestLeave(action) {
      if (!formGuard.current) return action();
      formGuard.current.requestLeave(() => { select(undefined); action(); });
    },
  }));
  const { data, getRowId, onQueryChange } = props;
  function finish() {
    select(undefined);
    requestAnimationFrame(() => {
      const triggers = root.current?.querySelectorAll<HTMLButtonElement>("[data-edit-row]");
      Array.from(triggers ?? []).find(item => item.dataset.editRow === active)?.focus();
    });
  }
  if (!data.length) return <ProTable {...props} columns={columns} />;
  return <div data-slot="editable-table" ref={root}>
    <Form label={props.label} initialValues={data[0]} guardRef={formGuard} validate={validate}
      onSubmit={(next, signal) => active === undefined ? { message: t("Select a row to edit.") } : onSave(next, signal)}
      onSaved={next => { finish(); onSaved?.(next); }} onCancel={finish}>
      {form => {
        function leave(action: () => void) {
          form.requestLeave(() => { select(undefined); action(); });
        }
        function edit(row: T) {
          leave(() => {
            form.replace(row);
            select(getRowId(row));
            requestAnimationFrame(() => root.current?.querySelector<HTMLElement>("[data-field] input")?.focus());
          });
        }
        return <ProTable {...props} onQueryChange={next => leave(() => onQueryChange(next))}
          columns={[...columns.map(col => col.edit ? { ...col, required: true, render: (row: T) =>
            getRowId(row) === active ? col.edit!(form) : col.render ? col.render(row) : col.value?.(row) ?? "—" } : col),
            { id: "__edit", label: t("Actions"), required: true, width: 192, render: row =>
              getRowId(row) === active ? <FormActions compact showReset={false} /> :
                <div className="flex flex-wrap items-center gap-2">
                  <Button size="small" variant="secondary" data-edit-row={getRowId(row)}
                    disabled={form.busy} onClick={() => edit(row)}>{t("Edit row")}</Button>
                  {rowActions?.(row, { requestLeave: leave })}
                </div> }]} />;
      }}
    </Form>
  </div>;
}
