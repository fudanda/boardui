"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { useState } from "react";
import { Button } from "@/components/base/buttons/button";
import styles from "./advanced.module.css";

export function useInspect() {
  const [hover, setHover] = useState<number>();
  const [focus, setFocus] = useState<number>();
  const [pinned, pin] = useState<number>();
  const active = hover ?? focus ?? pinned;
  function pointer(index: number) {
    return {
      // Closing a menu can expose a mark under a stationary pointer.
      onPointerMove: (e: React.PointerEvent) => {
        if (e.pointerType !== "touch" && (e.movementX || e.movementY)) setHover(index);
      },
      onPointerLeave: () => setHover(undefined),
      onClick: () => pin(old => old === index ? undefined : index),
    };
  }
  function control(index: number) {
    return {
      ...pointer(index),
      "aria-pressed": pinned === index,
      onFocus: () => setFocus(index),
      onBlur: () => setFocus(undefined),
      onKeyDown: (e: React.KeyboardEvent) => {
        if (e.key === "Escape") { setHover(undefined); setFocus(undefined); pin(undefined); }
      },
    };
  }
  function select(index: number) {
    setHover(undefined);
    setFocus(undefined);
    pin(index < 0 ? undefined : index);
  }
  return { active, pointer, control, select };
}

export function KeyRow({ label, color, value, index, inspect }: {
  label: string; color: string; value: string; index: number; inspect: ReturnType<typeof useInspect>;
}) {
  const t = useTranslate();
  return <Button variant="ghost" size="small" className={styles.key} data-active={inspect.active === index || undefined}
    {...inspect.control(index)}>
    <span className="size-2 shrink-0 rounded-full" style={{ background: color }} />
    <span className="min-w-0 text-start wrap-anywhere">{t(label)}</span>
    <span className="ms-auto text-end text-body-2-regular text-text-secondary tabular-nums">{value}</span>
  </Button>;
}

// Angles in degrees, increasing clockwise. Null leaves the base track visible.
export function Arc({ r, width, portion, color, start = -90, sweep = 360, dim, events }: {
  r: number; width: number; portion: number | null; color: string; start?: number; sweep?: number;
  dim?: boolean; events?: ReturnType<ReturnType<typeof useInspect>["pointer"]>;
}) {
  const span = sweep / 360;
  return <g transform={"rotate(" + start + " 100 100)"} fill="none" strokeWidth={width} strokeLinecap="round"
    opacity={dim ? .35 : 1} className={styles.mark} {...events}>
    <circle cx="100" cy="100" r={r} pathLength="1" stroke="var(--color-chart-track)" strokeDasharray={span + " 1"} />
    {portion !== null && portion > 0 && <circle cx="100" cy="100" r={r} pathLength="1" stroke={color}
      strokeDasharray={Math.min(portion, 1) * span + " 1"} />}
  </g>;
}

export function Dot({ label, color }: { label: string; color: string }) {
  const t = useTranslate();
  return <span className="inline-flex items-center gap-1.5 text-body-2-regular text-text-secondary">
    <span className="size-2 rounded-full" style={{ background: color }} />{t(label)}
  </span>;
}
