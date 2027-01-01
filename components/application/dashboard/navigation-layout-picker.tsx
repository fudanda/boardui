"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";
import { cx } from "@/utils/cx";
import { layouts, type NavLayout } from "./navigation-model";

const labels = {
  vertical: "Left",
  horizontal: "Top",
  mixed: "Mixed",
  double: "Double",
  grouped: "Grouped",
};

function Diagram({ layout }: { layout: NavLayout }) {
  const top = layout === "horizontal" || layout === "mixed";
  return <span aria-hidden className="flex h-9 w-12 max-w-full flex-col gap-0.5 rounded-md border border-border-button-default bg-background-primary-default p-1">
    {top && <span className="h-1 rounded-sm bg-current" />}
    <span className="flex flex-1 gap-0.5">
      {layout === "double" && <span className="w-1 rounded-sm bg-current" />}
      {layout === "grouped" ? <span className="grid w-2 gap-0.5">
        <span className="rounded-sm bg-current" /><span className="rounded-sm bg-current" /><span className="rounded-sm bg-current" />
      </span> : layout !== "horizontal" && <span className="w-2 rounded-sm bg-current" />}
      <span className="flex flex-1 flex-col gap-0.5">
        {!top && <span className="h-1 rounded-sm bg-background-tertiary-default" />}
        <span className="flex-1 rounded-sm bg-background-secondary-default" />
      </span>
    </span>
  </span>;
}

export function NavigationLayoutPicker({ value, onChange, label = "Navigation layout", isDisabled }: { label?: string; value: NavLayout; onChange: (layout: NavLayout) => void; isDisabled?: boolean }) {
  const t = useTranslate();
  // Moving between rows also changes the cell width. Paint the selection on
  // its own button so a translated indicator never extends past the grid.
  return <div data-slot="navigation-layout-picker" className="@container w-full min-w-0">
    <SegmentedControl variant="plain" aria-label={t(label)} selectedKeys={[value]} isDisabled={isDisabled}
      className="grid w-full min-w-0 grid-cols-6 bg-segmented-control-background p-[var(--fanoquench-ui-segment-inset,0.25rem)] @min-[22rem]:grid-cols-5"
      onSelectionChange={keys => {
        const selected = layouts.find(layout => keys.has(layout));
        if (selected) onChange(selected);
      }}>
      {layouts.map(layout => <SegmentedControlItem key={layout} id={layout}
        className={cx("w-full min-w-0 flex-col gap-1 px-1 py-2 @min-[22rem]:col-span-1",
          layout === "grouped" || layout === "double" ? "col-span-3" : "col-span-2",
          layout === value && "bg-segmented-control-selected-background text-(--fanoquench-ui-emphasis) shadow-2xs")}>
        <Diagram layout={layout} />
        <span className="max-w-full truncate text-caption-2-medium sm:text-caption-1-semibold">{t(labels[layout])}</span>
      </SegmentedControlItem>)}
    </SegmentedControl>
  </div>;
}
