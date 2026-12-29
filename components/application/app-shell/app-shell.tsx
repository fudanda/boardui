"use client";

import { ScrollFade, useScrollFade } from "@/components/foundations/scroll-fade/scroll-fade";
import { useTemplateCopy } from "@/components/foundations/template-copy/template-copy";

import {
  RiAddFill,
  RiChatAiLine,
  RiTeamLine,
  RiWallet3Line,
  RiCalendarLine,
  RiCodeBoxLine,
  RiGroup2Line,
  RiUserStarLine,
  RiImageLine,
  RiStethoscopeLine,
  RiCloseLine,
  RiDashboardLine,
  RiAdvertisementLine,
  RiBarChartBoxLine,
  RiLayoutColumnLine,
  RiRobot2Line,
  RiGroupLine,
  RiLayoutGridLine,
  RiLoginBoxLine,
  RiMenuLine,
  RiSettings3Line,
  RiUserAddLine,
} from "@remixicon/react";
import type { ComponentType } from "react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";

import {
  DashboardSidebar,
  type DashboardNavItem,
} from "@/components/application/dashboard/dashboard-sidebar";
import { NotificationBell } from "@/components/application/app-shell/notification-bell";
import { ProOfferCard } from "@/components/application/app-shell/pro-offer-card";
import { Avatar } from "@/components/base/avatar/avatar";
import { Breadcrumb, BreadcrumbItem } from "@/components/base/breadcrumb/breadcrumb";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { cx } from "@/utils/cx";

/**
 * The starter's page frame: the sidebar, a drawer for phones, and a titled
 * content card. Every page of the starter except the chat renders inside it,
 * and the chat shares its navigation, so the sidebar only ever links to pages
 * the app actually has.
 *
 * On boardui.com the starter lives under /templates/chat-starter; in a
 * deployed copy it is the root. The base is read off the URL rather than
 * configured, so the same files run in both places untouched.
 */
export const STARTER_SITE_PREFIX = "/templates/chat-starter";

// Re-exported so the catalogue ships with the shell; the starter's pages are
// copied into the public repo by path and can only import what a registry
// item carries.
export {
  CatalogTierFilter,
  ComponentsCatalog,
  type CatalogTier,
} from "@/components/application/app-shell/components-catalog";

/** "" in a deployed starter, the site prefix on boardui.com. */
export function useStarterBase(): string {
  const pathname = usePathname() ?? "";
  // Preserve an optional language prefix on the hosted preview. Installed
  // starters still use their normal root routes.
  return pathname.match(/^((?:\/[a-z]{2}(?:-[a-zA-Z]{2})?)?\/templates\/chat-starter)(?:\/|$)/)?.[1] ?? "";
}

export function starterNav(base: string): DashboardNavItem[] {
  return [
    { key: "chat", label: "Chat", icon: RiChatAiLine, href: base || "/" },
    { key: "dashboard", label: "Dashboard", icon: RiDashboardLine, href: `${base}/dashboard` },
    { key: "marketing", label: "Marketing", icon: RiAdvertisementLine, href: `${base}/marketing` },
    { key: "project-board", label: "Project board", icon: RiLayoutColumnLine, href: `${base}/project-board` },
    { key: "ai-workbench", label: "AI workbench", icon: RiRobot2Line, href: `${base}/ai-workbench` },
    { key: "hr", label: "HR management", icon: RiTeamLine, href: base + "/hr" },
    { key: "finance", label: "Finance", icon: RiWallet3Line, href: base + "/finance" },
    { key: "calendar", label: "Calendar", icon: RiCalendarLine, href: base + "/calendar" },
    { key: "ai-chat", label: "AI chat", icon: RiCodeBoxLine, href: base + "/ai-chat" },
    { key: "multi-agent", label: "Multi-agent chat", icon: RiGroup2Line, href: base + "/multi-agent" },
    { key: "ai-profile", label: "AI profile", icon: RiUserStarLine, href: base + "/ai-profile" },
    { key: "image-studio", label: "Image studio", icon: RiImageLine, href: base + "/image-studio" },
    { key: "medical-profile", label: "Medical profile", icon: RiStethoscopeLine, href: base + "/medical-profile" },
    { key: "charts", label: "Chart gallery", icon: RiBarChartBoxLine, href: `${base}/charts` },
    { key: "settings-people", label: "Team members", icon: RiGroupLine, href: `${base}/settings/people` },
    { key: "team-settings", label: "Team settings", icon: RiSettings3Line, href: `${base}/settings` },
    { key: "components", label: "Components and Blocks", icon: RiLayoutGridLine, href: `${base}/components` },
    // Auth screens, as examples: full-page, so nothing is selected while on them.
    { key: "login", label: "Sign in", icon: RiLoginBoxLine, href: `${base}/login` },
    { key: "signup", label: "Sign up", icon: RiUserAddLine, href: `${base}/signup` },
  ];
}

/** The nav key of the page at the current URL. */
export function useStarterSelected(): string {
  const pathname = usePathname() ?? "";
  const base = useStarterBase();
  const rest = pathname.slice(base.length);
  if (rest.startsWith("/dashboard")) return "dashboard";
  const exact = starterNav(base).find(item => item.href === pathname);
  if (exact) return exact.key;
  if (rest.startsWith("/settings/people")) return "settings-people";
  if (rest.startsWith("/settings/support")) return "support";
  if (rest === "/settings" || rest.startsWith("/settings/")) return "team-settings";
  if (rest.startsWith("/components")) return "components";
  return "chat";
}

type IconComponent = ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;

