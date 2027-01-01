"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { RiArrowDownSLine, RiArrowRightSLine, RiCheckLine, RiCloseLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Popover, PopoverTrigger } from "@/components/base/popover/popover";
import { SearchField } from "@/components/base/search-field/search-field";
import { ScrollFade, useScrollFade } from "@/components/foundations/scroll-fade/scroll-fade";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { cx } from "@/utils/cx";
import { cascadeIndex, matchPaths, toggleLeaf, type CascadeNode, type CascadePath } from "./model";

export type { CascadeNode, CascadePath } from "./model";

export type CascaderProps = {
  label: string;
  options: readonly CascadeNode[];
  placeholder?: string;
  disabled?: boolean;
  searchable?: boolean;
  loadChildren?: (node: CascadeNode, signal: AbortSignal) => Promise<readonly CascadeNode[]>;
} & (
  { multiple?: false; value: string; onChange: (id: string) => void } |
  { multiple: true; value: readonly string[]; onChange: (ids: string[]) => void }
);

const pathText = (path: CascadePath) => path.map(node => node.label).join(" / ");

function Level({ children, label }: { children: React.ReactNode; label: string }) {
  const fade = useScrollFade();
  return <div className="relative min-w-0">
    <div role="group" aria-label={label} onScroll={fade.onScroll}
      className="grid max-h-[min(15rem,38dvh)] min-w-0 grid-cols-1 gap-1 overflow-y-auto overscroll-contain scroll-pt-6">
      {children}
    </div>
    <ScrollFade progress={fade.progress} />
  </div>;
}

