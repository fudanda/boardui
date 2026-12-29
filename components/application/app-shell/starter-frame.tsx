"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { RiMenuLine, RiSearchLine, RiSettings4Line } from "@remixicon/react";
import { Avatar } from "@/components/base/avatar/avatar";
import { Button } from "@/components/base/buttons/button";
import { Dropdown, DropdownPopover, DropdownTrigger } from "@/components/base/dropdown/dropdown";
import { SearchField } from "@/components/base/search-field/search-field";
import { useOptionalAppearance } from "@/components/foundations/appearance/provider";
import { useTemplateCopy } from "@/components/foundations/template-copy/template-copy";
import { DashboardSidebar, DashboardSidebarMenu, type DashboardNavTab } from "@/components/application/dashboard/dashboard-sidebar";
import { DashboardUserMenu } from "@/components/application/dashboard/dashboard-user-menu";
import { DashboardTeamMenu } from "@/components/application/dashboard/dashboard-team-menu";
import { TEAM_SETTINGS_PAGES, teamMenuLinks } from "@/components/application/dashboard/dashboard-team-links";
import { PrimaryNav, ScrollArea } from "@/components/application/dashboard/navigation-layout";
import { navigationMode, resolveNavigation, workspaceSidebar } from "@/components/application/dashboard/navigation-model";
import { SettingsModal, type SettingsPage } from "@/components/application/settings/settings-modal";
import { cx } from "@/utils/cx";
import { ProOfferCard } from "./pro-offer-card";
import { appearanceMenuKey, starterGroups, useStarterBase, useStarterSelected } from "./starter-routes";

const desktopQuery = "(min-width: 64rem)";
function subscribe(listener: () => void) {
  const media = matchMedia(desktopQuery);
  media.addEventListener("change", listener);
  return () => media.removeEventListener("change", listener);
}
const isDesktop = () => matchMedia(desktopQuery).matches;
const serverDesktop = () => true;