/**
 * The page standard every BoardUI template follows, free or Pro: content sits
 * directly on the page background inside a 1300px column, so cards and tables
 * carry their own surfaces; above it a breadcrumb trail (team, member, page)
 * and the page heading. Pages pass what differs and get the rest.
 */
export function AppShell({
  title,
  heading = title,
  icon: Icon = RiDashboardLine,
  actions,
  filterAction,
  showOffer = true,
  children,
  className,
  columnClassName,
}: {
  /** The page's name, shown as the current breadcrumb item. */
  title: string;
  /** The heading over the content. Defaults to the title. */
  heading?: string;
  /** Icon on the current breadcrumb item. */
  icon?: IconComponent;
  /** Header actions on the right; the Pro dashboard's set by default, `null` for none. */
  actions?: ReactNode;
  filterAction?: ReactNode;
  showOffer?: boolean;
  children: ReactNode;
  className?: string;
  /** Overrides the 1300px content column, e.g. `max-w-[964px]` for the catalogue's grids. */
  columnClassName?: string;
}) {
  const localize = useTemplateCopy();
  const fade = useScrollFade();
  const [navOpen, setNavOpen] = useState(false);
  const navTrigger = useRef<HTMLButtonElement>(null);
  const mobileNav = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!navOpen) return;
    const trigger = navTrigger.current;
    mobileNav.current?.focus({ preventScroll: true });
    const desktop = window.matchMedia("(min-width: 64rem)");
    const dismiss = () => { if (desktop.matches) setNavOpen(false); };
    desktop.addEventListener("change", dismiss);
    return () => {
      desktop.removeEventListener("change", dismiss);
      trigger?.focus({ preventScroll: true });
    };
  }, [navOpen]);
  const base = useStarterBase();
  const items = starterNav(base);
  const supportHref = `${base}/settings/support`;
  const selected = useStarterSelected();

  return localize((
    <div data-slot="app-shell"
      className={cx(
        "relative flex h-dvh w-full gap-4 overflow-hidden bg-background-full p-3 lg:gap-6 lg:pe-6",
        className,
      )}
    >
      <DashboardSidebar items={items} selected={selected} supportHref={supportHref} className="hidden lg:flex" />

      {/* Below lg the sidebar rides in as an overlay drawer. */}
      {navOpen && (
        <div ref={mobileNav} role="dialog" aria-label="Navigation" aria-modal="true" tabIndex={-1}
          className="fixed inset-0 z-50 flex outline-none lg:hidden"
          onKeyDown={event => {
            // Settings and menus use portals. Let those layers handle their own Escape.
            if (event.key === "Escape" && !event.defaultPrevented && event.currentTarget.contains(event.target as Node)) {
              event.preventDefault();
              setNavOpen(false);
            }
          }}>
          <button
            type="button"
            aria-label="Close navigation"
            tabIndex={-1}
            onClick={() => setNavOpen(false)}
            className="absolute inset-0 cursor-pointer bg-(--bui-modal-backdrop)"
          />
          <div className="relative flex h-full p-3">
            <DashboardSidebar
              mobile
              items={items}
              supportHref={supportHref}
              selected={selected}
              onClose={() => setNavOpen(false)}
              className="flex"
            />
          </div>
        </div>
      )}

      <main inert={navOpen} className="relative flex min-h-0 min-w-0 flex-1 justify-center bg-background-full sm:pt-3">
        <div className={cx("flex w-full min-w-0 max-w-[1300px] flex-col gap-2.5", columnClassName)}>
          <header className="flex w-full flex-col gap-2">
            <Breadcrumb>
              <BreadcrumbItem href="#">
                <Avatar size="xs" color="blue" initials="B" />
                Board team
              </BreadcrumbItem>
              <BreadcrumbItem href="#">
                <Avatar size="xs" color="neutral" initials="M" />
                Mertcan
              </BreadcrumbItem>
              <BreadcrumbItem current icon={Icon}>
                {title}
              </BreadcrumbItem>
            </Breadcrumb>
            <div className="flex w-full flex-wrap items-end justify-between gap-2">
              <div className="flex min-w-0 items-center gap-1.5">
                <Button
                  variant="secondary"
                  iconOnly
                  leadingIcon={navOpen ? RiCloseLine : RiMenuLine}
                  size="medium"
                  ref={navTrigger}
                  aria-label="Open navigation"
                  aria-haspopup="dialog"
                  aria-expanded={navOpen}
                  onClick={() => setNavOpen((open) => !open)}
                  className="lg:hidden"
                />
                <h1 className="px-1 text-title-2-medium text-text-primary">
                  {heading}
                </h1>
              </div>
              <div className="flex flex-wrap items-center justify-end gap-2.5">
                {actions !== undefined ? actions : (
                  <>
                    <NotificationBell />
                    {filterAction}
                    <ButtonLink href={`${supportHref}#new`} aria-label="Create ticket" variant="primary" size="medium" leadingIcon={RiAddFill}>
                      Create ticket
                    </ButtonLink>
                  </>
                )}
              </div>
            </div>
          </header>
          <div className="relative min-h-0 flex-1">
            <div data-slot="shell-content" className="h-full overflow-x-hidden overflow-y-auto [scrollbar-width:thin]"
              onScroll={fade.onScroll}>
              <div className="flex w-full flex-col gap-4 pb-4">{children}</div>
            </div>
            <ScrollFade progress={fade.progress} surfaceClassName="from-background-full" />
          </div>
        </div>
      </main>
      {!navOpen && showOffer && <ProOfferCard />}
    </div>
  ));
}
