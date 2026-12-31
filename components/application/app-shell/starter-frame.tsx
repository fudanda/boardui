"use client";

import { useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { RiMenuFoldLine, RiMenuLine, RiMenuUnfoldLine, RiMoonLine, RiSettings4Line, RiSunLine } from "@remixicon/react";
import { Avatar } from "@/components/base/avatar/avatar";
import { Breadcrumb, BreadcrumbItem } from "@/components/base/breadcrumb/breadcrumb";
import { Button } from "@/components/base/buttons/button";
import { CloseButton } from "@/components/base/buttons/close-button";
import { Drawer } from "@/components/base/drawer/drawer";
import { useOptionalAppearance } from "@/components/foundations/appearance/provider";
import { LanguagePicker } from "./language-picker";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { DashboardSidebar, type DashboardNavItem } from "@/components/application/dashboard/dashboard-sidebar";
import { PrimaryNav } from "@/components/application/dashboard/navigation-layout";
import { navigationMode, resolveNavigation, workspaceSidebar } from "@/components/application/dashboard/navigation-model";
import { applyThemeWithTransition, useThemeMode } from "@/components/application/theme/theme-toggle";
import { cx } from "@/utils/cx";
import { AccountMenu } from "./account-menu";
import { NavigationSearch } from "./navigation-search";
import { NotificationBell } from "./notification-bell";
import { PreferencesDrawer } from "./preferences-drawer";
import { starterGroups, useStarterBase, useStarterSelected } from "./starter-routes";

const desktopQuery = "(min-width: 64rem)";
function subscribe(listener: () => void) {
  const media = matchMedia(desktopQuery);
  media.addEventListener("change", listener);
  return () => media.removeEventListener("change", listener);
}
const isDesktop = () => matchMedia(desktopQuery).matches;
const serverDesktop = () => true;

function Brand({ base, compact = false }: { base: string; compact?: boolean }) {
  return <Link href={base + "/dashboard"} aria-label="FanoQuench UI" className={cx(
    "flex h-9 shrink-0 items-center gap-2 rounded-md text-headline-medium text-text-primary outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
    compact ? "w-9 justify-center" : "px-1",
  )}>
    <Avatar size="sm" src="/brand/fanoquench-ui.svg" alt="" />
    {!compact && <span className="@max-[66rem]/toolbar:hidden">FanoQuench UI</span>}
  </Link>;
}

const toolbarButton = "bg-transparent text-foreground-icon-secondary hover:bg-background-secondary-hover active:bg-background-tertiary-default";

function ThemeButton() {
  const dark = useThemeMode() === "dark";
  const t = useTranslate();
  const label = t(dark ? "Use light mode" : "Use dark mode");
  return <Button iconOnly variant="ghost" className={toolbarButton} title={label} aria-label={label} leadingIcon={dark ? RiSunLine : RiMoonLine}
    onClick={event => void applyThemeWithTransition(dark ? "light" : "dark", { element: event.currentTarget })} />;
}

export function StarterFrame({ chat = false, contained = false, className, children, title, icon }: {
  chat?: boolean;
  contained?: boolean;
  className?: string;
  children: ReactNode;
  title?: string;
  icon?: DashboardNavItem["icon"];
}) {
  const t = useTranslate();
  const appearance = useOptionalAppearance();
  const prefs = appearance?.value;
  const layout = contained ? "vertical" : prefs?.navigationLayout ?? "vertical";
  const desktop = useSyncExternalStore(subscribe, isDesktop, serverDesktop);
  const { mode, top, side, split } = navigationMode(layout, !desktop);
  const [navOpen, setNavOpen] = useState(false);
  const [preferences, setPreferences] = useState(false);
  const [previewCollapsed, setPreviewCollapsed] = useState(false);
  const collapsed = side && (contained ? previewCollapsed : !!prefs?.navigationCollapsed);
  function collapse(navigationCollapsed: boolean) {
    if (contained) setPreviewCollapsed(navigationCollapsed);
    else appearance?.change({ navigationCollapsed });
  }
  const base = useStarterBase();
  const pathname = usePathname();
  const groups = useMemo(() => starterGroups(base).map(group => ({
    ...group,
    label: t(group.label),
    items: group.items.map(item => ({
      ...item,
      label: t(item.label),
      searchKeywords: [...(item.searchKeywords ?? []), item.label, group.label],
    })),
  })), [base, t]);
  const route = useStarterSelected(groups);
  const selected = chat ? "chat" : route;
  const { available, active, pages } = resolveNavigation(groups, selected);
  const business = available.filter(group => group.key !== "personal");
  const page = pages.get(selected);
  const detail = page?.key === "components" && pathname?.startsWith(page.href + "/") && title;
  const pageTitle = detail ? t(detail) : page?.label;

  useEffect(() => {
    if (desktop) setNavOpen(false);
  }, [desktop]);

  function choose() {
    setNavOpen(false);
    return false;
  }
  const primary = <PrimaryNav mode={mode} label={t("Main navigation")}
    state={{ groups: business, active, selected: page, choose }} />;
  const collapseLabel = t(collapsed ? "Expand sidebar" : "Collapse sidebar");
  const toggle = <Button variant="ghost" iconOnly aria-label={collapseLabel} title={collapseLabel}
    className={cx(toolbarButton, "rtl:-scale-x-100")} leadingIcon={collapsed ? RiMenuUnfoldLine : RiMenuFoldLine}
    onClick={() => collapse(!collapsed)} />;
  const panel = <DashboardSidebar
    {...(split ? { items: active?.items ?? [] } : workspaceSidebar(business, active, mode))}
    className={desktop ? cx("hidden lg:flex", !top && "row-span-full") : "w-full border-0 shadow-none"}
    label={t("Workspace sidebar")} selected={selected} mobile={!desktop}
    collapsed={collapsed} onCollapsedChange={collapse} onItemSelect={choose}
    menuHeader={<div className="mb-2 flex h-10 shrink-0 items-center justify-between border-b border-separator-border pb-2">
      {split ? <>
        {!collapsed && <span className="truncate px-2 text-headline-medium text-text-primary">{active?.label}</span>}
        {toggle}
      </> : <Brand base={base} compact={collapsed} />}
      {!desktop && <CloseButton aria-label={t("Close navigation")} onClick={() => setNavOpen(false)} />}
    </div>}
  />;
  const trail = prefs?.showBreadcrumbs !== false && active && page && (
    <Breadcrumb aria-label={t("Breadcrumb")} className={cx("min-w-0", top ? "order-last basis-full pb-1" : "hidden flex-1 sm:flex")}>
      <BreadcrumbItem href={active.items[0]?.href === page.href ? undefined : active.items[0]?.href} icon={active.icon}>{active.label}</BreadcrumbItem>
      {detail && <BreadcrumbItem href={page.href}>{page.label}</BreadcrumbItem>}
      <BreadcrumbItem current icon={detail ? icon : undefined}>{pageTitle}</BreadcrumbItem>
    </Breadcrumb>
  );

  return (
    <div data-slot={chat ? "agent-chat" : "app-shell"} data-navigation-layout={layout} data-active-module={active?.key}
      data-navigation-mode={desktop ? mode : "drawer"}
      className={cx("relative grid w-full min-w-0 grid-cols-1 grid-rows-[auto_minmax(0,1fr)] gap-3 overflow-hidden bg-background-full p-3",
        contained ? "h-[var(--template-preview-height)]" : "h-dvh",
        chat ? "lg:gap-x-4" : "lg:gap-x-5 lg:pe-5",
        side && (mode === "double" ? "lg:grid-cols-[auto_auto_minmax(0,1fr)]" : "lg:grid-cols-[auto_minmax(0,1fr)]"),
        className)}>
      {!contained && pageTitle && <title>{pageTitle + " · FanoQuench UI"}</title>}
      {mode === "double" && <div className="row-span-full flex min-h-0 flex-col items-center gap-2 border-e border-separator-border pt-2 [&>div]:border-0">
        <Brand base={base} compact />{primary}
      </div>}
      {side && panel}
      <header data-slot="navigation-header" className={cx(
        "@container/toolbar flex min-h-12 min-w-0 items-center gap-x-2 rounded-[var(--fanoquench-ui-app-panel,var(--radius-2xl))] border border-border-button-default bg-background-primary-default px-2 py-1.5 sm:px-3",
        top && "col-span-full row-start-1 flex-wrap",
      )}>
        {!desktop && <Button variant="ghost" className={toolbarButton} iconOnly leadingIcon={RiMenuLine} aria-label={t("Open navigation")}
          aria-haspopup="dialog" aria-expanded={navOpen} onClick={() => setNavOpen(true)} />}
        {side && !split && toggle}
        {top && <><Brand base={base} />{primary}</>}
        {trail}
        <div className="ms-auto flex shrink-0 items-center gap-0.5 sm:gap-1">
          <LanguagePicker />
          <NavigationSearch groups={available} selected={selected} shortcut={!contained && !navOpen && !preferences} />
          {prefs?.showThemeToggle !== false && <ThemeButton />}
          {prefs?.showNotifications !== false && <NotificationBell />}
          {appearance && <Button iconOnly aria-label={t("Preferences")} title={t("Preferences")} variant="ghost" className={toolbarButton} leadingIcon={RiSettings4Line}
            aria-haspopup="dialog" aria-expanded={preferences} onClick={() => setPreferences(true)} />}
          <AccountMenu base={base} selected={selected} />
        </div>
      </header>
      {children}
      <Drawer placement="start" size="sm" isOpen={navOpen && !desktop} onOpenChange={setNavOpen}
        aria-label={t("Navigation")} className="overflow-hidden p-0">{!desktop && panel}</Drawer>
      {appearance && <PreferencesDrawer open={preferences} onOpenChange={setPreferences} />}
    </div>
  );
}
