"use client";

import { useLayoutEffect, type ReactNode } from "react";
import { DirectionProvider, useDirection } from "@/components/foundations/direction/direction";
import { TemplateCopyProvider } from "@/components/foundations/template-copy/template-copy";
import { controlLabels } from "./control-labels";

const identity = <T,>(value: T) => value;
function chinese(text: string) {
  if (Object.hasOwn(controlLabels, text)) return controlLabels[text];
  return text.replace(/^(\d+) days? selected$/, "已选 $1 天").replace(/^Go to page (\d+)$/, "转到第 $1 页");
}

function DocumentLocale({ locale, children }: { locale: string; children: ReactNode }) {
  const dir = useDirection();
  useLayoutEffect(() => {
    const root = document.documentElement;
    const lang = root.getAttribute("lang");
    const direction = root.getAttribute("dir");
    root.lang = locale;
    root.dir = dir;
    return () => {
      if (lang === null) root.removeAttribute("lang");
      else root.lang = lang;
      if (direction === null) root.removeAttribute("dir");
      else root.dir = direction;
    };
  }, [locale, dir]);

  return <TemplateCopyProvider translate={/^zh(?:-|$)/i.test(locale) ? chinese : identity} render={identity}>
    {children}
  </TemplateCopyProvider>;
}

export function ControlLocale({ locale, children }: { locale: string; children: ReactNode }) {
  return <DirectionProvider locale={locale}>
    <DocumentLocale locale={locale}>{children}</DocumentLocale>
  </DirectionProvider>;
}
