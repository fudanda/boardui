"use client";

import { useEffect, useRef, useState } from "react";
import { RiCloseLine, RiFullscreenExitLine, RiFullscreenLine, RiListCheck, RiPushpin2Line } from "@remixicon/react";
import { ActionMenu, type Action } from "@/components/base/buttons/action-menu";
import { Button, buttonStyles } from "@/components/base/buttons/button";
import { Dropdown, DropdownItem, DropdownPopover, DropdownTrigger } from "@/components/base/dropdown/dropdown";
import { SearchField } from "@/components/base/search-field/search-field";
import { useDirection } from "@/components/foundations/direction/direction";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { SelectionList } from "@/components/base/selection-list/selection-list";
import { cx } from "@/utils/cx";
import { closeTargets, type CloseMode, type TabAction, type WorkspaceTab } from "./model";

export type { WorkspaceTab, TabAction } from "./model";

type Tabs = { tabs: readonly WorkspaceTab[]; active?: string };

export function TabSwitcher({ tabs, active, onSelect }: Tabs & { onSelect: (key: string) => void }) {
  const t = useTranslate();
  const [open, show] = useState(false);
  const [query, search] = useState("");
  const title = t("Open pages");
  const shown = tabs.filter(tab => tab.label.toLowerCase().includes(query.toLowerCase().trim()));
  function select(key: string) {
    show(false);
    onSelect(key);
  }
  return <Dropdown isOpen={open} onOpenChange={next => { show(next); if (next) search(""); }}>
    <DropdownTrigger aria-label={title} className={cx(buttonStyles.base, buttonStyles.size.small,
      buttonStyles.iconOnlySize.small, buttonStyles.variant.ghost)}>
      <RiListCheck aria-hidden className="size-4" />
    </DropdownTrigger>
    <DropdownPopover aria-label={title} placement="bottom end" className="max-w-[calc(100vw-2rem)]">
      <SearchField autoFocus value={query} onChange={search} onSubmit={() => { if (shown[0]) select(shown[0].key); }}
        placeholder={title} aria-label={title} size="small" shape="rounded" clearLabel={t("Clear search")} />
      <SelectionList label={title} query={query}>
        {shown.map(tab => <DropdownItem key={tab.key} selected={tab.key === active} onSelect={() => select(tab.key)}>
          {tab.pinned && <RiPushpin2Line aria-hidden className="size-4 shrink-0" />}
          <bdi className="truncate">{tab.label}</bdi>{tab.dirty && <span>{t("Unsaved")}</span>}
        </DropdownItem>)}
        {!shown.length && <span role="status" className="text-body-regular text-text-secondary">{t("No results")}</span>}
      </SelectionList>
    </DropdownPopover>
  </Dropdown>;
}

const closeLabels: Record<CloseMode, string> = {
  close: "Close tab", closeBefore: "Close tabs before", closeAfter: "Close tabs after",
  closeOthers: "Close other tabs", closeAll: "Close all tabs",
};

export interface WorkspaceTabsProps extends Tabs {
  onAction: (action: TabAction) => void;
  fullscreen?: boolean;
  showTabSwitcher?: boolean;
  showFullscreen?: boolean;
  compact?: boolean;
}

