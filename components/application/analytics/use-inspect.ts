"use client";

import { useState } from "react";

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
