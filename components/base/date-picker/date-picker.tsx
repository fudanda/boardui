"use client";

import { useBoardMotion } from "@/components/foundations/appearance/motion";

import { useTemplateCopy, useTranslate } from "@/components/foundations/template-copy/template-copy";

import { useEffect, useId, useRef, useState } from "react";
import type { RefObject } from "react";
import { Calendar, Dialog, Popover, useLocale } from "react-aria-components";
import type { CalendarDate } from "@internationalized/date";
import { RiCalendarLine } from "@remixicon/react";
import { AnimatePresence, motion } from "motion/react";
import { Label } from "@/components/base/input/label";
import { Button } from "@/components/base/buttons/button";
import {
  DateChipInput,
  DateScrollArea,
  MonthPanel,
  formatTriggerDate,
  pickerPopoverClassName,
  useCompactCalendar,
  triggerButtonClassName,
} from "@/components/base/date-picker/shared";
import { cx } from "@/utils/cx";
import { useDismissOnOutsidePress } from "@/utils/use-dismiss-on-outside-press";

/**
 * Figma source: Board UI → "Calendar_single" (node 3879:6708).
 *
 * A single-date picker: trigger button opens a popover with one month
 * (react-aria's plain `Calendar`, so both nav chevrons are fully functional —
 * unlike `DateRangePicker`'s dual view, there's only one month to navigate)
 * and a footer with an editable "DD/MM/YYYY" chip plus Cancel/Apply. No
 * quick-select sidebar in this Figma frame.
 *
 * Reuses the exact chevrons, day-cell rendering, month-panel chrome, editable
 * date chip, and trigger/popover surfaces built for `DateRangePicker` — see
 * `./shared`. A plain `Calendar`'s `CalendarCellRenderProps` always reports
 * `isSelectionStart === isSelectionEnd === isSelected` for the one chosen
 * day, so the shared `DayCell` renders it as a single fully-rounded pill
 * with no connecting range background, matching Figma without any
 * single-vs-range branching in the cell itself.
 *
 * Standalone `Popover` + `triggerRef` (like `MeetingScheduler`), not
 * `DialogTrigger`, so an external trigger can be swapped in: pass
 * `triggerRef`/`isOpen`/`onOpenChange` to anchor the popover to your own
 * element (e.g. the calendar template's month-switcher label) instead of
 * DatePicker's own button, which is hidden in that case.
 */

export interface DatePickerProps {
  value?: CalendarDate | null;
  defaultValue?: CalendarDate | null;
  onChange?: (value: CalendarDate | null) => void;
  /** The earliest and latest day that can be picked. Days outside the
   *  range are disabled, and Apply stays off for one typed into the chip. */
  minValue?: CalendarDate;
  maxValue?: CalendarDate;
  isDisabled?: boolean;
  className?: string;
  /** Visible field label above the date button. */
  label?: string;
  /** Align the date button with a full-width form control. */
  fullWidth?: boolean;
  "aria-label"?: string;
  /** Anchor the popover to an external element instead of DatePicker's own
   *  trigger button (which is hidden when this is provided). Pair with
   *  `isOpen`/`onOpenChange` for full external control. */
  triggerRef?: RefObject<HTMLElement | null>;
  isOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
}

