import { basicSetup } from "codemirror";
import { EditorState, Transaction } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags } from "@lezer/highlight";
import { javascript } from "@codemirror/lang-javascript";
import { sql } from "@codemirror/lang-sql";
import { json } from "@codemirror/lang-json";
import type { CodeLanguage } from "./code-editor";

const colors = syntaxHighlighting(HighlightStyle.define([
  { tag: [tags.keyword, tags.bool, tags.null], color: "var(--fanoquench-ui-emphasis)" },
  { tag: [tags.propertyName, tags.function(tags.variableName)], color: "var(--color-text-primary)", fontWeight: "600" },
  { tag: tags.string, color: "color-mix(in srgb, var(--color-chart-1-active) 55%, var(--color-text-primary))" },
  { tag: tags.number, color: "color-mix(in srgb, var(--color-chart-5-active) 55%, var(--color-text-primary))" },
  { tag: tags.comment, color: "var(--color-text-tertiary)", fontStyle: "italic" },
]));

const style = EditorView.theme({
  "&": { color: "var(--color-text-primary)", background: "var(--color-background-primary-default)" },
  ".cm-gutters,.cm-panels,.cm-tooltip": {
    color: "var(--color-text-secondary)", background: "var(--color-background-secondary-default)", border: "none",
  },
  ".cm-activeLine,.cm-activeLineGutter": { background: "var(--color-background-secondary-default)" },
  ".cm-cursor": { borderColor: "var(--color-text-primary)" },
  ".cm-scroller": { lineHeight: "1.75", fontFamily: "var(--font-mono, monospace)" },
  ".cm-content": { minHeight: "12rem", padding: "0.75rem 0" },
  "&.cm-focused": { outline: "none" },
});

export function mountCode(parent: HTMLElement, initial: string, language: CodeLanguage, label: string,
  readOnly: boolean, change: (text: string) => void, scroll: (top: number) => void) {
  let syncing = false;
  const view = new EditorView({
    parent,
    doc: initial,
    extensions: [
      basicSetup, style, colors, EditorView.lineWrapping,
      language === "sql" ? sql() : language === "javascript" ? javascript() : json(),
      EditorState.readOnly.of(readOnly), EditorView.editable.of(!readOnly),
      EditorView.contentAttributes.of({ "aria-label": label, tabindex: "0", "aria-readonly": String(readOnly) }),
      EditorView.updateListener.of(update => {
        if (update.docChanged && !syncing) change(update.state.doc.toString());
      }),
      EditorView.domEventHandlers({ scroll: (_, instance) => scroll(instance.scrollDOM.scrollTop) }),
    ],
  });
  return {
    sync(text: string) {
      if (view.state.doc.toString() === text) return;
      syncing = true;
      try {
        view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: text },
          annotations: Transaction.addToHistory.of(false) });
      } finally { syncing = false; }
    },
    destroy() { view.destroy(); },
  };
}