export function Cascader(props: CascaderProps) {
  const t = useTranslate();
  const { label, options, disabled, searchable = true, loadChildren } = props;
  const [open, setOpen] = useState(false);
  const [parentId, setParent] = useState("");
  const [query, search] = useState("");
  const [cache, setCache] = useState(new Map<string, readonly CascadeNode[]>());
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const request = useRef<AbortController | null>(null);
  const labelId = useId();
  const selectionId = useId();
  const { paths, children } = useMemo(() => cascadeIndex(options, cache), [options, cache]);
  const trail = paths.get(parentId) ?? [];
  const current = trail.at(-1);
  const nodes = current ? children(current) ?? [] : options;
  const selected = props.multiple ? props.value : props.value ? [props.value] : [];
  const caption = (id: string) => paths.has(id) ? pathText(paths.get(id)!) : id;
  const searchMode = searchable && query.trim().length > 0;
  const summary = selected.length ? caption(selected[0]) + (selected.length > 1 ? " +" + (selected.length - 1) : "") :
    props.placeholder ?? t("Select");
  useEffect(() => () => request.current?.abort(), []);

  async function browse(node?: CascadeNode) {
    request.current?.abort();
    search("");
    setFailed(false);
    setParent(node?.id ?? "");
    setLoading(false);
    if (!node || !node.hasChildren || children(node) || !loadChildren) return;
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    try {
      const next = await loadChildren(node, controller.signal);
      if (!controller.signal.aborted) setCache(old => new Map(old).set(node.id, next));
    } catch {
      if (!controller.signal.aborted) setFailed(true);
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }

  function toggle(next: boolean) {
    setOpen(next);
    if (next) void browse(paths.get(selected[0])?.at(-2));
    else request.current?.abort();
  }

  function choose(id: string) {
    if (props.multiple) props.onChange(toggleLeaf(props.value, id));
    else {
      props.onChange(id);
      toggle(false);
    }
  }

  function item(path: CascadePath) {
    const node = path[path.length - 1];
    const branch = !!(children(node)?.length || node.hasChildren);
    const active = branch ? trail.includes(node) : selected.includes(node.id);
    return <Button key={node.id} variant="ghost" size="small"
      className={cx("h-auto w-full min-w-0 justify-start py-2 text-start [&_[data-slot=button-label]]:min-w-0 [&_[data-slot=button-label]]:flex-1 [&_[data-slot=button-label]]:whitespace-normal [&_[data-slot=button-label]]:wrap-anywhere",
        active && "bg-accent-500/10 text-(--fanoquench-ui-emphasis)")}
      aria-pressed={branch ? undefined : active} aria-expanded={branch && !searchMode ? active : undefined}
      disabled={path.some(item => item.disabled)} trailingIcon={branch ? RiArrowRightSLine : active ? RiCheckLine : undefined}
      onClick={() => branch ? browse(node) : choose(node.id)}>{searchMode ? pathText(path) : node.label}</Button>;
  }

  const parent = trail.at(-2);
  const siblings = parent ? children(parent) ?? [] : options;
  const results = searchMode ? matchPaths(paths, query) : [];
  return <div data-slot="cascader" className="grid min-w-0 grid-cols-1 gap-2">
    <span id={labelId} className="text-body-medium text-text-primary">{label}</span>
    <PopoverTrigger isOpen={open && !disabled} onOpenChange={toggle}>
      <Button variant="secondary" disabled={disabled} trailingIcon={RiArrowDownSLine}
        aria-labelledby={labelId + " " + selectionId}
        className="w-full min-w-0 justify-between text-start [&_[data-slot=button-label]]:min-w-0">
        <span id={selectionId} className="block truncate">{summary}</span>
      </Button>
      <Popover aria-label={label} placement="bottom start" className="w-[30rem]" dialogClassName="@container min-w-0 gap-2">
        {searchable && <SearchField aria-label={t("Search")} placeholder={t("Search")} value={query} onChange={search} />}
        {!searchMode && current && <nav aria-label={label} className="flex flex-wrap items-center gap-1">
          <Button size="xs" variant="ghost" onClick={() => browse()}>{t("All")}</Button>
          {trail.map(node => <span key={node.id} className="flex min-w-0 items-center text-body-2-regular text-text-secondary">
            <RiArrowRightSLine aria-hidden className="size-4 shrink-0 rtl:-scale-x-100" />
            <Button size="xs" variant="ghost" className="min-w-0" aria-current={node === current ? "page" : undefined}
              onClick={() => browse(node)}>{node.label}</Button>
          </span>)}
        </nav>}
        <div className={cx("grid min-w-0 grid-cols-1 gap-2", !searchMode && current && "@sm:grid-cols-2")}>
          {!searchMode && current && <div className="hidden min-w-0 border-e border-separator-border pe-2 @sm:block">
            <Level key={parent?.id} label={parent?.label ?? t("All")}>{siblings.map(node => item(paths.get(node.id)!))}</Level>
          </div>}
          <Level key={query + "/" + parentId} label={searchMode ? t("Search") : current?.label ?? label}>
            {searchMode && results.length ? results.map(item) :
              !searchMode && loading ? <span role="status">{t("Loading…")}</span> :
              !searchMode && failed ? <Button variant="secondary" onClick={() => browse(current)}>{t("Retry")}</Button> :
              !searchMode && nodes.length ? nodes.map(node => item(paths.get(node.id)!)) :
              <div role="status" className="p-3 text-body-2-regular text-text-secondary">{t("No results")}</div>}
          </Level>
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-separator-border pt-2">
          <Button variant="ghost" size="small" disabled={!selected.length}
            onClick={() => props.multiple ? props.onChange([]) : props.onChange("")}>{t("Clear")}</Button>
          <Button size="small" variant="secondary" onClick={() => toggle(false)}>{t("Done")}</Button>
        </div>
      </Popover>
    </PopoverTrigger>
    {props.multiple && selected.length > 0 && <div className="flex min-w-0 flex-wrap gap-1">
      {selected.map(id => <Button key={id} size="xs" variant="ghost" disabled={disabled} aria-label={t("Clear") + " " + caption(id)}
        className="min-w-0 max-w-full bg-background-secondary-default" trailingIcon={RiCloseLine} onClick={() => choose(id)}>
        {caption(id)}
      </Button>)}
    </div>}
  </div>;
}
