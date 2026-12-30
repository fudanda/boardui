"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { useEffect, useRef, useState } from "react";
import { RiDownloadLine, RiImageLine } from "@remixicon/react";
import { AppShell } from "@/components/application/app-shell/app-shell";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal";
import { Textarea } from "@/components/base/textarea/textarea";
import { ProgressBar } from "@/components/base/progress/progress";
import { Panel, secondary, Segments } from "@/components/application/insights/panels";
import { Choice } from "@/components/application/choice";
import layout from "@/components/application/insights/insights.module.css";
import { history, startJob, tickJobs, type RenderJob } from "./image-jobs";
import styles from "./studio.module.css";

const rooms = ["Exploration", "Editorial"] as const;
export function Images() {
  const t = useTranslate();
  const [room, change] = useState<typeof rooms[number]>("Exploration");
  function caption(job: RenderJob) {
    return history[job.id]?.prompt === job.prompt ? t(job.prompt) : job.prompt;
  }
  const [jobs, setJobs] = useState(history);
  const [selected, select] = useState<number>();
  const [drafts, edit] = useState({ Exploration: "", Editorial: "" });
  const [tab, switchTab] = useState<"Gallery"|"Styles"|"Thread">("Gallery");
  const [zoom, enlarge] = useState<RenderJob>();
  const [preset, choose] = useState<RenderJob>();
  const [aspect, resize] = useState("4 / 5");
  const [feedback, notify] = useState<{ id: number; text: string }>();
  const id = useRef(history.length);
  const prompt = drafts[room];
  const setPrompt = (value: string) => edit({ ...drafts, [room]: value });
  const all = jobs.filter(j => j.room === room);
  const pending = all.find(j => j.seconds > 0);
  const active = all.find(j => j.id === selected) ?? all[0];
  const running = jobs.some(j => j.seconds > 0);
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setJobs(tickJobs), 1000);
    return () => clearInterval(timer);
  }, [running]);
  function generate() {
    const job = startJob(id.current++, room, prompt.trim(), aspect);
    setJobs(prev => [preset ? { ...job,url:preset.url } : job, ...prev]);
    select(job.id);
    setPrompt("");
  }
  async function copy(job: RenderJob) {
    try {
      await navigator.clipboard.writeText(job.prompt);
      notify({ id: job.id, text: "Prompt copied" });
    } catch { notify({ id: job.id, text: "Clipboard unavailable. Select the prompt to copy it." }); }
  }
  return <AppShell title={t("Image studio")} icon={RiImageLine} showOffer={false} actions={<Button disabled={!!pending} onClick={() => {
    setPrompt(""); choose(undefined); select(undefined); switchTab("Gallery"); document.querySelector("main textarea")?.scrollIntoView({ block: "center" }); document.querySelector<HTMLTextAreaElement>("main textarea")?.focus();
  }}>{t("New generation")}</Button>}>
    <div className={layout.content}>
      <div className={styles.tools}>
        <Segments label={t("Image conversation")} items={rooms} value={room} onChange={v => { change(v); select(undefined); notify(undefined); }} />
        <p className={secondary}>{t("Local simulation · Sample artwork · Downloads use the original WebP")}</p>
      </div>
      <div className={styles.workspace}>
        <Panel title={room} description={t("Describe a scene and preview a sample from this library.")}>
          <Textarea label={t("Image prompt")} placeholder={t("A quiet sunrise over the sea…")} rows={2} maxLength={600} value={prompt} onChange={setPrompt} />
          <div className={styles.tools}>
            <Choice label={t("Canvas ratio")} options={["4 / 5","1 / 1","16 / 9"]} value={aspect} change={resize} />
            {pending ? <Button variant="secondary" onClick={() => setJobs(prev => prev.filter(j => j.id !== pending.id))}>{t("Cancel generation")}</Button>
              : <Button disabled={!prompt.trim()} onClick={generate}>{t("Generate sample")}</Button>}
          </div>
          {preset && <Button size="small" variant="secondary" onClick={() => choose(undefined)}>{t("Clear style ·")} {caption(preset)}</Button>}
          {pending && <div role="status" className="grid gap-3">
            <div className={styles.ripple} style={{ aspectRatio:pending.aspect }} aria-hidden />
            <p className="text-body-medium">{pending.prompt}</p>
            <ProgressBar label={"Rendering · " + pending.seconds + "s"} value={(5 - pending.seconds) * 20} />
          </div>}
          {!active.seconds && <>
            <p className="text-body-medium">{caption(active)}</p>
            <div className={styles.canvas} key={active.id}>
              <img alt={caption(active)} src={active.url} style={{ aspectRatio: active.aspect, maxWidth: active.aspect === "4 / 5" ? "24rem" : "32rem" }}
                className="mx-auto w-full rounded-xl object-cover" />
            </div>
            <div className={styles.tools}>
              <Button size="small" variant="secondary" onClick={() => enlarge(active)}>{t("Enlarge")}</Button>
              <Button size="small" variant="secondary" onClick={() => setPrompt(active.prompt)}>{t("Reuse")}</Button>
              <Button size="small" variant="secondary" onClick={() => copy(active)}>{t("Copy prompt")}</Button>
              <ButtonLink size="small" leadingIcon={RiDownloadLine} download={"sample-" + active.id + ".webp"} href={active.url}
                onClick={() => notify({ id: active.id, text: "Download requested" })}>{t("Download")}</ButtonLink>
            </div>
            <p role="status" className={secondary}>{feedback?.id === active.id && feedback.text}</p>
          </>}
        </Panel>
        <Panel title={t("History")} description={room + " · " + all.filter(j => !j.seconds).length + " images"}>
          <Segments label={t("History view")} items={["Gallery","Styles","Thread"] as const} value={tab} onChange={switchTab} />
          {tab === "Styles" && <p className={secondary}>{t("Choose the sample artwork to use for the next generation.")}</p>}
          <div className={tab === "Thread" ? "grid gap-4" : styles.gallery}>
            {(tab === "Styles" ? history : tab === "Thread" ? [...all].reverse() : all.filter(j => !j.seconds)).map(job => <article className="grid gap-2" key={job.id}>
              {tab === "Thread" && <p className="justify-self-end rounded-xl bg-background-primary-default p-3 text-body-medium">{caption(job)}</p>}
              {job.seconds ? <div className={styles.ripple} role="status">{t("Rendering ·")} {job.seconds}{t("s")}</div> :
              <img alt="" src={job.url} style={{ aspectRatio: job.aspect }} className="w-full rounded-xl object-cover" />}
              {tab !== "Thread" && <p className="line-clamp-2 text-body-2-regular">{caption(job)}</p>}
              {tab === "Styles" ? <Button size="small" variant="secondary" onClick={() => { choose(job); resize(job.aspect); switchTab("Gallery"); }}>{t("Use style")}</Button> :
              !job.seconds && <><Button size="small" variant={job.id === active.id ? "primary" : "secondary"} aria-pressed={job.id === active.id}
                aria-label={t("View " + caption(job))} onClick={() => select(job.id)}>{t("View")}</Button>
              <details><summary className="cursor-pointer text-body-2-medium">{t("More")}</summary><div className={styles.tools}>
                <Button variant="ghost" size="small" onClick={() => enlarge(job)}>{t("Expand")}</Button>
                <ButtonLink download={"sample-" + job.id + ".webp"} href={job.url} size="small">{t("Save image")}</ButtonLink>
              </div></details></>}
            </article>)}
          </div>
        </Panel>
      </div>
    </div>
    {zoom && <Modal isOpen onOpenChange={open => !open && enlarge(undefined)} size="lg">
      <ModalHeader title={t("Image preview")} description={caption(zoom)} />
      <ModalBody><img src={zoom.url} alt={caption(zoom)} className="w-full rounded-xl object-contain" /></ModalBody>
      <ModalFooter><Button onClick={() => enlarge(undefined)}>{t("Close")}</Button></ModalFooter>
    </Modal>}
  </AppShell>;
}
