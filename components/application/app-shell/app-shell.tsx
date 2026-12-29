"use client";

import { ScrollFade, useScrollFade } from "@/components/foundations/scroll-fade/scroll-fade";
import { useTemplateCopy } from "@/components/foundations/template-copy/template-copy";

import { RiAddFill, RiDashboardLine } from "@remixicon/react";
import type { ComponentType, ReactNode } from "react";
import { StarterFrame } from "./starter-frame";
import { useStarterBase } from "./starter-routes";
import { NotificationBell } from "@/components/application/app-shell/notification-bell";
import { Avatar } from "@/components/base/avatar/avatar";
import { Breadcrumb, BreadcrumbItem } from "@/components/base/breadcrumb/breadcrumb";
import { ButtonLink } from "@/components/base/buttons/button";
import { cx } from "@/utils/cx";

export { STARTER_SITE_PREFIX, starterNav, useStarterBase, useStarterSelected } from "./starter-routes";

// Re-exported so the catalogue ships with the shell; the starter's pages are
// copied into the public repo by path and can only import what a registry
// item carries.
export {
  CatalogTierFilter,
  ComponentsCatalog,
  type CatalogTier,
} from "@/components/application/app-shell/components-catalog";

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
  const supportHref = useStarterBase() + "/settings/support";

  return <StarterFrame showOffer={showOffer} className={className}>
    {trigger => localize((
      <main className="relative flex min-h-0 min-w-0 flex-1 justify-center bg-background-full sm:pt-3">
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
                {trigger}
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
    ))}
  </StarterFrame>;
}
