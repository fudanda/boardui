"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { useEffect, useRef, useState } from "react";
import { Button as FileButton, FileTrigger } from "react-aria-components";
import { RiAttachment2, RiCloseLine, RiFileTextLine, RiGlobalLine, RiMicLine, RiSendPlaneLine, RiSettings3Line } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Modal, ModalBody, ModalHeader, ModalFooter } from "@/components/base/modal/modal";
import { ProgressCircle } from "@/components/base/progress/progress";
import { Textarea } from "@/components/base/textarea/textarea";
import { formatFileSize } from "@/components/base/file-upload/file-upload";
import { Meter } from "@/components/base/meter/meter";
import { Choice } from "@/components/application/choice";
import { ComposerLoader } from "@/components/application/composer-loader/composer-loader";
import { secondary } from "@/components/application/insights/panels";
import { ScrollFade, useScrollFade } from "@/components/foundations/scroll-fade/scroll-fade";
import { advance, canSubmit, models, type Prompt, type Upload } from "./prompts";
import styles from "./studio.module.css";

export function Attachment({ item, remove }: { item: Upload; remove: () => void }) {
  const t = useTranslate();
  const [url, setUrl] = useState("");
  useEffect(() => {
    if (!item.file.type.startsWith("image/")) return;
    const src = URL.createObjectURL(item.file);
    setUrl(src);
    return () => URL.revokeObjectURL(src);
  }, [item.file]);
  return <div className="relative grid w-32 shrink-0 justify-items-center gap-1 rounded-xl bg-background-secondary-default p-2">
    {url ? <img className="size-14 rounded-md object-cover" alt="" src={url} /> : <RiFileTextLine className="size-14 shrink-0" />}
    <div className="w-full min-w-0 text-center">
      <p className="truncate text-body-2-medium" title={item.file.name}>{item.file.name}</p>
      <p className={secondary}>{formatFileSize(item.file.size)} · {item.progress}%</p>
    </div>
    {item.progress < 100 && <div className="absolute start-1 top-1"><ProgressCircle aria-label={item.file.name} value={item.progress} size="sm" /></div>}
    <Button variant="ghost" size="small" iconOnly className="absolute! end-0 top-0" leadingIcon={RiCloseLine} aria-label={t("Remove") + " " + item.file.name} onClick={remove} />
  </div>;
}

function ModelPicker({ current, pick, close }: { current: string; pick: (v: string) => void; close: () => void }) {
  const t = useTranslate();
  const [provider, choose] = useState(models.find(m => m.name === current)!.provider);
  const fade = useScrollFade();
  return <Modal isOpen size="sm" onOpenChange={open => !open && close()}>
    <ModalHeader title={t("Model library")} description={t("Local previews · Select a provider and model")} />
    <ModalBody>
      <div className="grid grid-cols-2 gap-2">
        <div className="relative">
          <div className="grid max-h-24 gap-1 overflow-y-auto" onScroll={fade.onScroll}>
            {[...new Set(models.map(m => m.provider))].map(name => <Button key={name} size="small" aria-pressed={provider === name}
              variant={provider === name ? "secondary" : "ghost"} onClick={() => choose(name)}>{name}</Button>)}
          </div>
          <ScrollFade progress={fade.progress} />
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          {models.filter(m => m.provider === provider).map(model => <Button key={model.name} size="small"
            variant={model.name === current ? "primary" : "secondary"} onClick={() => pick(model.name)}>{model.name}</Button>)}
        </div>
      </div>
    </ModalBody>
    <ModalFooter><Button variant="secondary" onClick={close}>{t("Cancel")}</Button></ModalFooter>
  </Modal>;
}

