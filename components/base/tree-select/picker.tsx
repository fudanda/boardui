"use client";

import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { RiArrowDownSLine, RiCloseLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Popover, PopoverTrigger } from "@/components/base/popover/popover";
import { SearchField } from "@/components/base/search-field/search-field";
import { ScrollFade, useScrollFade } from "@/components/foundations/scroll-fade/scroll-fade";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { cx } from "@/utils/cx";

export type PickerProps = {
  label: string;
  placeholder?: string;
  isDisabled?: boolean;
  isReadOnly?: boolean;
  allowClear?: boolean;
};

type PickerState = { query: string; close: () => void };

export function Picker({ label, placeholder, isDisabled, isReadOnly, allowClear = true, display, clear,
  toolbar, children }: PickerProps & {
  display?: ReactNode;
  clear?: () => void;
  toolbar?: ReactNode;
  children: (state: PickerState) => ReactNode;
}) {
  const t = useTranslate();
  const [open, toggle] = useState(false);
  const [query, search] = useState("");
  const id = useId();
  const fade = useScrollFade();
  const options = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (options.current) options.current.scrollTop = 0;
    fade.reset();
  }, [query, fade.reset]);
  function change(next: boolean) {
    toggle(next);
    if (next) { search(""); fade.reset(); }
  }
  return <div data-slot="picker" className="grid min-w-0 grid-cols-1 gap-1">
    <span id={id} className="text-body-medium text-text-primary">{label}</span>
    <div className="flex min-w-0 items-center gap-1">
      <PopoverTrigger isOpen={open} onOpenChange={change}>
        <Button variant="secondary" disabled={isDisabled || isReadOnly}
          aria-labelledby={id + " " + id + "-current"} trailingIcon={RiArrowDownSLine}
          className="min-w-0 flex-1 justify-between text-start [&_[data-slot=button-label]]:min-w-0">
          <span id={id + "-current"} className={cx("flex min-w-0 items-center gap-2 truncate", !display && "text-text-placeholder")}>
            {display ?? placeholder ?? t("Select an option")}
          </span>
        </Button>
        <Popover placement="bottom start" aria-label={label} className="w-96 overflow-hidden" dialogClassName="max-h-[min(25rem,55dvh)] gap-2 p-2">
          <SearchField shape="rounded" autoFocus placeholder={t("Search")} aria-label={t("Search") + " · " + label}
            className="shrink-0" value={query} onChange={search} clearLabel={t("Clear search")} />
          {toolbar}
          <div className="relative flex min-h-0 flex-col">
            <div ref={options} data-slot="picker-options" className="min-h-0 overflow-y-auto overscroll-contain [scrollbar-width:thin]"
              onScroll={fade.onScroll}>
              {children({ query, close: () => change(false) })}
            </div>
            <ScrollFade progress={fade.progress} />
          </div>
        </Popover>
      </PopoverTrigger>
      {clear && allowClear && !isReadOnly && <Button iconOnly leadingIcon={RiCloseLine} size="small" variant="ghost"
        aria-label={t("Clear") + " · " + label} disabled={isDisabled} onClick={clear} />}
    </div>
  </div>;
}
