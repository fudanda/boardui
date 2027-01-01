"use client";

import { useAdaptiveLayout } from "@/components/foundations/appearance/adaptive";
import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useDirection } from "@/components/foundations/direction/direction";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { cx } from "@/utils/cx";
import { dividerWidth, paneBounds, resizeSign, type PaneLayout } from "./model";

export interface SplitPaneProps {
  primary: ReactNode;
  secondary: ReactNode | ((compact: boolean) => ReactNode);
  label?: string;
  /** Preferred width of the primary pane in pixels. */
  width?: number;
  defaultWidth?: number;
  onWidthChange?: (width: number) => void;
  minWidth?: number;
  maxWidth?: number;
  /** Below the combined minimum widths only one pane is visible. */
  secondaryMinWidth?: number;
  position?: PaneLayout["position"];
  collapsed?: boolean;
  compactPane?: "primary" | "secondary";
  onCompactChange?: (compact: boolean) => void;
  className?: string;
}

export function SplitPane({
  primary, secondary, label, width, defaultWidth: preferredWidth, onWidthChange, minWidth = 220, maxWidth = 480,
  secondaryMinWidth = 360, position = "start", collapsed = false, compactPane = "primary", onCompactChange, className,
}: SplitPaneProps) {
  const { panelWidth } = useAdaptiveLayout();
  const defaultWidth = preferredWidth ?? panelWidth;
  const t = useTranslate();
  const root = useRef<HTMLDivElement>(null);
  const primaryId = useId();
  const sign = resizeSign(position, useDirection());
  const drag = useRef<{ pointer: number; start: number; width: number } | null>(null);
  const [size, setSize] = useState(0);
  const [local, setLocal] = useState<number>();
  useLayoutEffect(() => {
    const element = root.current!;
    const measure = () => setSize(element.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const bounds = paneBounds(size, width ?? local ?? defaultWidth, minWidth, maxWidth, secondaryMinWidth);
  const { compact } = bounds;
  const reported = useRef<boolean | undefined>(undefined);
  useLayoutEffect(() => {
    if (!size || !onCompactChange || reported.current === compact) return;
    reported.current = compact;
    onCompactChange(compact);
  }, [size, compact, onCompactChange]);
  const showPrimary = compact ? compactPane === "primary" : !collapsed;
  const showSecondary = !compact || compactPane === "secondary";
  const both = showPrimary && showSecondary;
  function resize(value: number) {
    const next = Math.max(bounds.min, Math.min(bounds.max, Math.round(value)));
    if (next === bounds.width) return;
    if (width === undefined) setLocal(next);
    onWidthChange?.(next);
  }
  return <div data-slot="split-pane" ref={root} data-compact={compact} data-position={position}
    className={cx("flex h-full min-h-0 min-w-0", position === "end" && "flex-row-reverse", className)}>
    <div id={primaryId} data-slot="primary-pane" hidden={!showPrimary}
      className={cx("min-w-0", both ? "shrink-0" : "flex-1")} style={{ width: both ? bounds.width : undefined }}>
      {primary}
    </div>
    {both && <div role="separator" tabIndex={0} aria-controls={primaryId} aria-orientation="vertical"
      aria-label={label ?? t("Resize panels")} aria-valuenow={bounds.width} aria-valuemin={bounds.min} aria-valuemax={bounds.max}
      className="group flex touch-none shrink-0 cursor-col-resize items-center justify-center rounded-md outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
      style={{ width: dividerWidth }}
      onDoubleClick={() => {
        if (width === undefined) setLocal(undefined);
        onWidthChange?.(defaultWidth);
      }}
      onKeyDown={event => {
        const step = (event.shiftKey ? 32 : 8) * sign;
        switch (event.key) {
          case "ArrowLeft": resize(bounds.width - step); break;
          case "ArrowRight": resize(bounds.width + step); break;
          case "Home": resize(bounds.min); break;
          case "End": resize(bounds.max); break;
          default: return;
        }
        event.preventDefault();
        event.stopPropagation();
      }}
      onPointerDown={event => {
        if (event.button !== 0 || !event.isPrimary) return;
        event.preventDefault();
        event.currentTarget.focus({ preventScroll: true });
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { pointer: event.pointerId, start: event.clientX, width: bounds.width };
      }}
      onPointerMove={event => {
        const start = drag.current;
        if (start?.pointer === event.pointerId) resize(start.width + (event.clientX - start.start) * sign);
      }}
      onLostPointerCapture={() => drag.current = null}>
      <span className="h-10 w-1 rounded-full bg-border-button-default group-hover:bg-(--fanoquench-ui-emphasis) group-focus-visible:bg-(--fanoquench-ui-emphasis) group-active:bg-(--fanoquench-ui-emphasis)" />
    </div>}
    <div data-slot="secondary-pane" hidden={!showSecondary} className="min-w-0 flex-1">
      {typeof secondary === "function" ? secondary(compact) : secondary}
    </div>
  </div>;
}
