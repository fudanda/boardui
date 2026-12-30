"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { ListBoxLoadMoreItem } from "react-aria-components";
import { RiCloseLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { ComboBox, ComboBoxItem } from "./combobox";
import { loadPage, type AsyncOption, type LoadOptions } from "./async-options";

export type { AsyncOption, LoadOptions } from "./async-options";

export interface AsyncSelectProps<T extends AsyncOption> {
  label: string;
  /** The full option keeps its display text even when absent from the current results. */
  value: T | null;
  onChange: (value: T | null) => void;
  loadOptions: LoadOptions<T>;
  placeholder?: string;
  isDisabled?: boolean;
  isReadOnly?: boolean;
  debounceMs?: number;
  sourceKey?: string;
}

export function AsyncSelect<T extends AsyncOption>({ label, value, onChange, loadOptions, isDisabled, isReadOnly,
  placeholder, debounceMs = 180, sourceKey }: AsyncSelectProps<T>) {
  const t = useTranslate();
  const [open, setOpen] = useState(false);
  const [draft, type] = useState<string | null>(null);
  const [items, setItems] = useState<T[]>([]);
  const [status, setStatus] = useState<"ready" | "busy" | "error">("ready");
  const [more, setMore] = useState(false);
  const request = useRef<AbortController | null>(null);
  const next = useRef(1);
  const load = useRef(loadOptions);
  const query = draft?.trim() ?? "";
  useLayoutEffect(() => { load.current = loadOptions; });

  async function fetchPage(page: number, current: T[]) {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setStatus("busy");
    try {
      const result = await loadPage(load.current, controller.signal, query, page, current);
      if (controller.signal.aborted) return;
      setItems(result.items);
      setMore(result.hasMore);
      next.current = page + 1;
      setStatus("ready");
    } catch {
      if (!controller.signal.aborted) setStatus("error");
    } finally {
      if (request.current === controller) request.current = null;
    }
  }

  useLayoutEffect(() => {
    setItems([]);
    setMore(false);
    next.current = 1;
    if (!open || isDisabled || isReadOnly) { setStatus("ready"); return; }
    setStatus("busy");
    const timer = window.setTimeout(() => void fetchPage(1, []), query ? debounceMs : 0);
    return () => {
      window.clearTimeout(timer);
      request.current?.abort();
      request.current = null;
    };
  }, [open, query, sourceKey, debounceMs, isDisabled, isReadOnly]);

  const message = status === "error" ? t("Load failed. Press Enter to retry.") :
    status === "busy" ? t("Loading…") : t("No results");
  return <div data-slot="async-select" className="flex min-w-0 items-end gap-1"
    onKeyDownCapture={event => {
      if (event.key !== "Enter" || status !== "error" || event.nativeEvent.isComposing) return;
      event.preventDefault();
      event.stopPropagation();
      void fetchPage(next.current, items);
    }}>
    <ComboBox label={label} className="min-w-0 flex-1" placeholder={placeholder ?? t("Search")}
      isDisabled={isDisabled} isReadOnly={isReadOnly} menuTrigger="focus" defaultFilter={() => true}
      value={value?.id ?? null} inputValue={draft ?? value?.label ?? ""} emptyMessage={<span role="status">{message}</span>}
      onOpenChange={shown => { setOpen(shown); if (!shown) type(null); }}
      onInputChange={text => type(text)}
      onChange={key => {
        const option = items.find(item => item.id === key);
        if (option && !option.disabled) { onChange(option); type(null); }
      }}>
      {items.map(item => <ComboBoxItem key={item.id} id={item.id} textValue={item.label} isDisabled={item.disabled}>
        <span className="grid min-w-0"><bdi className="truncate">{item.label}</bdi>
          {item.description && <bdi className="truncate text-caption-1-regular text-text-tertiary">{item.description}</bdi>}
        </span>
      </ComboBoxItem>)}
      {more && <ListBoxLoadMoreItem isLoading={status === "busy"} onLoadMore={() => {
        if (status === "ready") void fetchPage(next.current, items);
      }} className="p-2 text-center text-body-2-regular text-text-secondary">
        {status === "error" ? message : t("Loading…")}
      </ListBoxLoadMoreItem>}
    </ComboBox>
    {value && !isReadOnly && <Button iconOnly size="small" variant="ghost" leadingIcon={RiCloseLine}
      aria-label={t("Clear") + " · " + label} disabled={isDisabled} onClick={() => { type(null); onChange(null); }} />}
  </div>;
}