export function Composer({ busy, text, change, submit, stop, mentions, branch, project, branchName, defaultCompact = false, used = 0 }: {
  busy: boolean; text: string; change: (value: string) => void; submit: (value: Prompt) => void;
  stop: () => void; mentions: string[]; branch?: () => void; project?: string; branchName?: string; defaultCompact?: boolean; used?: number;
}) {
  const t = useTranslate();
  const [queue, setQueue] = useState<Upload[]>([]);
  const [error, setError] = useState("");
  const [model, pick] = useState(models[1]);
  const [picker, setPicker] = useState(false);
  const [options, configure] = useState(false);
  const [pill, toggle] = useState(defaultCompact);
  const [mode, setMode] = useState("Auto");
  const [effort, setEffort] = useState("Medium");
  const [web, search] = useState(false);
  const [listening, listen] = useState(false);
  const [dismissed, dismiss] = useState(false);
  const field = useRef<HTMLTextAreaElement>(null);
  const id = useRef(0);
  const uploading = queue.some(f => f.progress < 100);
  useEffect(() => {
    if (!uploading) return;
    const timer = window.setInterval(() => setQueue(advance), 150);
    return () => clearInterval(timer);
  }, [uploading]);
  const token = !dismissed && text.match(/(?:^|\s)([@/][^\s]*)$/)?.[1];
  const suggestions = token ? (token.startsWith("@") ? mentions.map(n => "@" + n) : ["/search", "/summarize", "/review"])
    .filter(n => n.toLowerCase().startsWith(token.toLowerCase())) : [];
  function insert(value: string) {
    change(text.slice(0, token ? -token.length : undefined) + value + " ");
    if (value === "/search") search(true);
    dismiss(false);
    field.current?.focus();
  }
  function attach(files: FileList | null) {
    const next = [...queue];
    let rejected = false;
    for (const file of Array.from(files ?? [])) {
      if (next.length >= 6 || file.size > 10 * 1024 * 1024 || !/\.(png|jpe?g|webp|pdf|csv|md|txt)$/i.test(file.name)) {
        rejected = true;
        continue;
      }
      next.push({ id: ++id.current, file, progress: 0 });
    }
    setError(rejected ? "Up to 6 images, PDF, CSV, MD or TXT files, 10 MB each." : "");
    setQueue(next);
  }
  const disabled = busy || uploading || listening || (!text.trim() && !queue.length);
  function send() {
    if (disabled) return;
    submit({ text: text.trim(), files: queue.map(q => q.file.name), model: model.name, search: web,
      mode, effort: model.reason ? effort : "Auto" });
    setQueue([]); setError(""); dismiss(false);
  }
  return <ComposerLoader active={busy}>
    <div data-slot="studio-composer" data-pill={pill} data-busy={busy} className="grid min-w-0 gap-2 rounded-2xl border border-border-button-default bg-background-primary-default p-3">
      {!!queue.length && <div className="flex min-w-0 gap-2 overflow-x-auto pb-2">{queue.map(q => <Attachment key={q.id} item={q} remove={() => setQueue(list => list.filter(a => a.id !== q.id))} />)}</div>}
      {error && <p role="alert" className="text-body-2-regular text-text-error-primary">{error}</p>}
      <div onKeyDown={event => {
        if (event.key === "Escape") {
          if (suggestions.length) dismiss(true);
          else if (listening) listen(false);
          else configure(false);
          return;
        }
        if (!canSubmit(event.key, event.shiftKey, event.nativeEvent.isComposing, event.keyCode)) return;
        event.preventDefault();
        if (suggestions.length) insert(suggestions[0]);
        else send();
      }}>
        <Textarea aria-label={t("Message")} rows={pill ? 1 : 2} autoResize maxRows={6} maxLength={4000} ref={field}
          placeholder={t("Ask a question, @mention or /command")} value={text} onChange={v => { change(v); dismiss(false); }} />
      </div>
      {!!suggestions.length && <div className={styles.tools}>{suggestions.map(s =>
        <Button size="small" variant="secondary" key={s} onClick={() => insert(s)}>{s}</Button>)}</div>}
      {listening && <div className={styles.tools}><span className={secondary}>{t("Voice demo · Microphone off")}</span>
        <Button size="small" variant="secondary" onClick={() => { change((text + " Summarize this project.").trim()); listen(false); }}>{t("Use sample transcript")}</Button></div>}
      <div className={styles.tools}>
        <FileTrigger allowsMultiple onSelect={attach}>
          <FileButton aria-label={t("Attach files")} className="rounded-lg p-2 text-foreground-icon-primary outline-none hover:bg-background-secondary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring">
            <RiAttachment2 className="size-4" />
          </FileButton>
        </FileTrigger>
        <Button size="small" variant="secondary" aria-label={t("Model") + " " + model.name} onClick={() => setPicker(true)}>{model.name}</Button>
        <Button size="small" variant={web ? "primary" : "ghost"} iconOnly leadingIcon={RiGlobalLine} aria-label={t("Web search")} aria-pressed={web} onClick={() => search(!web)} />
        <Button size="small" variant="ghost" iconOnly leadingIcon={RiMicLine} aria-label={t("Voice demo")} aria-pressed={listening} onClick={() => listen(!listening)} />
        <Button size="small" variant="ghost" iconOnly leadingIcon={RiSettings3Line} aria-label={t("Composer options")} aria-expanded={options} onClick={() => configure(!options)} />
        {busy ? <Button size="small" variant="danger" className="ms-auto" onClick={stop}>{t("Stop")}</Button>
          : <Button size="small" className="ms-auto" leadingIcon={RiSendPlaneLine} disabled={disabled} onClick={send}>{t("Send")}</Button>}
      </div>
      {options && <div className={styles.tools}>
        <Button size="small" variant="secondary" aria-pressed={pill} onClick={() => toggle(!pill)}>{t("Compact composer")}</Button>
        <Choice showLabel label={t("Permissions")} value={mode} change={setMode} options={["Auto","Manual","Plan mode","Bypass all"]} />
        <Choice showLabel label={t("Reasoning")} value={model.reason ? effort : "Auto"} change={setEffort} disabled={!model.reason}
          options={model.reason ? ["Low", "Medium", "High"] : ["Auto"]} />
        {branch && <Button size="small" variant="secondary" disabled={busy || !!queue.length} onClick={branch}>{t("Branch chat")}</Button>}
      </div>}
      <div className={styles.tools}>
        <span className={secondary}>{project && t(project)} · <bdi dir="ltr">{branchName && t(branchName)}</bdi></span>
        <div className="min-w-0 flex-1 basis-40"><Meter label={t("Context estimate")} value={Math.min(64000,Math.ceil((text.length+used)/4))} maxValue={64000} /></div>
      </div>
      <p className={secondary}>{mode} · {model.reason ? effort : t("Auto")} · {text.length}/4000 · {web ? t("Sample search") : t("Local demo")}</p>
      {picker && <ModelPicker current={model.name} close={() => setPicker(false)}
        pick={name => { pick(models.find(m => m.name === name)!); setPicker(false); field.current?.focus(); }} />}
    </div>
  </ComposerLoader>;
}
