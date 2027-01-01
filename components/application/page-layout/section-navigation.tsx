"use client";

import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/base/buttons/button";
import { Select, SelectItem } from "@/components/base/select/select";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { cx } from "@/utils/cx";
import { currentSection } from "./model";
import { ScrollRegion } from "./page-container";

export interface SectionNavigationProps {
  label?: string;
  /** Stable keys, translated labels and section contents in reading order. */
  sections: readonly { id: string; label: string; content: ReactNode; hideHeading?: boolean }[];
  /** Called for both manual navigation and changes while scrolling. */
  onActiveChange?: (id: string) => void;
}

export function SectionNavigation({ sections, label, onActiveChange }: SectionNavigationProps) {
  const t = useTranslate();
  const name = label ?? t("Sections");
  const base = useId();
  const viewport = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(sections[0]?.id);
  const current = sections.some(s => s.id === active) ? active : sections[0]?.id;
  function jump(id: string) {
    const body = viewport.current;
    const index = sections.findIndex(s => s.id === id);
    if (!body || index < 0) return;
    const section = body.children[index] as HTMLElement;
    body.scrollTo({ top: section.offsetTop });
  }
  useLayoutEffect(() => {
    const body = viewport.current;
    if (!body) return;
    let last = current;
    let tops: number[] = [];
    const sync = () => {
      const id = sections[currentSection(tops, body.scrollTop)]?.id;
      if (!id || id === last) return;
      last = id;
      setActive(id);
      onActiveChange?.(id);
    };
    const measure = () => {
      if (!body.clientHeight) return;
      tops = Array.from(body.children, child => (child as HTMLElement).offsetTop);
      sync();
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(body);
    for (const section of body.children) observer.observe(section);
    body.addEventListener("scroll", sync);
    return () => {
      body.removeEventListener("scroll", sync);
      observer.disconnect();
    };
  }, [sections, current, onActiveChange]);

  return <div data-slot="section-navigation" className="@container/sections flex h-full min-w-0 flex-col">
    <nav aria-label={name} className="border-b border-separator-border px-3 py-2">
      <div className="hidden flex-wrap gap-1 @md/sections:flex">
        {sections.map(({ id, label }, i) => <Button key={id} variant="ghost" size="small" onClick={() => jump(id)}
          aria-current={id === current ? "location" : undefined} aria-controls={base + "-" + i}
          className={cx("max-w-full [&_[data-slot=button-label]]:truncate", id === current ?
            "bg-[var(--fanoquench-ui-selected-bg,var(--color-tab-count-selected-background))] text-(--fanoquench-ui-emphasis)" :
            "bg-transparent text-text-secondary hover:bg-background-secondary-hover")}>{label}</Button>)}
      </div>
      <div className="@md/sections:hidden">
        <Select size="sm" aria-label={name} selectedKey={current ?? null} onSelectionChange={id => id != null && jump(String(id))}>
          {sections.map(({ id, label }) => <SelectItem key={id} id={id}>{label}</SelectItem>)}
        </Select>
      </div>
    </nav>
    <ScrollRegion viewportRef={viewport} label={name} className="relative">
      {sections.map(({ id, label, content, hideHeading }, i) => (
        <section key={id} id={base + "-" + i} aria-label={label} className="min-w-0 p-[min(1rem,var(--fq-page-gap,1rem))] last:min-h-full">
          {!hideHeading && <h3 className="mb-3 text-headline-medium text-text-primary">{label}</h3>}
          {content}
        </section>
      ))}
    </ScrollRegion>
  </div>;
}