export function WorkspaceTabs({ tabs, active, onAction, fullscreen = false,
  showTabSwitcher = true, showFullscreen = true, compact = false }: WorkspaceTabsProps) {
  const t = useTranslate();
  const direction = useDirection();
  const first = tabs.findIndex(tab => tab.key === active);
  const current = tabs[first];
  const rail = useRef<HTMLDivElement>(null);
  const source = useRef<string | null>(null);
  const [over, hover] = useState<number>();
  function focus(index: number) {
    rail.current?.querySelectorAll<HTMLElement>("[data-workspace-key]")[index]?.focus();
  }
  useEffect(() => {
    const strip = rail.current;
    const tab = strip?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!strip || !tab) return;
    // Only scroll the tab strip. A nested example must never scroll its host page.
    const reveal = () => {
      const bounds = strip.getBoundingClientRect();
      const item = tab.getBoundingClientRect();
      if (item.left < bounds.left) strip.scrollLeft += item.left - bounds.left;
      else if (item.right > bounds.right) strip.scrollLeft += item.right - bounds.right;
    };
    const observer = new ResizeObserver(reveal);
    observer.observe(strip);
    observer.observe(tab);
    return () => observer.disconnect();
  }, [active, first]);
  function select(key: string) {
    onAction({ type: "select", key });
  }
  function actions(tab: WorkspaceTab, index: number) {
    const key = tab.key;
    const result: Action[] = [
      { id: "pin", label: t(tab.pinned ? "Unpin tab" : "Pin tab"), run: () => onAction({ type: "pin", key }) },
      { id: "refresh", label: t("Refresh page"), run: () => onAction({ type: "refresh", key }) },
    ];
    for (const offset of [-1, 1]) {
      const to = index + offset;
      if (tabs[to] && !!tab.pinned === !!tabs[to].pinned) result.push({
        id: "move" + offset, label: t(offset < 0 ? "Move earlier" : "Move later"),
        run: () => onAction({ type: "move", key, to }),
      });
    }
    for (const type of Object.keys(closeLabels) as CloseMode[]) {
      if (closeTargets(tabs, key, type).length) result.push({
        id: type, label: t(closeLabels[type]), run: () => onAction({ type, key }),
      });
    }
    return result;
  }
  const expand = t(fullscreen ? "Exit full screen" : "Full screen");
  return <nav aria-label={t("Workspace tabs")} data-slot="workspace-tabs"
    className={cx("flex min-w-0 shrink-0 items-center gap-1 border-b border-separator-border px-2 min-h-[var(--fq-tabs-height,2.75rem)]",
      compact && "px-1 min-h-[min(var(--fq-tabs-height,2.75rem),2.25rem)]")}>
    <div ref={rail} className="flex min-w-0 flex-1 gap-1 overflow-x-auto [scrollbar-width:thin]">
      {tabs.map((tab, index) => {
        const selected = tab.key === active;
        const close = t("Close tab") + " · " + tab.label;
        return <div key={tab.key} draggable onDragStart={event => {
          source.current = tab.key;
          event.dataTransfer.effectAllowed = "move";
          event.dataTransfer.setData("text/plain", tab.key);
        }} onDragOver={event => {
          const from = tabs.find(item => item.key === source.current);
          if (!from || !!from.pinned !== !!tab.pinned) return;
          event.preventDefault();
          hover(index);
        }} onDrop={event => {
          event.preventDefault();
          const key = source.current;
          if (key && !!tabs.find(item => item.key === key)?.pinned === !!tab.pinned) onAction({ type: "move", key, to: index });
          source.current = null;
          hover(undefined);
        }} onDragEnd={() => { source.current = null; hover(undefined); }}
          className={cx("flex shrink-0 items-center rounded-(--fanoquench-ui-control-radius-sm) pe-1",
            selected ? "bg-background-secondary-default" : "hover:bg-background-secondary-hover",
            over === index && "ring-2 ring-inset ring-border-focus-ring")}>
          <Button variant="ghost" size="small" data-workspace-key={tab.key} aria-current={selected ? "page" : undefined}
            tabIndex={selected || !current && index === 0 ? 0 : -1} onClick={() => select(tab.key)}
            leadingIcon={tab.pinned ? RiPushpin2Line : undefined}
            className={cx("max-w-48 bg-transparent text-text-secondary focus-visible:ring-inset", selected && "text-(--fanoquench-ui-emphasis)")}
            onKeyDown={event => {
              if (event.key === "Delete" && !tab.pinned) { event.preventDefault(); onAction({ type: "close", key: tab.key }); return; }
              if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
              event.preventDefault();
              const step = (event.key === "ArrowRight") === (direction === "ltr") ? 1 : -1;
              const to = event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : (index + step + tabs.length) % tabs.length;
              if (event.altKey) {
                if (!!tab.pinned === !!tabs[to].pinned) onAction({ type: "move", key: tab.key, to });
              } else { focus(to); select(tabs[to].key); }
            }}>
            <bdi className="truncate">{tab.label}</bdi>
            {tab.dirty && <span aria-label={t("Unsaved")} className="ms-1 text-(--fanoquench-ui-emphasis)">●</span>}
          </Button>
          {!tab.pinned && <Button iconOnly variant="ghost" size="xs" aria-label={close} leadingIcon={RiCloseLine}
            className="bg-transparent text-foreground-icon-tertiary hover:bg-background-secondary-hover hover:text-text-primary"
            onClick={() => onAction({ type: "close", key: tab.key })} />}
        </div>;
      })}
    </div>
    {showTabSwitcher && <TabSwitcher tabs={tabs} active={active} onSelect={select} />}
    {current && <>
      <ActionMenu label={t("Tab actions")} actions={actions(current, first)} />
      {showFullscreen && <Button variant="ghost" size="small" iconOnly aria-label={expand} title={expand}
        leadingIcon={fullscreen ? RiFullscreenExitLine : RiFullscreenLine}
        onClick={() => onAction({ type: "fullscreen", key: current.key })} />}
    </>}
  </nav>;
}
