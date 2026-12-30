"use client";

import { cloneElement, createContext, isValidElement, useContext, useMemo, type ReactNode } from "react";

export type TemplateCopyTranslator = (text: string) => string;
type CopySettings = { translate: TemplateCopyTranslator; render?: <T>(node: T) => T };
const CopyContext = createContext<CopySettings | null>(null);
const identity = (text: string) => text;

/** Translate only a display label, without changing the underlying collection value. */
export function useTranslate() {
  return useContext(CopyContext)?.translate ?? identity;
}

const MenuContext = createContext<ReactNode>(null);

/** Optional application language control shared by template account menus. */
export function TemplateMenuProvider({ languageSelector, children }: { languageSelector?: ReactNode; children: ReactNode }) {
  return <MenuContext.Provider value={languageSelector ?? null}>{children}</MenuContext.Provider>;
}

export function useTemplateLanguageSelector() {
  return useContext(MenuContext);
}

/** Optional application copy for templates. Without a provider, source copy is unchanged. */
export function TemplateCopyProvider({ translate, render, children }: CopySettings & { children: ReactNode }) {
  const settings = useMemo(() => ({ translate, render }), [translate, render]);
  return <CopyContext.Provider value={settings}>{children}</CopyContext.Provider>;
}

// Only display copy is translated. IDs, form values, data keys, URLs, styles,
// event handlers and application state retain their original values.
const textProps = new Set([
  "children", "title", "subtitle", "description", "label", "textValue", "placeholder", "alt",
  "aria-label", "aria-description", "aria-valuetext", "hint", "closeLabel", "metricLabel", "emptyMessage", "caption", "heading", "content", "renderValue",
]);
const dataProps = new Set(["items", "options", "tabs", "columns", "series", "ranges", "groups", "stats", "data", "nodes", "bar", "line"]);
const dataText = new Set(["label", "title", "description", "subtitle", "header", "role", "joined", "badge"]);
const renderProps = new Set(["renderEmptyState", "children", "cell", "header", "formatter", "tickFormatter", "labelFormatter", "renderItem", "node", "link", "tick", "label", "content", "renderValue"]);

/** Translate rendered copy while preserving React nodes, collection IDs and callbacks. */
export function translateTemplateCopy<T>(value: T, translate: TemplateCopyTranslator): T {
  function visit(value: unknown, data = false): unknown {
    if (typeof value === "string") return data ? value : translate(value);
    if (Array.isArray(value)) {
      const result = value.map(item => visit(item, data));
      return result.every((item, index) => item === value[index]) ? value : result;
    }
    if (isValidElement<Record<string, unknown>>(value)) {
      if (value.props.translate === "no" || (typeof value.type === "string" &&
        ["pre", "code", "kbd", "script", "style", "textarea"].includes(value.type))) return value;
      const updates: Record<string, unknown> = {};
      for (const [key, original] of Object.entries(value.props)) {
        if (textProps.has(key)) updates[key] = renderProps.has(key) && typeof original === "function"
          ? (...args: unknown[]) => visit(original(...args)) : visit(original);
        else if (dataProps.has(key)) updates[key] = visit(original, true);
        else if (renderProps.has(key) && typeof original === "function") updates[key] = (...args: unknown[]) => visit(original(...args));
      }
      if (!Object.entries(updates).some(([key, result]) => result !== value.props[key])) return value;
      const children = updates.children;
      // React freezes static JSX siblings in development. Pass translated siblings
      // as separate arguments so React validates the clones as static children too.
      if (Array.isArray(children) && children.length > 1 && children !== value.props.children &&
          Object.isFrozen(value.props.children)) {
        const clone = cloneElement(value, updates, ...children);
        // A nested template can translate the same static group a second time.
        Object.freeze(clone.props.children);
        return clone;
      }
      return cloneElement(value, updates);
    }
    if (data && value && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype) {
      const result: Record<string, unknown> = { ...value };
      for (const [key, original] of Object.entries(result)) {
        if (renderProps.has(key) && typeof original === "function") result[key] = (...args: unknown[]) => visit(original(...args));
        else if (dataText.has(key)) result[key] = visit(original);
        else if (original && typeof original === "object") result[key] = visit(original, true);
      }
      return Object.entries(result).some(([key, item]) => item !== (value as Record<string, unknown>)[key]) ? result : value;
    }
    return value;
  }
  return visit(value) as T;
}

/** Apply to a template component's returned JSX; copy updates through React, including portals. */
export function useTemplateCopy() {
  const settings = useContext(CopyContext);
  return useMemo(() => <T,>(node: T): T => settings?.render ? settings.render(node) : settings ? translateTemplateCopy(node, settings.translate) : node, [settings]);
}
