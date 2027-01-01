"use client";

import { type ReactNode, type Ref, useId } from "react";
import { ScrollFade, useScrollFade } from "@/components/foundations/scroll-fade/scroll-fade";
import { dashboardStack } from "@/components/application/dashboard/navigation-adaptive";
import { cx } from "@/utils/cx";

export function ScrollRegion({ children, label, viewportRef, className, ground }: {
  children: ReactNode; label: string; viewportRef?: Ref<HTMLDivElement>;
  className?: string; ground?: boolean;
}) {
  const fade = useScrollFade();
  return <div className="relative min-h-0 min-w-0 flex-1">
    <div ref={viewportRef} role="region" aria-label={label} tabIndex={0} data-slot="layout-scroll"
      className={cx("h-full overflow-y-auto overscroll-contain [scrollbar-width:thin] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-border-focus-ring", className)}
      onScroll={fade.onScroll}>
      {children}
    </div>
    <ScrollFade progress={fade.progress} surfaceClassName={ground ? "from-background-full" : undefined} />
  </div>;
}

/** Share the same title scale and wrapping behavior in the workspace and its pages. */
export function PageHeading({ id, children }: { id?: string; children: ReactNode }) {
  return <h1 id={id} data-slot="page-heading"
    className="min-w-0 wrap-anywhere text-title-2-medium text-text-primary">{children}</h1>;
}

export interface PageContainerProps {
  title: string;
  /** Optional count or status beside the title, outside the accessible heading. */
  titleExtra?: ReactNode;
  toolbar?: ReactNode;
  children: ReactNode;
  /** Use panels when the content owns its own scroll regions. */
  scroll?: "content" | "panels";
  className?: string;
}

export function PageContainer({ title, titleExtra, toolbar, children, scroll = "content", className }: PageContainerProps) {
  const heading = useId();
  return <section aria-labelledby={heading} data-slot="page-container" className={cx(
    dashboardStack, "mx-auto h-full min-h-0 max-w-[var(--fq-content-max,1300px)]", className)}>
    <header data-slot="page-header" className="flex min-w-0 shrink-0 flex-wrap items-center justify-between gap-2 px-1">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <PageHeading id={heading}>{title}</PageHeading>
        {titleExtra}
      </div>
      {toolbar && <div data-slot="page-actions" className="flex min-w-0 max-w-full flex-wrap items-center gap-2 empty:hidden">{toolbar}</div>}
    </header>
    {scroll === "content" ? <ScrollRegion label={title} ground>{children}</ScrollRegion> :
      <div className="min-h-0 min-w-0 flex-1">{children}</div>}
  </section>;
}