export function DatePicker({
  value,
  defaultValue = null,
  onChange,
  minValue,
  maxValue,
  isDisabled,
  className,
  label,
  fullWidth = false,
  "aria-label": ariaLabel = label ?? "Date",
  triggerRef: externalTriggerRef,
  isOpen: controlledIsOpen,
  onOpenChange: controlledOnOpenChange,
}: DatePickerProps) {
  const localize = useTemplateCopy();
  const t = useTranslate();
  const reduceMotion = useBoardMotion();
  const { locale } = useLocale();
  const compact = useCompactCalendar();
  const id = useId();
  const ownTriggerRef = useRef<HTMLButtonElement>(null);
  const triggerRef = externalTriggerRef ?? ownTriggerRef;
  const isExternal = externalTriggerRef !== undefined;
  const popoverRef = useRef<HTMLElement>(null);

  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = isExternal ? (controlledIsOpen ?? false) : internalOpen;
  const setIsOpen = isExternal ? (controlledOnOpenChange ?? (() => {})) : setInternalOpen;

  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState<CalendarDate | null>(defaultValue);
  const committedValue = isControlled ? (value ?? null) : internalValue;

  const [pendingValue, setPendingValue] = useState<CalendarDate | null>(committedValue);
  // React Aria's `Calendar` keeps its own internal `visibleRange` state for
  // as long as it stays mounted (Popover keeps its content mounted between
  // opens for the exit animation), so it never re-derives the visible month
  // from a later `value` change on its own. Bumping this on every open and
  // keying `Calendar` on it forces a fresh mount showing the right month —
  // needed for the external-trigger case, where `value` can jump (e.g. the
  // calendar template's month switcher) between one open and the next.
  const [openKey, setOpenKey] = useState(0);

  // Re-sync the calendar's displayed month/selection to the current
  // committed value every time the popover opens — not just when DatePicker's
  // own trigger toggles it, but also when `isOpen` is flipped true by an
  // external trigger (`triggerRef`), which never runs `openChange` below.
  useEffect(() => {
    if (isOpen) {
      setPendingValue(committedValue);
      setOpenKey((k) => k + 1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- resync on the open transition only, not every committedValue change
  }, [isOpen]);

  const outOfRange =
    pendingValue !== null &&
    ((minValue !== undefined && pendingValue.compare(minValue) < 0) ||
      (maxValue !== undefined && pendingValue.compare(maxValue) > 0));

  const commit = (next: CalendarDate | null) => {
    if (!isControlled) setInternalValue(next);
    onChange?.(next);
    setIsOpen(false);
  };

  const openChange = (open: boolean) => {
    setIsOpen(open);
  };

  useDismissOnOutsidePress(isOpen && !compact, () => setIsOpen(false), [triggerRef, popoverRef]);

  const trigger = (
    <button data-slot="date-trigger" id={label ? id : undefined}
      aria-label={ariaLabel === "Date" ? undefined : ariaLabel}
      aria-haspopup="dialog"
      aria-expanded={isOpen}
      ref={ownTriggerRef}
      type="button"
      disabled={isDisabled}
      onClick={() => openChange(!isOpen)}
      className={cx(triggerButtonClassName, "min-w-0 max-w-full shrink",
        fullWidth && "h-(--fanoquench-ui-control-height-md) w-full justify-start py-0", className)}
    >
      <RiCalendarLine className="size-5 shrink-0 text-foreground-icon-primary" aria-hidden />
      <span className="truncate px-1 text-body-medium text-text-primary">
        {committedValue ? formatTriggerDate(committedValue, locale) : t("Select date")}
      </span>
    </button>
  );

  return localize((
    <>
      {!isExternal && (label ? <div data-slot="date-field" className={cx("flex min-w-0 flex-col items-start gap-1", fullWidth && "w-full")}>
        <Label htmlFor={id}>{label}</Label>
        {trigger}
      </div> : trigger)}
      <Popover data-slot="date-content"
        ref={popoverRef}
        triggerRef={triggerRef}
        isOpen={isOpen}
        onOpenChange={openChange}
        offset={4}
        placement="bottom end"
        isNonModal={!compact}
        className={pickerPopoverClassName(compact)}
      >
        <DateScrollArea>
          <Dialog aria-label={ariaLabel} className="outline-none">
            <Calendar
              key={openKey}
              aria-label={ariaLabel}
              value={pendingValue}
              onChange={setPendingValue}
              minValue={minValue}
              maxValue={maxValue}
            >
              <div className="flex flex-col pt-2 pe-2 pb-3 ps-2">
                <MonthPanel offset={0} showPrev showNext compact={compact} />
                <div className={cx("flex flex-wrap items-center justify-between gap-y-2 pt-3", compact ? "px-1" : "px-4")}>
                  <div>
                    <AnimatePresence>
                      {pendingValue && (
                        <motion.div
                          key="date-summary"
                          initial={{ opacity: 0, y: -12 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -12 }}
                          transition={{ duration: reduceMotion ? 0 : 0.25, ease: [0.34, 1.2, 0.64, 1] }}
                        >
                          <DateChipInput date={pendingValue} label={t("Date")} onCommit={setPendingValue} />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <div className="ms-auto flex flex-wrap items-center gap-2.5">
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setPendingValue(committedValue);
                        setIsOpen(false);
                      }}
                    >
                      {t("Cancel")}
                    </Button>
                    <Button onClick={() => commit(pendingValue)} disabled={!pendingValue || outOfRange}>
                      {t("Apply")}
                    </Button>
                  </div>
                </div>
              </div>
            </Calendar>
          </Dialog>
        </DateScrollArea>
      </Popover>
    </>
  ));
}
