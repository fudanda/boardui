export interface PaneLayout {
  width: number;
  position: "start" | "end";
  collapsed: boolean;
}

export function readLayout(raw: string | null, defaults: PaneLayout): PaneLayout {
  try {
    const value = raw && JSON.parse(raw);
    return {
      width: Number.isFinite(value?.width) && value.width > 0 ? value.width : defaults.width,
      position: value?.position === "start" || value?.position === "end" ? value.position : defaults.position,
      collapsed: typeof value?.collapsed === "boolean" ? value.collapsed : defaults.collapsed,
    };
  } catch {
    return defaults;
  }
}

export const dividerWidth = 16;

// Keep the preferred size separate from a temporary constraint imposed by the parent.
export function paneBounds(container: number, width: number, min: number, max: number, otherMin: number) {
  const lower = Math.max(1, Math.round(min));
  const available = Math.floor(container - Math.max(1, otherMin) - dividerWidth);
  const upper = Math.max(lower, Math.min(Math.round(max), available));
  return {
    compact: available < lower,
    min: lower,
    max: upper,
    width: Math.min(upper, Math.max(lower, Number.isFinite(width) ? Math.round(width) : lower)),
  };
}

export function resizeSign(position: PaneLayout["position"], direction: "ltr" | "rtl") {
  return (position === "start") === (direction === "ltr") ? 1 : -1;
}

export function currentSection(tops: number[], scrollTop: number) {
  for (let index = tops.length - 1; index > 0; index--) {
    if (tops[index] <= scrollTop + 1) return index;
  }
  return 0;
}
