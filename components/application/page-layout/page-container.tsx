"use client";

import { type ReactNode, type Ref, useId } from "react";
import { ScrollFade, useScrollFade } from "@/components/foundations/scroll-fade/scroll-fade";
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

export interface PageContainerProps {
  title: string;
  toolbar?: ReactNode;
  children: ReactNode;
  /** Use panels when the content owns its own scroll regions. */
  scroll?: "content" | "panels";
  className?: string;
}

export function PageContainer({ title, toolbar, children, scroll = "content", className }: PageContainerProps) {
  const heading = useId();
  return <section aria-labelledby={heading} data-slot="page-container" className={cx(
    "mx-auto flex h-full w-full min-w-0 max-w-[1300px] flex-col gap-3", className)}>
    <header className="flex flex-wrap items-center justify-between gap-2 px-1">
      <h1 id={heading} className="min-w-0 wrap-anywhere text-title-2-medium text-text-primary">{title}</h1>
      {toolbar && <div className="flex min-w-0 flex-wrap items-center gap-2">{toolbar}</div>}
    </header>
    {scroll === "content" ? <ScrollRegion label={title} ground>{children}</ScrollRegion> :
      <div className="min-h-0 min-w-0 flex-1">{children}</div>}
  </section>;
}
