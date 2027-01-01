"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { ScrollFade, useScrollFade } from "@/components/foundations/scroll-fade/scroll-fade";

export function SelectionList({ label, query, children }: { label: string; query: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { progress, onScroll, reset } = useScrollFade();
  useLayoutEffect(() => {
    if (ref.current) ref.current.scrollTop = 0;
    reset();
  }, [query, reset]);
  return <div className="relative min-w-0">
    <div data-slot="selection-list" ref={ref} tabIndex={0} role="group" aria-label={label} onScroll={onScroll}
      className="max-h-72 min-w-0 overflow-y-auto overscroll-contain rounded-xl p-1 outline-none [scrollbar-width:thin] focus-visible:ring-2 focus-visible:ring-border-focus-ring">
      {children}
    </div>
    <ScrollFade progress={progress} />
  </div>;
}
