"use client";

import { useState } from "react";
import { Input } from "@/components/base/input/input";
import { Tag, TagGroup } from "@/components/base/tag-group/tag-group";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { addTags } from "./model";

export interface TagInputProps {
  label: string;
  value: string[];
  onChange: (tags: string[]) => void;
  max?: number;
  isDisabled?: boolean;
}

export function TagInput({ label, value, onChange, max, isDisabled }: TagInputProps) {
  const t = useTranslate();
  const [draft, setDraft] = useState("");
  const [issue, show] = useState("");
  function commit(text: string) {
    if (!text.trim() || isDisabled) return;
    const { next, duplicate, overflow } = addTags(value, text, max);
    if (next.length !== value.length) onChange(next);
    show(overflow ? "Tag limit reached." : duplicate ? "Duplicate tags skipped." : "");
    setDraft("");
  }
  return <div className="grid min-w-0 grid-cols-1 gap-2" data-slot="tag-input">
    <div onPasteCapture={event => {
      if (isDisabled) return;
      const paste = event.clipboardData.getData("text/plain");
      if (!paste) return;
      event.preventDefault();
      const input = event.target as HTMLInputElement;
      commit(draft.slice(0, input.selectionStart ?? draft.length) + paste + draft.slice(input.selectionEnd ?? draft.length));
    }} onKeyDownCapture={event => {
      if (event.nativeEvent.isComposing || isDisabled) return;
      if (["Enter", ",", "，", ";", "；"].includes(event.key)) {
        event.preventDefault();
        commit(draft);
      } else if (event.key === "Backspace" && !draft && value.length) {
        event.preventDefault();
        show("");
        onChange(value.slice(0, -1));
      }
    }}>
      <Input label={label} value={draft} isDisabled={isDisabled} placeholder={t("Enter or paste tags")}
        onChange={text => { setDraft(text); show(""); }} onBlur={() => commit(draft)}
        isInvalid={!!issue} errorMessage={t(issue)} hint={t("Press Enter or separate tags with commas.")} />
    </div>
    {!!value.length && <TagGroup aria-label={label} size="small" className="min-w-0 [&>div]:max-w-full"
      onRemove={isDisabled ? undefined : keys => { show(""); onChange(value.filter(tag => !keys.has(tag))); }}>
      {value.map(tag => <Tag key={tag} id={tag}>{tag}</Tag>)}
    </TagGroup>}
  </div>;
}
