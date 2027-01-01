"use client";

import { useState } from "react";
import { RiAddLine, RiBookmarkLine, RiCheckLine, RiLockLine } from "@remixicon/react";
import { ActionMenu } from "@/components/base/buttons/action-menu";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { cx } from "@/utils/cx";
import { snapshotView, viewNameError, type SavedView, type TableView } from "./views";

export interface SavedViewsProps<T> {
  views: readonly SavedView<T>[];
  activeId: string | null;
  current: TableView<T>;
  onSelect: (id: string | null, value: TableView<T>) => void;
  onChange: (next: SavedView<T>[]) => void;
  createId?: () => string;
}

export function SavedViews<T>({ views, activeId, current, onSelect, onChange, createId }: SavedViewsProps<T>) {
  const t = useTranslate();
  const [editing, set] = useState<{ mode: "new" | "rename" | "delete" | "update"; id?: string; name: string }>();
  const active = views.find(view => view.id === activeId);
  const dialog = editing && (editing.mode === "new" || (editing.id === active?.id && !active?.locked)) ? editing : undefined;
  const naming = dialog?.mode === "new" || dialog?.mode === "rename";
  const error = dialog && naming ? viewNameError(views, dialog.name, dialog.id) : undefined;
  function select(view: SavedView<T>) {
    set(undefined);
    onSelect(view.id, snapshotView(view.value));
  }
  function confirm() {
    if (!dialog || error) return;
    const name = dialog.name.trim();
    if (dialog.mode === "new") {
      const id = createId ? createId() : crypto.randomUUID();
      if (!id || views.some(view => view.id === id)) throw new Error("Expected a unique saved view identifier");
      const added = { id, name, value: snapshotView(current) };
      onChange([...views, added]);
      select(added);
    } else if (active && !active.locked) {
      if (dialog.mode === "delete") {
        onChange(views.filter(view => view.id !== active.id));
        onSelect(null, snapshotView(current));
      } else {
        const replacement = dialog.mode === "update"
          ? { ...active, value: snapshotView(current) } : { ...active, name };
        onChange(views.map(view => view.id === active.id ? replacement : view));
      }
      set(undefined);
    }
  }
  return <div data-slot="saved-views" className="grid min-w-0 grid-cols-1 gap-3">
    <div role="group" aria-label={t("Saved views")} className="flex flex-wrap items-center gap-1.5">
      {views.map(view => <Button key={view.id} size="small" variant="ghost" aria-pressed={view.id === activeId}
        leadingIcon={view.locked ? RiLockLine : view.id === activeId ? RiCheckLine : RiBookmarkLine}
        className={cx("min-w-0 max-w-full [&_[data-slot=button-label]]:truncate",
          view.id === activeId && "bg-accent-500/10 text-(--fanoquench-ui-emphasis)")}
        title={view.name} onClick={() => select(view)}>{view.name}</Button>)}
      <div className="ms-auto flex items-center gap-1">
        <Button size="small" variant="secondary" leadingIcon={RiAddLine}
          onClick={() => set({ mode: "new", name: "" })}>{t("Save as view")}</Button>
        {active && !active.locked && <ActionMenu label={t("Manage view")} actions={[
          { id: "update", label: t("Update view"), run: () => set({ mode: "update", id: active.id, name: active.name }) },
          { id: "rename", label: t("Rename"), run: () => set({ mode: "rename", id: active.id, name: active.name }) },
          { id: "delete", label: t("Delete"), danger: true, run: () => set({ mode: "delete", id: active.id, name: active.name }) },
        ]} />}
      </div>
    </div>
    {dialog && <div role="group" aria-label={t("Manage view")}
      className="grid grid-cols-1 gap-2 rounded-xl bg-background-secondary-default p-3"
      onKeyDown={event => {
        if (event.key === "Escape") { event.stopPropagation(); set(undefined); }
        if (event.key === "Enter" && !event.nativeEvent.isComposing && event.target instanceof HTMLInputElement) {
          event.preventDefault(); confirm();
        }
      }}>
      <div className="flex flex-wrap items-center gap-2">
        {naming ? <Input key={dialog.mode} autoFocus size="small" className="min-w-0 flex-[1_1_12rem]"
          aria-label={t("View name")} placeholder={t("View name")} maxLength={64} value={dialog.name}
          validationBehavior="aria" isInvalid={!!error && !!dialog.name} onChange={name => set({ ...dialog, name })} />
          : <span className="me-auto text-body-medium wrap-anywhere text-text-primary">
            {t(dialog.mode === "delete" ? "Delete saved view?" : "Replace saved settings?")} · <bdi>{dialog.name}</bdi>
          </span>}
        <Button size="small" variant="secondary" onClick={() => set(undefined)}>{t("Cancel")}</Button>
        <Button size="small" variant={dialog.mode === "delete" ? "danger" : "primary"} disabled={!!error}
          onClick={confirm}>{t(dialog.mode === "delete" ? "Delete" : "Save")}</Button>
      </div>
      {error && dialog.name && <span role="alert" className="text-body-2-regular text-text-error-primary">{t(error)}</span>}
    </div>}
  </div>;
}
