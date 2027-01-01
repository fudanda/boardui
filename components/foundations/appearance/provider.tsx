"use client";

import { createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { AdaptiveProvider, adaptiveKey, normalizeAdaptiveSettings, defaultAdaptiveSettings, type AdaptiveSettings } from "./adaptive";
import { presetIds } from "@/styles/presets/presets";
import { MotionConfig } from "motion/react";
import { ControlLocale } from "@/components/foundations/language/control-locale";
import { ACCENT_HUES, ACCENT_SHADES, ACCENT_CHANGE_EVENT, rampFor } from "@/components/application/theme/accent";
import { applyAppearance, captureAppearance } from "./apply";
import { appearanceKey, readAppearance } from "./preferences";
import { registerAppearance, type FanoQuenchUIAppearance } from "./compat";

type Patch = Partial<FanoQuenchUIAppearance>;
type Controls = {
  value: FanoQuenchUIAppearance;
  change: (patch: Patch) => void;
  reset: () => void;
};
const Context = createContext<Controls | null>(null);

export function useOptionalAppearance() {
  return useContext(Context);
}

export function useAppearance() {
  const controls = useOptionalAppearance();
  if (!controls) throw new Error("useAppearance requires FanoQuenchUIProvider");
  return controls;
}

export interface FanoQuenchUIProviderProps {
  children: ReactNode;
  /** Opt into the standalone site's appearance storage. Hosts own persistence by default. */
  persist?: boolean;
  adaptive?: AdaptiveSettings;
  /** BCP 47 locale. Omit when the application already provides its own language boundary. */
  locale?: string;
  value?: Patch;
  defaultValue?: Patch;
  onChange?: (requested: FanoQuenchUIAppearance) => void;
}

const empty = {};
function resolve(data: Patch, host: Patch = empty) {
  return readAppearance(() => JSON.stringify(data), appearanceKey, ACCENT_HUES, presetIds, {}, host).value;
}

export function FanoQuenchUIProvider({ children, value: host = empty, defaultValue = empty, onChange, persist = false, locale, adaptive }: FanoQuenchUIProviderProps) {
  const [value, setValue] = useState(() => resolve(defaultValue, host));
  const [savedAdaptive, setSavedAdaptive] = useState<AdaptiveSettings>();
  const [reduced, setReduced] = useState(false);
  const local = useRef(value);
  const controls = useRef({ host, defaultValue, onChange });
  const active = useRef(value);

  const reposition = useRef<number | undefined>(undefined);

  function commit() {
    const next = resolve(local.current, controls.current.host);
    const root = document.documentElement;
    if (next.preset !== "fanoquench-ui" && getComputedStyle(root).getPropertyValue(`--fanoquench-ui-${next.preset}-ready`).trim() !== "1") {
      next.preset = "fanoquench-ui";
    }
    const dark = matchMedia("(prefers-color-scheme: dark)").matches;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const previous = active.current;
    const wasDark = root.classList.contains("dark");
    if (JSON.stringify(previous) !== JSON.stringify(next)) {
      active.current = next;
      setValue(next);
    }
    setReduced(reduce || next.motion === "reduced");
    applyAppearance(root, next, dark, ACCENT_SHADES, next.accent.kind === "default" ? null : rampFor(next.accent), reduce);
    // Padding and preceding content can move a trigger without changing its
    // content box. Refresh React Aria's position after React commits the layout.
    if ((previous.preset !== next.preset || previous.density !== next.density || previous.fontSize !== next.fontSize ||
      previous.navigationLayout !== next.navigationLayout || previous.navigationCollapsed !== next.navigationCollapsed)
      && root.querySelector("[data-placement]")) {
      if (reposition.current !== undefined) cancelAnimationFrame(reposition.current);
      reposition.current = requestAnimationFrame(() => {
        reposition.current = undefined;
        window.dispatchEvent(new Event("resize"));
      });
    }
    if (wasDark !== root.classList.contains("dark")) {
      window.dispatchEvent(new CustomEvent("fanoquench-ui:theme-change", { detail: wasDark ? "light" : "dark" }));
    }
    if (JSON.stringify(previous.accent) !== JSON.stringify(next.accent)) {
      const selection = next.accent.kind === "default" ? null : next.accent;
      window.dispatchEvent(new CustomEvent(ACCENT_CHANGE_EVENT, { detail: { selection } }));
    }
  }

  function change(patch: Patch) {
    const { host, onChange } = controls.current;
    const requested = resolve({ ...active.current, ...patch });
    const writable = { ...patch };
    for (const field of Object.keys(host) as (keyof Patch)[]) {
      if (host[field] !== undefined) delete writable[field];
    }
    if (Object.keys(writable).length) {
      const next = resolve({ ...local.current, ...writable });
      local.current = next;
      commit();
      if (persist) {
        const ramp = next.accent.kind === "custom" ? rampFor(next.accent) : undefined;
        try { localStorage.setItem(appearanceKey, JSON.stringify({ ...next, ramp })); }
        catch { /* The current tab keeps its in-memory snapshot. */ }
      }
    }
    onChange?.(requested);
  }

  useLayoutEffect(() => {
    const root = document.documentElement;
    const site = window as Window & { restoreFanoQuenchUIAppearance?: () => void };
    const restore = (persist && site.restoreFanoQuenchUIAppearance) || captureAppearance(root, ACCENT_SHADES);
    if (persist) delete site.restoreFanoQuenchUIAppearance;
    const unregister = registerAppearance({ read: () => active.current, change });
    const scheme = matchMedia("(prefers-color-scheme: dark)");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    function reload(event?: StorageEvent) {
      if (event && event.key !== appearanceKey && event.key !== adaptiveKey && event.key !== null) return;
      if (persist) {
        try {
          const stored = localStorage.getItem(adaptiveKey);
          setSavedAdaptive(stored ? normalizeAdaptiveSettings(JSON.parse(stored)) : undefined);
        } catch { setSavedAdaptive(undefined); }
      }
      local.current = readAppearance(k => persist ? localStorage.getItem(k) : null, appearanceKey, ACCENT_HUES, presetIds,
        controls.current.defaultValue).value;
      commit();
    }
    if (persist) window.addEventListener("storage", reload);
    scheme.addEventListener("change", commit);
    motion.addEventListener("change", commit);
    reload();
    return () => {
      window.removeEventListener("storage", reload);
      scheme.removeEventListener("change", commit);
      motion.removeEventListener("change", commit);
      if (reposition.current !== undefined) cancelAnimationFrame(reposition.current);
      unregister();
      restore();
    };
  }, [persist]);

  useLayoutEffect(() => {
    const previous = controls.current.host;
    controls.current = { host, defaultValue, onChange };
    if (previous !== host) commit();
  }, [host, defaultValue, onChange]);

  const effective = adaptive ?? savedAdaptive ?? (value.density === "compact"
    ? { ...defaultAdaptiveSettings, mode: "compact" as const } : defaultAdaptiveSettings);
  function updateAdaptive(next: AdaptiveSettings) {
    if (adaptive) return;
    setSavedAdaptive(next);
    if (persist) {
      try { localStorage.setItem(adaptiveKey, JSON.stringify(next)); }
      catch { /* Private windows may allow in-memory preferences only. */ }
    }
    change({ density: next.mode === "compact" ? "compact" : "comfortable" });
  }
  function reset() {
    updateAdaptive(defaultAdaptiveSettings);
    change(resolve(controls.current.defaultValue));
  }

  return (
    <Context.Provider value={{ value, change, reset }}>
      <AdaptiveProvider settings={effective} onChange={updateAdaptive}>
      <MotionConfig reducedMotion={reduced ? "always" : "user"}>
        {locale ? <ControlLocale locale={locale}>{children}</ControlLocale> : children}
      </MotionConfig>
      </AdaptiveProvider>
    </Context.Provider>
  );
}
