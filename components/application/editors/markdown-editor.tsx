"use client";

import { lazy, Suspense, useRef } from "react";
import { RiBold, RiCodeLine, RiH2, RiItalic, RiListUnordered } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Textarea } from "@/components/base/textarea/textarea";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

export interface MarkdownEditorProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
}

const Markdown = lazy(() => import("react-markdown"));

const marks = [
  ["Heading", RiH2, "## ", ""], ["Bold", RiBold, "**", "**"], ["Italic", RiItalic, "*", "*"],
  ["List", RiListUnordered, "- ", ""], ["Inline code", RiCodeLine, "`", "`"],
] as const;

export function MarkdownEditor({ label, value, onChange, readOnly }: MarkdownEditorProps) {
  const t = useTranslate();
  const ref = useRef<HTMLTextAreaElement>(null);
  function format(open: string, close: string) {
    const input = ref.current;
    if (!input) return;
    const start = input.selectionStart, end = input.selectionEnd;
    const prefix = !close && start && value[start - 1] !== "\n" ? "\n" + open : open;
    const content = value.slice(start, end) || t("Text");
    onChange(value.slice(0, start) + prefix + content + close + value.slice(end));
    requestAnimationFrame(() => {
      if (ref.current !== input) return;
      input.focus();
      input.setSelectionRange(start + prefix.length, start + prefix.length + content.length);
    });
  }

  return <section data-slot="markdown-editor" aria-label={label} className="@container grid min-w-0 grid-cols-1 gap-3">
    <div className="flex flex-wrap items-center gap-1">
      <span className="me-auto text-body-medium text-text-primary">{label}</span>
      {!readOnly && marks.map(([name, Icon, prefix, suffix]) =>
        <Button key={name} variant="ghost" size="small" iconOnly leadingIcon={Icon} aria-label={t(name)} title={t(name)}
          onClick={() => format(prefix, suffix)} />)}
    </div>
    <div className="grid min-w-0 grid-cols-1 gap-3 @2xl:grid-cols-2">
      <Textarea aria-label={label} ref={ref} rows={9} autoResize maxRows={30} isReadOnly={readOnly}
        value={value} onChange={onChange} fieldClassName="font-mono" />
      <article aria-label={t("Preview")} className="min-w-0 space-y-2 rounded-xl bg-background-secondary-default p-4 wrap-anywhere text-body-regular text-text-primary [&_h1]:text-headline-medium [&_h2]:text-headline-medium [&_h3]:text-body-medium [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:ps-5 [&_ol]:ps-5 [&_a]:text-accent-600 [&_a]:underline [&_pre]:whitespace-pre-wrap [&_code]:rounded-md [&_code]:bg-background-tertiary-default [&_code]:px-1 [&_blockquote]:border-s-2 [&_blockquote]:ps-3">
        <Suspense fallback={<span role="status">{t("Loading")}</span>}>
          <Markdown skipHtml components={{
          img: ({ alt }) => <span>{alt}</span>,
          a: ({ href, children }) => <a href={href || undefined} rel="noreferrer" target="_blank">{children}</a>,
          }}>{value}</Markdown>
        </Suspense>
      </article>
    </div>
  </section>;
}
