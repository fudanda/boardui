"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { RiBracesLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { ScrollFade, SCROLL_FADE_DISTANCE } from "@/components/foundations/scroll-fade/scroll-fade";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import type { mountCode } from "./engine";

export type CodeLanguage = "json" | "javascript" | "sql";
export interface CodeEditorProps {
  label: string;
  language?: CodeLanguage;
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
}

export function CodeEditor({ label, language = "json", value, onChange, readOnly = false }: CodeEditorProps) {
  const t = useTranslate();
  const container = useRef<HTMLDivElement>(null);
  const editor = useRef<ReturnType<typeof mountCode> | null>(null);
  const latest = useRef({ value, onChange });
  const [failed, fail] = useState(false);
  const [top, scroll] = useState(0);
  useEffect(() => {
    latest.current = { value, onChange };
    editor.current?.sync(value);
  }, [value, onChange]);
  useEffect(() => {
    let active = true;
    fail(false);
    scroll(0);
    import("./engine").then(({ mountCode }) => {
      if (!active || !container.current) return;
      editor.current = mountCode(container.current, latest.current.value, language, label, readOnly,
        text => latest.current.onChange(text), scroll);
    }).catch(() => { if (active) fail(true); });
    return () => { active = false; editor.current?.destroy(); editor.current = null; };
  }, [language, label, readOnly]);
  const pretty = useMemo(() => {
    if (language !== "json") return;
    try { return JSON.stringify(JSON.parse(value), null, 2); } catch { return null; }
  }, [language, value]);

  return <section data-slot="code-editor" aria-label={label} className="grid min-w-0 grid-cols-1 gap-2">
    <div className="flex flex-wrap items-center gap-2">
      <span className="me-auto wrap-anywhere text-body-medium text-text-primary">{label}</span>
      <span className="text-caption-1-medium text-text-secondary">{language.toUpperCase()}</span>
      {language === "json" && !readOnly && <Button size="small" variant="secondary" leadingIcon={RiBracesLine}
        disabled={!pretty || pretty === value} onClick={() => pretty && onChange(pretty)}>{t("Format JSON")}</Button>}
    </div>
    <div className="relative min-w-0 overflow-hidden rounded-xl border border-border-button-default focus-within:ring-2 focus-within:ring-border-focus-ring">
      <div dir="ltr" className="min-h-48 text-body-2-regular [&_.cm-scroller]:max-h-96" ref={container} />
      <ScrollFade progress={Math.min(1, top / SCROLL_FADE_DISTANCE)} />
    </div>
    {failed || pretty === null ? <p className="text-body-2-regular text-text-error-primary" role="alert">
      {failed ? t("Could not load the code editor.") : t("Invalid JSON. Check the syntax before saving.")}</p> : null}
  </section>;
}
