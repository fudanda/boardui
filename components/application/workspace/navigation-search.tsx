"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { useEffect, useRef, useState } from "react";
import { RiSearchLine } from "@remixicon/react";
import { DashboardSidebarMenu, type DashboardNavItem } from "@/components/application/dashboard/navigation-menu";
import { ScrollArea } from "@/components/application/dashboard/navigation-frame";
import { resolveNavigation, workspaceSidebar, type NavigationGroup } from "@/components/application/dashboard/navigation-model";
import { Dropdown, DropdownPopover, DropdownTrigger } from "@/components/base/dropdown/dropdown";
import { Button } from "@/components/base/buttons/button";
import { SearchField } from "@/components/base/search-field/search-field";

export interface NavigationSearchProps {
  groups: readonly NavigationGroup[];
  selected?: string;
  shortcut?: boolean;
  storageKey?: string;
  onSelect?: (item: DashboardNavItem) => boolean | void;
}

function recentPages(key: string) {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(parsed) ? [...new Set<string>(parsed.filter(id => typeof id === "string"))].slice(0, 5) : [];
  } catch { return []; }
}

export function NavigationSearch(props: NavigationSearchProps) {
  return <SearchPanel key={props.storageKey} {...props} />;
}

function SearchPanel({ groups, selected, shortcut, storageKey, onSelect }: NavigationSearchProps) {
  const key = storageKey ? "fanoquench-ui:search:v1:" + storageKey : undefined;
  const { available, pages } = resolveNavigation(groups, selected);
  const [history, remember] = useState<string[]>([]);
  const recent = key ? history.flatMap(id => pages.has(id) ? [pages.get(id)!] : []) : [];
  function changeHistory(ids: string[]) {
    if (!key) return;
    remember(ids);
    try {
      if (ids.length) localStorage.setItem(key, JSON.stringify(ids));
      else localStorage.removeItem(key);
    } catch { /* Browsers may block storage. */ }
  }
  function choose(id: string) {
    const item = pages.get(id);
    if (!item) return true;
    toggle(false);
    changeHistory([id, ...recent.map(item => item.key).filter(key => key !== id)].slice(0, 5));
    return onSelect?.(item) === true || !item.href;
  }
  const t = useTranslate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  useEffect(() => { remember(key ? recentPages(key) : []); }, [key]);
  function toggle(next: boolean) {
    setOpen(next);
    if (!next) setQuery("");
  }
  useEffect(() => {
    if (!shortcut) return;
    function onShortcut(event: KeyboardEvent) {
      if (!event.defaultPrevented && !event.isComposing && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k" &&
        !document.querySelector("[aria-modal=true]")) {
        event.preventDefault();
        setOpen(true);
      }
    }
    window.addEventListener("keydown", onShortcut);
    return () => window.removeEventListener("keydown", onShortcut);
  }, [shortcut]);
  const results = useRef<HTMLDivElement>(null);
  const content = workspaceSidebar(available, undefined, "grouped");
  return <Dropdown isOpen={open} onOpenChange={toggle}>
    <DropdownTrigger aria-label={t("Quick Search")} aria-keyshortcuts={shortcut ? "Control+k Meta+k" : undefined}
      className="flex size-9 items-center justify-center gap-2 rounded-[var(--fanoquench-ui-control-radius,var(--radius-xl))] text-text-secondary hover:bg-background-secondary-hover @min-[70rem]/toolbar:w-auto @min-[70rem]/toolbar:bg-background-secondary-default @min-[70rem]/toolbar:px-3">
      <RiSearchLine className="size-5" aria-hidden /><span className="hidden text-body-regular @min-[70rem]/toolbar:inline">{t("Quick Search")}</span>
    </DropdownTrigger>
    <DropdownPopover aria-label={t("Quick Search")} placement="bottom end" className="w-80 max-w-[calc(100vw-24px)]" dialogClassName="gap-2">
      <div onKeyDownCapture={event => {
        if (event.key !== "Enter" || event.nativeEvent.isComposing || !(event.target instanceof HTMLInputElement)) return;
        const link = results.current?.querySelector<HTMLAnchorElement>("a[href]");
        if (!link) return;
        const item = Array.from(pages.values()).find(page => page.href === link.getAttribute("href"));
        event.preventDefault();
        if (!item || !choose(item.key)) link.click();
      }}>
        <SearchField autoFocus aria-label={t("Search navigation")} placeholder={t("Search navigation")} value={query} onChange={setQuery} />
      </div>
      <ScrollArea className="flex-auto">
        <div ref={results} className="flex max-h-80 flex-col gap-1 pe-1 [&>*]:shrink-0">
          {!query && recent.length > 0 && <>
            <div className="flex items-center justify-between gap-2 px-2">
              <span className="text-caption-1-medium text-text-secondary">{t("Recent pages")}</span>
              <Button size="xs" variant="ghost" onClick={() => changeHistory([])}>{t("Clear history")}</Button>
            </div>
            <DashboardSidebarMenu items={recent} selected={selected} onItemSelect={choose} />
          </>}
          <DashboardSidebarMenu {...content}
            selected={selected} query={query} onItemSelect={choose} />
        </div>
      </ScrollArea>
    </DropdownPopover>
  </Dropdown>;
}
