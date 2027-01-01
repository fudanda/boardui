"use client";

import { createContext, useContext, useLayoutEffect, useMemo, useState, type ReactNode } from "react";
import {
  defaultAdaptiveSettings, normalizeAdaptiveSettings, resolveAdaptiveLayout, viewportTier,
  type AdaptiveLayout, type AdaptiveSettings,
} from "./adaptive-model";

export * from "./adaptive-model";
export const adaptiveKey = "fanoquench-ui:adaptive:v1";

type Controls = { settings: AdaptiveSettings; change: (next: AdaptiveSettings) => void };
const Settings = createContext<Controls>({ settings: defaultAdaptiveSettings, change: () => {} });
const initial = { width: 1536, height: 900 };
const Layout = createContext(resolveAdaptiveLayout(defaultAdaptiveSettings, initial.width, initial.height));

export function useAdaptiveSettings() { return useContext(Settings); }
export function useAdaptiveLayout(): AdaptiveLayout { return useContext(Layout); }

// React Aria overlays can mount under body. Own only our variables and restore
// the previous values (including host inline overrides) on unmount.
function applyLayout(root: HTMLElement, layout: AdaptiveLayout) {
  const vars = {
    "--fq-sidebar-width": layout.sidebarWidth, "--fq-panel-width": layout.panelWidth,
    "--fq-header-height": layout.headerHeight, "--fq-tabs-height": layout.tabsHeight,
    "--fq-page-gap": layout.pageGap, "--fq-form-gap": layout.formGap,
    "--fq-row-height": layout.rowHeight, "--fq-control-height": layout.controlHeight,
  };
  const attrs = {
    "data-fq-layout": layout.tier, "data-fq-mode": layout.mode,
    "data-fq-height": layout.short ? "short" : "regular",
    "data-fq-overlays": layout.fitOverlays ? "fit" : "default",
    "data-fq-spacing": layout.compactSpacing ? "compact" : "regular",
  };
  const restore: (() => void)[] = [];
  for (const [key, value] of Object.entries(vars)) {
    const before = root.style.getPropertyValue(key);
    const priority = root.style.getPropertyPriority(key);
    root.style.setProperty(key, value + "px");
    restore.push(() => root.style.setProperty(key, before, priority));
  }
  for (const [key, value] of Object.entries(attrs)) {
    const before = root.getAttribute(key);
    root.setAttribute(key, value);
    restore.push(() => before === null ? root.removeAttribute(key) : root.setAttribute(key, before));
  }
  return () => { for (const undo of restore) undo(); };
}

export interface AdaptiveProviderProps {
  children: ReactNode;
  settings?: AdaptiveSettings;
  onChange?: (settings: AdaptiveSettings) => void;
}

export function AdaptiveProvider({ children, settings: controlled, onChange }: AdaptiveProviderProps) {
  const [local, setLocal] = useState(defaultAdaptiveSettings);
  const [viewport, setViewport] = useState(initial);
  const { mode, autoCollapse, compactTables, compactSpacing, fitOverlays } = controlled ?? local;
  const settings = useMemo(() => normalizeAdaptiveSettings({
    mode, autoCollapse, compactTables, compactSpacing, fitOverlays,
  }), [mode, autoCollapse, compactTables, compactSpacing, fitOverlays]);

  useLayoutEffect(() => {
    function measure() {
      const { innerWidth: width, innerHeight: height } = window;
      if (!width || !height) return;
      setViewport(prev => viewportTier(prev.width) === viewportTier(width) &&
        (prev.width < 1024) === (width < 1024) && (prev.height < 760) === (height < 760)
        ? prev : { width, height });
    }
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);
  const layout = useMemo(() => resolveAdaptiveLayout(settings, viewport.width, viewport.height), [settings, viewport]);
  useLayoutEffect(() => {
    const restore = applyLayout(document.documentElement, layout);
    const id = document.querySelector("[data-placement]") && requestAnimationFrame(() => {
      window.dispatchEvent(new Event("resize"));
    });
    return () => {
      if (id !== null) cancelAnimationFrame(id);
      restore();
    };
  }, [layout]);
  const controls: Controls = {
    settings,
    change(next) {
      const safe = normalizeAdaptiveSettings(next);
      if (!controlled) setLocal(safe);
      onChange?.(safe);
    },
  };
  return <Settings.Provider value={controls}><Layout.Provider value={layout}>{children}</Layout.Provider></Settings.Provider>;
}
