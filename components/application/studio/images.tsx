"use client";

import { useEffect, useRef, useState } from "react";
import { RiDownloadLine, RiImageLine } from "@remixicon/react";
import { AppShell } from "@/components/application/app-shell/app-shell";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { Textarea } from "@/components/base/textarea/textarea";
import { ProgressBar } from "@/components/base/progress/progress";
import { Panel, secondary, Segments } from "@/components/application/insights/panels";
import { Choice } from "@/components/application/choice";
import layout from "@/components/application/insights/insights.module.css";
import { history, startJob, tickJobs, type RenderJob } from "./image-jobs";
import styles from "./studio.module.css";

const rooms = ["Exploration", "Editorial"] as const;
export function Images() {
  const [room, change] = useState<typeof rooms[number]>("Exploration");
  const [jobs, setJobs] = useState(history);
  const [selected, select] = useState<number>();
  const [drafts, edit] = useState({ Exploration: "", Editorial: "" });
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
    setJobs(prev => [job, ...prev]);
    select(job.id);
    setPrompt("");
  }
  async function copy(job: RenderJob) {
    try {
      await navigator.clipboard.writeText(job.prompt);
      notify({ id: job.id, text: "Prompt copied" });
    } catch { notify({ id: job.id, text: "Clipboard unavailable. Select the prompt to copy it." }); }
  }
  return <AppShell title="Image studio" icon={RiImageLine} showOffer={false}>
    <div className={layout.content}>
      <div className={styles.tools}>
        <Segments label="Image conversation" items={rooms} value={room} onChange={v => { change(v); select(undefined); notify(undefined); }} />
        <p className={secondary}>Local simulation · Sample artwork · Downloads use the original WebP</p>
      </div>
      <div className={styles.workspace}>
        <Panel title={room} description="Describe a scene and preview a sample from this library.">
          <Textarea label="Image prompt" placeholder="A quiet sunrise over the sea…" rows={2} maxLength={600} value={prompt} onChange={setPrompt} />
          <div className={styles.tools}>
            <Choice label="Canvas ratio" options={["4 / 5","1 / 1","16 / 9"]} value={aspect} change={resize} />
            {pending ? <Button variant="secondary" onClick={() => setJobs(prev => prev.filter(j => j.id !== pending.id))}>Cancel generation</Button>
              : <Button disabled={!prompt.trim()} onClick={generate}>Generate sample</Button>}
          </div>
          {pending && <div role="status">
            <p className="text-body-medium">{pending.prompt}</p>
            <ProgressBar label={"Rendering · " + pending.seconds + "s"} value={(5 - pending.seconds) * 20} />
          </div>}
          {!active.seconds && <>
            <p className="text-body-medium">{active.prompt}</p>
            <div className={styles.canvas} key={active.id}>
              <img alt={active.prompt} src={active.url} style={{ aspectRatio: active.aspect, maxWidth: active.aspect === "4 / 5" ? "24rem" : "32rem" }}
                className="mx-auto w-full rounded-xl object-cover" />
            </div>
            <div className={styles.tools}>
              <Button size="small" variant="secondary" onClick={() => setPrompt(active.prompt)}>Reuse</Button>
              <Button size="small" variant="secondary" onClick={() => copy(active)}>Copy prompt</Button>
              <ButtonLink size="small" leadingIcon={RiDownloadLine} download={"sample-" + active.id + ".webp"} href={active.url}
                onClick={() => notify({ id: active.id, text: "Download requested" })}>Download</ButtonLink>
            </div>
            <p role="status" className={secondary}>{feedback?.id === active.id && feedback.text}</p>
          </>}
        </Panel>
        <Panel title="History" description={room + " · " + all.filter(j => !j.seconds).length + " images"}>
          <div className={styles.gallery}>
            {all.filter(j => !j.seconds).map(job => <article className="grid gap-2" key={job.id}>
              <img alt="" src={job.url} style={{ aspectRatio: job.aspect }} className="w-full rounded-xl object-cover" />
              <p className="line-clamp-2 text-body-2-regular">{job.prompt}</p>
              <Button size="small" variant={job.id === active.id ? "primary" : "secondary"} aria-pressed={job.id === active.id}
                aria-label={"View " + job.prompt} onClick={() => select(job.id)}>View</Button>
            </article>)}
          </div>
        </Panel>
      </div>
    </div>
  </AppShell>;
}
