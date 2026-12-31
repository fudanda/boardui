"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { useEffect, useState } from "react";
import { RiSearchLine } from "@remixicon/react";
import { DashboardSidebarMenu, type DashboardNavTab } from "@/components/application/dashboard/dashboard-sidebar";
import { ScrollArea } from "@/components/application/dashboard/navigation-layout";
import { workspaceSidebar } from "@/components/application/dashboard/navigation-model";
import { Dropdown, DropdownPopover, DropdownTrigger } from "@/components/base/dropdown/dropdown";
import { SearchField } from "@/components/base/search-field/search-field";

export function NavigationSearch({ groups, selected, shortcut }: {
  groups: DashboardNavTab[];
  selected: string;
  shortcut: boolean;
}) {
  const t = useTranslate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  function toggle(next: boolean) {
    setOpen(next);
    if (!next) setQuery("");
  }
  useEffect(() => {
    if (!shortcut) return;
    function onShortcut(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && ["k", "l"].includes(event.key.toLowerCase()) &&
        !document.querySelector("[aria-modal=true]")) {
        event.preventDefault();
        setOpen(true);
      }
    }
    window.addEventListener("keydown", onShortcut);
    return () => window.removeEventListener("keydown", onShortcut);
  }, [shortcut]);
  const content = workspaceSidebar(groups, undefined, "grouped");
  return <Dropdown isOpen={open} onOpenChange={toggle}>
    <DropdownTrigger aria-label={t("Quick Search")} aria-keyshortcuts="Control+k Meta+k"
      className="flex size-9 items-center justify-center gap-2 rounded-[var(--fanoquench-ui-control-radius,var(--radius-xl))] text-text-secondary hover:bg-background-secondary-hover @min-[70rem]/toolbar:w-auto @min-[70rem]/toolbar:bg-background-secondary-default @min-[70rem]/toolbar:px-3">
      <RiSearchLine className="size-5" aria-hidden /><span className="hidden text-body-regular @min-[70rem]/toolbar:inline">{t("Quick Search")}</span>
    </DropdownTrigger>
    <DropdownPopover aria-label={t("Quick Search")} placement="bottom end" className="w-80 max-w-[calc(100vw-24px)]" dialogClassName="gap-2">
      <SearchField autoFocus aria-label={t("Search navigation")} placeholder={t("Search navigation")} value={query} onChange={setQuery} />
      <ScrollArea className="flex-auto">
        <div className="flex max-h-80 flex-col gap-1 pe-1 [&>*]:shrink-0">
          <DashboardSidebarMenu {...content}
            selected={selected} query={query} onItemSelect={() => { toggle(false); return false; }} />
        </div>
      </ScrollArea>
    </DropdownPopover>
  </Dropdown>;
}
