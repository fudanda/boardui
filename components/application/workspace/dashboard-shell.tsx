"use client";

import { PageHeading } from "@/components/application/page-layout/page-container";
import { dashboardStack } from "@/components/application/dashboard/navigation-adaptive";

import type { ReactNode } from "react";
import { RiLockLine, RiMoonLine, RiSettings4Line, RiSunLine } from "@remixicon/react";
import { destinations, resolveNavigation } from "@/components/application/dashboard/navigation-model";
import { Breadcrumb, type BreadcrumbEntry } from "@/components/base/breadcrumb/breadcrumb";
import { Button } from "@/components/base/buttons/button";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { ScrollFade, useScrollFade } from "@/components/foundations/scroll-fade/scroll-fade";
import { AppShell, type AppShellProps } from "./app-shell";
import { Avatar } from "@/components/base/avatar/avatar";
import { cx } from "@/utils/cx";
import { AccountMenu, type AccountMenuProps } from "./account-menu";
import { NavigationSearch } from "./navigation-search";
import { FavoriteMenus } from "./workspace-actions";
import { WorkspaceTabs, type WorkspaceTabsProps } from "./workspace-tabs";

export function DashboardBrand({ name, src, compact }: { name: string; src: string; compact?: boolean }) {
  return <span className={cx(
    "flex h-9 shrink-0 items-center gap-2 rounded-md text-headline-medium text-text-primary",
    compact ? "w-9 justify-center" : "px-1",
  )}>
    <Avatar size="sm" src={src} alt="" />
    {!compact && <span className="@max-[66rem]/toolbar:hidden">{name}</span>}
  </span>;
}

export interface DashboardShellProps extends Omit<AppShellProps,
  "chrome" | "sidebarBrand" | "account" | "tabs" | "breadcrumb" | "children"> {
  children: ReactNode;
  organization?: ReactNode;
  account?: AccountMenuProps;
  tabs?: WorkspaceTabsProps;
  showBreadcrumb?: boolean;
  breadcrumb?: readonly BreadcrumbEntry[];
  showMenuSearch?: boolean;
  enableShortcuts?: boolean;
  searchStorageKey?: string;
  favorites?: { value: readonly string[]; eligible?: readonly string[]; onChange: (keys: string[]) => void };
  theme?: { dark: boolean; onToggle: () => void };
  onPreferences?: () => void;
  onLock?: () => void;
  heading?: ReactNode;
  filterAction?: ReactNode;
  actions?: ReactNode;
  contentWidth?: "fluid" | "fixed";
}

const toolbarButton = "bg-transparent text-foreground-icon-secondary hover:bg-background-secondary-hover active:bg-background-tertiary-default";

export function DashboardShell({
  children, organization, account, tabs, showBreadcrumb = true, breadcrumb, showMenuSearch = true,
  enableShortcuts = true, searchStorageKey, favorites, theme, onPreferences, onLock,
  heading, filterAction, actions, brand, compactBrand, headerActions, contentWidth = "fixed", ...shell
}: DashboardShellProps) {
  const t = useTranslate();
  const fade = useScrollFade();
  const { groups, selectedKey, onSelect, layout } = shell;
  const { active, pages } = resolveNavigation(groups, selectedKey ?? undefined);
  const current = selectedKey ? pages.get(selectedKey) : undefined;
  const eligible = favorites?.eligible && new Set(favorites.eligible);
  const allowed = (key: string) => pages.has(key) && (!eligible || eligible.has(key));
  const bookmarked = favorites?.value.filter(allowed) ?? [];
  const canBookmark = current && allowed(current.key);
  const first = active && destinations(active)[0];
  const trail = breadcrumb ?? (current && active ? [
    { key: active.key, label: active.label, icon: active.icon,
      onClick: first && first.key !== current.key && onSelect ? () => onSelect(first) : undefined },
    { key: current.key, label: current.label },
  ] : []);
  const themeLabel = t(theme?.dark ? "Use light mode" : "Use dark mode");
  const identity = (node: ReactNode) => node && <div
    className="mb-2 flex h-10 shrink-0 items-center justify-between border-b border-separator-border pb-2">{node}</div>;
  const split = layout === "mixed" || layout === "double";
  return <div data-slot="dashboard-shell" className="h-full min-h-0 min-w-0">
    <AppShell {...shell} chrome="dashboard" brand={brand} compactBrand={compactBrand}
      sidebarBrand={identity(split && active
        ? <span className="truncate px-2 text-headline-medium text-text-primary">{active.label}</span>
        : brand)}
      breadcrumb={showBreadcrumb && trail.length > 0 && <Breadcrumb path={trail} className="min-w-0" />}
      headerActions={<>
        {organization}
        {headerActions}
        {showMenuSearch && <NavigationSearch groups={groups} selected={selectedKey ?? undefined}
          onSelect={onSelect} shortcut={enableShortcuts} storageKey={searchStorageKey} />}
        {favorites && (canBookmark || bookmarked.length > 0) && <FavoriteMenus
          items={Array.from(pages.values()).filter(item => allowed(item.key))} value={bookmarked}
          active={canBookmark ? current.key : undefined} onChange={favorites.onChange} onSelect={key => {
            const page = pages.get(key);
            if (page) onSelect?.(page);
          }} />}
        {theme && <Button variant="ghost" iconOnly className={toolbarButton} aria-label={themeLabel} title={themeLabel}
          leadingIcon={theme.dark ? RiSunLine : RiMoonLine} onClick={theme.onToggle} />}
        {onLock && <Button variant="ghost" iconOnly className={toolbarButton} aria-label={t("Lock workspace")}
          title={t("Lock workspace")} leadingIcon={RiLockLine} onClick={onLock} />}
        {onPreferences && <Button variant="ghost" iconOnly className={toolbarButton} aria-label={t("Preferences")}
          title={t("Preferences")} leadingIcon={RiSettings4Line} onClick={onPreferences} />}
      </>}
      account={account && <AccountMenu selected={selectedKey ?? undefined} onSelect={onSelect} {...account} />}
      tabs={tabs && <WorkspaceTabs compact={shell.density === "compact"} fullscreen={shell.fullscreen} {...tabs} />}>
      <main className="relative flex h-full min-h-0 min-w-0 justify-center bg-background-full">
        <div className={cx(dashboardStack, contentWidth === "fixed" ? "max-w-[1300px]" : "[--fq-content-max:100%]")}>
          {(heading || filterAction || actions) && <header className="flex w-full flex-wrap items-end justify-between gap-2">
            {heading && <div className="min-w-0 px-1"><PageHeading>{heading}</PageHeading></div>}
            <div className="flex flex-wrap items-center justify-end gap-2.5">{filterAction}{actions}</div>
          </header>}
          <div className="relative min-h-0 min-w-0 flex-1">
            <div data-slot="shell-content" className="h-full overflow-x-hidden overflow-y-auto [scrollbar-width:thin]"
              onScroll={fade.onScroll}>{children}</div>
            <ScrollFade progress={fade.progress} surfaceClassName="from-background-full" />
          </div>
        </div>
      </main>
    </AppShell>
  </div>;
}
