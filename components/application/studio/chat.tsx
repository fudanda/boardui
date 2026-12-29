"use client";

import { useEffect, useRef, useState } from "react";
import { RiCodeBoxLine, RiGroup2Line, RiAddLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { TreeView, TreeViewItem } from "@/components/base/tree-view/tree-view";
import { AppShell } from "@/components/application/app-shell/app-shell";
import { Panel, secondary, Segments } from "@/components/application/insights/panels";
import { ScrollFade, useScrollFade } from "@/components/foundations/scroll-fade/scroll-fade";
import charts from "@/components/application/insights/advanced.module.css";
import layout from "@/components/application/insights/insights.module.css";
import { Creator, Face, useIdentity } from "./identity";
import { deliver, initialThreads, makeThread, members, plugins, saved, serialize, type Member, type Message, type Thread } from "./sessions";
import { Sources } from "./sources";
import { Composer } from "./composer";
import type { Prompt } from "./prompts";
import styles from "./studio.module.css";

const storage = "boardui:group-chat:v1";
const files = {
  store: ["Build better together", "Explore collections", "floral"],
  pricing: ["Annual billing", "Compare plans", "sunrise"],
  docs: ["Start a project", "Read the guide", "kitchen"],
};
function Changes({ id }: { id: string }) {
  const [view, change] = useState<"Changes" | "Preview">("Changes");
  const [file, select] = useState(0);
  const key = id.split("-")[0];
  const [title, action, image] = files[key as keyof typeof files] ?? files.store;
  const paths = [key + "/page.tsx", key + "/card.tsx"];
  return <Panel title="Workspace preview" description="Sample changes · Read only"
    tools={<Segments label="File view" items={["Changes","Preview"] as const} value={view} onChange={change} />}>
    {view === "Changes" ? <>
      <TreeView aria-label="Changed files" selectedKeys={[file]} onSelectionChange={s => {
        if (s !== "all" && s.size) select(Number([...s][0]));
      }}>{paths.map((p, i) => <TreeViewItem key={p} id={i} label={p} />)}</TreeView>
      <pre dir="ltr" className="rounded-xl bg-background-primary-default p-3 whitespace-pre-wrap wrap-anywhere">
        <code>{file ? '- <a>Learn more</a>\n+ <a>' + action + '</a>' : '- <h1>Welcome</h1>\n+ <h1>' + title + '</h1>'}</code>
      </pre>
    </> : <div className="overflow-hidden rounded-xl bg-background-primary-default">
      <img src={"/carousel/" + image + ".webp"} alt="" className="aspect-video w-full object-cover" />
      <div className="grid gap-2 p-4"><p className="text-title-1-medium">{title}</p><p className="text-body-medium">{action} →</p></div>
    </div>}
  </Panel>;
}

// Replies are snapshots. Removing or renaming a participant never edits history.
function Delivery({ thread, next }: { thread: Thread; next: (id: string) => void }) {
  const reply = thread.pending?.[0];
  const callback = useRef(next);
  useEffect(() => { callback.current = next; });
  useEffect(() => {
    if (!reply) return;
    const timer = window.setTimeout(() => callback.current(thread.id), 1400);
    return () => clearTimeout(timer);
  }, [thread.id, reply]);
  return null;
}

function Transcript({ thread, update }: { thread: Thread; update: (patch: Partial<Thread>) => void }) {
  const fade = useScrollFade();
  const ref = useRef<HTMLDivElement>(null);
  const last = thread.messages.at(-1);
  useEffect(() => {
    const el = ref.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [thread.messages.length, thread.pending?.length]);
  return <div className="relative">
    <div className={styles.history} role="log" aria-label="Messages" tabIndex={0} ref={ref} onScroll={fade.onScroll}>
      {thread.messages.map((m, i) => <article key={i} data-mine={m.mine} className={styles.message}>
        <h3 className="text-body-2-medium">{m.author}</h3>
        {m.text && <p dir="auto" className="text-body-regular whitespace-pre-wrap">{m.text}</p>}
        {!!m.files?.length && <p className="text-body-2-medium">Attached · {m.files.join(", ")}</p>}
        {m.meta && <p className="text-caption-1-medium">{m.meta}</p>}
        {m.search && <Sources query={m.text} pending={m === last && !!thread.pending?.length} />}
        {!m.mine && <div className={styles.tools}>{(["Helpful","Retry"] as const).map(vote =>
          <Button key={vote} size="xs" variant={m.vote === vote ? "secondary" : "ghost"} aria-pressed={m.vote === vote}
            onClick={() => update({ messages: thread.messages.map((r, j) => j === i ? { ...r, vote: m.vote === vote ? undefined : vote } : r) })}>
            {vote === "Helpful" ? vote : "Needs work"}</Button>)}</div>}
      </article>)}
      {thread.pending?.length ? <p className={secondary}>{thread.pending[0].author} is responding…</p> : null}
    </div>
    <ScrollFade progress={fade.progress} surfaceClassName={charts.fade} />
  </div>;
}

function Chat({ group }: { group: boolean }) {
  const { agent, save, error } = useIdentity();
  const [threads, setThreads] = useState<Thread[]>(() => initialThreads(group));
  const [current, select] = useState(threads[0].id);
  const [editing, edit] = useState(false);
  const [expanded, expand] = useState(true);
  const [persist, remember] = useState(false);
  const [notice, tell] = useState("");
  const [ready, markReady] = useState(!group);
  useEffect(() => {
    if (!group) return;
    try {
      const raw = localStorage.getItem(storage);
      if (raw) {
        const data = saved.parse(JSON.parse(raw));
        setThreads(data); select(data[0].id); remember(true);
      }
    } catch { tell("Could not read saved conversations. Using demo data."); }
    markReady(true);
  }, [group]);
  useEffect(() => {
    if (!group || !ready || !persist) return;
    try { localStorage.setItem(storage, serialize(threads)); }
    catch { tell("Saving failed. New messages are only held in this tab."); remember(false); }
  }, [persist, ready, group, threads]);

  const thread = threads.find(t => t.id === current)!;
  const name = (m: Member) => m === "Personal" ? agent.name : m;
  const update = (patch: Partial<Thread>) => setThreads(prev => prev.map(t => t.id === current ? { ...t, ...patch } : t));
  function add(branch: boolean) {
    const id = (branch ? current.split("-")[0] : group ? "team" : "store") + "-" + crypto.randomUUID();
    const item = branch ? { ...thread, id, title: "Branch " + (threads.length + 1), pending: [] }
      : makeThread(id, "Chat " + (threads.length + 1), group ? "Team" : "Web", group ? [...members] : ["Personal"], "What should we work on?");
    setThreads(prev => [...prev, item]); select(id);
  }
  function send(prompt: Prompt) {
    const { text, files, search, mode, effort, model } = prompt;
    const mine: Message = { author: "You", text, mine: true, search, files, meta: [model, mode, effort, ...thread.plugins].join(" · ") };
    const pending = thread.members.map(m => ({
      author: name(m), text: group ?
        (m === "Personal" ? "Start with a small pilot and assign one owner for the launch." :
          m === "Jules" ? "I would test the mobile layout and check the empty states before handoff." :
            "Compare activation and retention with the previous cohort.") :
        "I prepared a sample diff for " + thread.title + ". Open Workspace preview to review both files.",
    }));
    update({ draft: "", messages: [...thread.messages, mine], pending });
  }
  function toggleSave() {
    tell("");
    if (persist) {
      try { localStorage.removeItem(storage); }
      catch { tell("The saved copy could not be removed."); return; }
    }
    remember(!persist);
  }
  const participants = thread.members;
  const busy = !!thread.pending?.length;
  return <AppShell title={group ? "Multi-agent chat" : "AI chat"} icon={group ? RiGroup2Line : RiCodeBoxLine} showOffer={false}
    actions={<Button leadingIcon={RiAddLine} disabled={!ready || threads.length >= 30} onClick={() => add(false)}>New chat</Button>}>
    <div className={layout.content}>
      <p className={secondary}>Local demo · Sample replies and search results · Files stay on this device</p>
      {(error || notice) && <p role="status">{error || notice}</p>}
      <div className={styles.workspace}>
        <div className="grid min-w-0 gap-4">
          <Panel title={group ? "Conversations" : "Repositories"} tools={
            <Button size="small" variant="secondary" aria-expanded={expanded} onClick={() => expand(!expanded)}>{expanded ? "Hide list" : "Show list"}</Button>}>
            {expanded && <TreeView aria-label="Conversations" size="sm" defaultExpandedKeys={["Web","Docs","Team","Direct"]}
              selectedKeys={[current]} onSelectionChange={keys => {
                if (keys === "all") return;
                const key = String([...keys][0]);
                if (threads.some(t => t.id === key)) select(key);
              }}>
              {[...new Set(threads.map(t => t.project))].map(project => <TreeViewItem key={project} id={project} label={project}>
                {threads.filter(t => t.project === project).map(t => <TreeViewItem key={t.id} id={t.id} label={t.title}
                  trailingContent={t.pending?.length ? "…" : null} />)}
              </TreeViewItem>)}
            </TreeView>}
            {group && <div className={styles.tools}>
              <Button size="small" disabled={!ready} variant="secondary" aria-pressed={persist} onClick={toggleSave}>
                {persist ? "Remove saved copy" : "Save in browser"}</Button>
              <p className={secondary}>{persist ? "Saving locally" : "Optional local history"} · Last 100 messages, filenames and drafts per chat</p>
            </div>}
          </Panel>
          <Panel title={thread.title} description={participants.map(name).join(" · ")}>
            <Transcript thread={thread} key={"log-" + current} update={update} />
            {threads.map(t => <div key={t.id} hidden={t.id !== current}>
              <Composer busy={!!t.pending?.length} text={t.draft} change={draft => update({ draft })} submit={send}
                mentions={t.members.map(name)} branch={threads.length < 30 ? () => add(true) : undefined}
                stop={() => update({ pending: [], messages: [...thread.messages, { author: "Workspace", text: "Stopped" }] })} />
            </div>)}
          </Panel>
        </div>
        {group ? <div className="grid min-w-0 gap-4">
          <Panel title="Participants" description="Select one for a direct message or more for a group.">
            <div className={styles.cover}><Face agent={agent} />
              <div className="grid min-w-0 gap-1 wrap-anywhere"><p className="text-body-medium">{agent.name}</p><p className={secondary}>{agent.role}</p>
                <Button variant="secondary" size="small" onClick={() => edit(true)}>Edit agent</Button></div></div>
            <div className={styles.tools}>{members.map(m => {
              const active = participants.includes(m);
              return <Button key={m} size="small" aria-pressed={active} disabled={busy || (active && participants.length === 1)}
                onClick={() => update({ members: active ? participants.filter(v => v !== m) : [...participants, m] })}
                variant={active ? "primary" : "secondary"}>{name(m)}</Button>;
            })}</div>
          </Panel>
          <Panel title="Plugin marketplace" description="Sample tools · Enabled for this conversation only">
            {plugins.map(plugin => {
              const enabled = thread.plugins.includes(plugin);
              return <div className={styles.tools} key={plugin}>
                <img alt="" className="size-8" src={"/ai-chat/plugin-" + plugin.toLowerCase() + ".svg"} />
                <span className="flex-1 text-body-medium">{plugin}</span>
                <Button aria-label={(enabled ? "Disable " : "Enable ") + plugin} size="small" variant="secondary"
                  onClick={() => update({ plugins: enabled ? thread.plugins.filter(p => p !== plugin) : [...thread.plugins, plugin] })}>
                  {enabled ? "Disable" : "Enable"}</Button>
              </div>;
            })}
          </Panel>
        </div> : <Changes key={current} id={current} />}
      </div>
      {threads.map(t => <Delivery key={t.id} thread={t} next={id => setThreads(prev => deliver(prev, id))} />)}
      {editing && <Creator agent={agent} save={save} close={() => edit(false)} />}
    </div>
  </AppShell>;
}

export function CodeChat() { return <Chat group={false} />; }
export function GroupChat() { return <Chat group />; }