/** Top has no sidebar. Keep Quick Search and its keyboard shortcut available here. */
function TopSearch({ groups, selected, choose }: {
  groups: DashboardNavTab[];
  selected: string;
  choose: (key: string) => boolean;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  function toggle(next: boolean) {
    setOpen(next);
    if (!next) setQuery("");
  }
  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "l" &&
        !document.querySelector("[aria-modal=true]")) {
        event.preventDefault();
        setOpen(true);
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  const content = workspaceSidebar(groups, undefined, "grouped");
  return <Dropdown isOpen={open} onOpenChange={toggle}>
    <DropdownTrigger aria-label="Quick Search" className="flex h-9 items-center gap-2 rounded-(--bui-menu-item-radius) bg-background-secondary-default px-3 text-body-regular text-text-secondary hover:bg-background-secondary-hover">
      <RiSearchLine className="size-4" aria-hidden /><span className="hidden @min-[81rem]/toolbar:inline">Quick Search</span>
    </DropdownTrigger>
    <DropdownPopover aria-label="Quick Search" placement="bottom end" className="w-80" dialogClassName="gap-2">
      <SearchField autoFocus aria-label="Search navigation" placeholder="Search navigation" value={query} onChange={setQuery} />
      <ScrollArea className="flex-auto">
        <div className="flex max-h-80 flex-col gap-1 pe-1 [&>*]:shrink-0">
          <DashboardSidebarMenu {...content}
            selected={selected} query={query} onItemSelect={key => { toggle(false); return choose(key); }} />
        </div>
      </ScrollArea>
    </DropdownPopover>
  </Dropdown>;
}

/** Both page types keep their own heading and scroller. Only the navigation changes. */
export function StarterFrame({ chat = false, contained = false, showOffer = true, className, children }: {
  chat?: boolean;
  contained?: boolean;
  showOffer?: boolean;
  className?: string;
  children: (trigger: ReactNode) => ReactNode;
}) {
  const localize = useTemplateCopy();
  const appearance = useOptionalAppearance();
  const layout = contained ? "vertical" : appearance?.value.navigationLayout ?? "vertical";
  const desktop = useSyncExternalStore(subscribe, isDesktop, serverDesktop);
  const { mode, top, side } = navigationMode(layout, !desktop);
  const [navOpen, setNavOpen] = useState(false);
  const [settingsPage, setSettingsPage] = useState<SettingsPage | null>(null);
  const settingsOpen = settingsPage !== null;
  const navTrigger = useRef<HTMLButtonElement>(null);
  const mobileNav = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const base = useStarterBase();
  const groups = useMemo(() => starterGroups(base), [base]);
  const route = useStarterSelected(groups);
  const selected = chat ? "chat" : route;
  const settings = base + "/settings";
  const links = teamMenuLinks(settings);
  const { available, active, pages } = resolveNavigation(groups, selected);
  const teamPage = TEAM_SETTINGS_PAGES.find(page => settings + page.path === pages.get(selected)?.href);

  useEffect(() => {
    if (desktop) setNavOpen(false);
  }, [desktop]);
  useEffect(() => {
    if (!navOpen) return;
    const trigger = navTrigger.current;
    mobileNav.current?.focus({ preventScroll: true });
    return () => trigger?.focus({ preventScroll: true });
  }, [navOpen]);

  function choose(key: string) {
    if (key === appearanceMenuKey) {
      setSettingsPage("appearance");
      return true;
    }
    setNavOpen(false);
    return false;
  }
  function closeSettings() {
    setSettingsPage(null);
    // Switching to or from Top can remove the original Settings trigger.
    const buttons = root.current?.querySelectorAll<HTMLElement>(
      '[data-slot=navigation-header] button[aria-label="Settings"], aside[aria-label="Workspace sidebar"] a[aria-label="Settings"]',
    );
    for (const button of buttons ?? []) {
      if (!button.closest("[inert]") && button.getClientRects().length) {
        button.focus({ preventScroll: true });
        break;
      }
    }
  }
  const primary = <PrimaryNav mode={mode} label="Main navigation"
    state={{ groups: available, active, selected: pages.get(selected), choose }} />;
  const panel = <DashboardSidebar
    {...workspaceSidebar(available, active, mode)}
    className={desktop ? "hidden lg:flex" : undefined}
    label="Workspace sidebar" selected={selected} teamMenuLinks={links} showSupport={false}
    mobile={!desktop} onClose={() => setNavOpen(false)}
    collapsed={contained ? undefined : appearance?.value.navigationCollapsed}
    onCollapsedChange={contained ? undefined : navigationCollapsed => appearance?.change({ navigationCollapsed })}
    searchShortcut={!contained && !settingsOpen}
    onItemSelect={choose} onSettingsSelect={() => setSettingsPage("general")}
  />;
  const trigger = <Button variant="secondary" iconOnly leadingIcon={RiMenuLine} size={chat ? "small" : "medium"}
    ref={navTrigger} aria-label="Open navigation" aria-haspopup="dialog" aria-expanded={navOpen}
    onClick={() => setNavOpen(true)} className="lg:hidden" />;

  return localize((
    <div ref={root} data-slot={chat ? "agent-chat" : "app-shell"} data-navigation-layout={layout} data-active-module={active?.key}
      data-navigation-mode={desktop ? mode : "drawer"}
      className={cx("relative grid w-full min-w-0 grid-cols-1 grid-rows-1 gap-3 overflow-hidden bg-background-full p-3",
        contained ? "h-[var(--template-preview-height)]" : "h-dvh",
        chat ? "lg:gap-x-4" : "lg:gap-x-6 lg:pe-6",
        side && (mode === "double" ? "lg:grid-cols-[auto_auto_minmax(0,1fr)]" : "lg:grid-cols-[auto_minmax(0,1fr)]"),
        top && "lg:grid-rows-[auto_minmax(0,1fr)]", className)}>
      {top && <header data-slot="navigation-header"
        className="@container/toolbar col-span-full hidden min-w-0 items-center gap-2 xl:gap-3 rounded-[var(--bui-app-panel,var(--radius-3xl))] border border-border-button-default bg-background-primary-default px-4 lg:flex">
        <Link href={base + "/dashboard"} aria-label="BoardUI" className="flex shrink-0 items-center gap-2 rounded-md text-headline-medium text-text-primary outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring">
          <Avatar size="sm" initials="B" color="blue" /><span className="hidden @min-[68rem]/toolbar:inline">BoardUI</span>
        </Link>
        {primary}
        {mode === "horizontal" && <>
          <TopSearch groups={available} selected={selected} choose={choose} />
          <Button iconOnly aria-label="Settings" title="Settings" variant="ghost" leadingIcon={RiSettings4Line}
            onClick={() => setSettingsPage("general")} />
          <DashboardUserMenu collapsed />
          <DashboardTeamMenu variant="row" collapsed links={links} selected={teamPage?.menuLabel} showThemeToggle />
        </>}
      </header>}
      {mode === "double" && primary}
      {side && panel}
      {!desktop && navOpen && (
        <div ref={mobileNav} role="dialog" aria-label="Navigation" aria-modal="true" tabIndex={-1}
          className={cx("inset-0 z-50 flex outline-none", contained ? "absolute" : "fixed")}
          onKeyDown={event => {
            if (event.key === "Escape" && !settingsOpen && !event.defaultPrevented && event.currentTarget.contains(event.target as Node)) {
              event.preventDefault();
              setNavOpen(false);
            }
          }}>
          <button type="button" aria-label="Close navigation" tabIndex={-1} onClick={() => setNavOpen(false)}
            className="absolute inset-0 cursor-pointer bg-(--bui-modal-backdrop)" />
          <div className="relative flex h-full p-3">{panel}</div>
        </div>
      )}
      <div className="contents" inert={navOpen}>{children(trigger)}</div>
      {!contained && !navOpen && showOffer && <ProOfferCard />}
      <SettingsModal isOpen={settingsOpen} defaultPage={settingsPage ?? "general"} onClose={closeSettings}
        planArtSrc="/templates/settings-plan-art.webp" billingHref={links.Billing} />
    </div>
  ));
}
