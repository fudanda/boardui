"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { RiMoreLine } from "@remixicon/react";
import { ActionMenu, type Action } from "@/components/base/buttons/action-menu";
import { Button } from "@/components/base/buttons/button";
import { cx } from "@/utils/cx";
import { visibleActions } from "./model";

export interface OverflowListProps {
  actions: readonly Action[];
  maxVisible?: number;
  label: string;
  className?: string;
}

export function OverflowList({ actions, maxVisible = Infinity, label, className }: OverflowListProps) {
  const samples = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(0);
  useLayoutEffect(() => {
    const strip = samples.current!;
    const nodes = Array.from(strip.children);
    function update() {
      const widths = nodes.map(node => node.getBoundingClientRect().width);
      const more = widths.pop()!;
      setCount(visibleActions(strip.getBoundingClientRect().width, widths, more,
        parseFloat(getComputedStyle(strip).columnGap), maxVisible));
    }
    update();
    const observer = new ResizeObserver(update);
    observer.observe(strip);
    nodes.forEach(item => observer.observe(item));
    return () => observer.disconnect();
  }, [actions, maxVisible]);

  function actionButton(action: Action) {
    return <Button key={action.id} size="small" variant="secondary" className={cx(
      "shrink-0", action.danger && "text-text-error-primary",
    )} title={action.disabledReason} disabled={!!action.disabledReason} onClick={action.run}>{action.label}</Button>;
  }

  return <div role="group" aria-label={label} data-slot="overflow-list" className={cx("relative min-w-0", className)}>
    <div ref={samples} inert aria-hidden className="invisible absolute inset-x-0 top-0 flex h-0 gap-2 overflow-hidden">
      {actions.map(actionButton)}
      <Button size="small" variant="ghost" iconOnly leadingIcon={RiMoreLine} aria-label={label} className="shrink-0" />
    </div>
    <div className="flex items-center gap-2">
      {actions.slice(0, count).map(actionButton)}
      <ActionMenu actions={actions.slice(count)} label={label} />
    </div>
  </div>;
}
