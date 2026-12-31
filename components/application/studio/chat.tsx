"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { useEffect, useRef, useState } from "react";
import { RiCodeBoxLine, RiGroup2Line, RiAddLine } from "@remixicon/react";
import { z } from "zod";
import { Input } from "@/components/base/input/input";
import { GuidedRun } from "@/components/application/ai-workbench/ai-workbench";
import { Action } from "@/components/application/team-settings/shared";
import { Button } from "@/components/base/buttons/button";
import { TreeView, TreeViewItem } from "@/components/base/tree-view/tree-view";
import { AppShell } from "@/components/application/app-shell/app-shell";
import { Panel, secondary, Segments } from "@/components/application/insights/panels";
import { ScrollFade, useScrollFade } from "@/components/foundations/scroll-fade/scroll-fade";
import charts from "@/components/application/insights/advanced.module.css";
import layout from "@/components/application/insights/insights.module.css";
import { Creator, Face, identity, type Identity, useIdentity } from "./identity";
import { deliver, initialThreads, makeThread, members, plugins, saved, serialize, type Member, type Message, type Thread } from "./sessions";
import { Sources } from "./sources";
import { Composer } from "./composer";
import type { Prompt } from "./prompts";
import styles from "./studio.module.css";

const storage = "fanoquench-ui:group-chat:v1";
const files = {
  store: ["Build better together", "Explore collections", "floral"],
  pricing: ["Annual billing", "Compare plans", "sunrise"],
  docs: ["Start a project", "Read the guide", "kitchen"],
};
const roster = z.array(z.object({ id: z.string().regex(/^agent-[a-f0-9-]{36}$/), profile: identity })).max(12);
type Roster = z.infer<typeof roster>;
function Changes({ thread, update, full, maximize }: {
  thread: Thread; update: (patch: Partial<Thread>) => void; full: boolean; maximize: (v: boolean) => void;
}) {
  const t = useTranslate();
  const { id, reverted = [] } = thread;
  const [terminal, toggle] = useState(false);
  const [compact, shrink] = useState(false);
  const [refresh, reload] = useState(0);
  const [view, change] = useState<"Changes" | "Preview">("Changes");
  const [file, select] = useState(0);
  const key = id.split("-")[0];
  const [title, action, image] = files[key as keyof typeof files] ?? files.store;
  const paths = [key + "/page.tsx", key + "/components/card.tsx", key + "/theme.css"];
  const before = ["<h1>Welcome</h1>", "<a>Learn more</a>", "border-radius: 8px"];
  const after = ["<h1>" + title + "</h1>", "<a>" + action + "</a>", "border-radius: 24px"];
  const count = paths.length - reverted.length;
  const undone = reverted.includes(file);
  return <Panel title={t("Workspace preview")} description={"Sample diff · " + count + " files · +" + count + " −" + count}
    tools={<Segments label={t("File view")} items={["Changes","Preview"] as const} value={view} onChange={change} />}>
    <div className={styles.tools}>
      <Button size="small" variant="secondary" onClick={() => maximize(!full)}>{full ? t("Restore") : t("Maximize")}</Button>
      <Button size="small" variant="secondary" aria-pressed={terminal} onClick={() => toggle(!terminal)}>{t("Terminal")}</Button>
    </div>
    {view === "Changes" ? <>
      <TreeView aria-label={t("Changed files")} selectedKeys={[file]} onSelectionChange={s => {
        if (s !== "all" && s.size) select(Number([...s][0]));
      }}>{paths.map((p, i) => <TreeViewItem key={p} id={i} label={p} />)}</TreeView>
      <pre dir="ltr" className="rounded-xl bg-background-primary-default p-3 whitespace-pre-wrap wrap-anywhere">
        <code>01　{file === 2 ? t(".card {") : t("return (")}{"\n"}
          <span className="text-text-error-primary">02　{undone ? " " : "−"} {before[file]}</span>
          {!undone && <span className="text-text-primary bg-background-secondary-default">{"\n"}03　+ {after[file]}</span>}
          {"\n"}04　{file === 2 ? "}" : ")"}</code>
      </pre>
      <Button size="small" variant="secondary" onClick={() => update({ reverted: undone ? reverted.filter(i => i !== file) : [...reverted,file] })}>
        {undone ? t("Restore change") : t("Undo change")}</Button>
    </> : <div className="overflow-hidden rounded-xl bg-background-primary-default">
      <div className="flex flex-wrap items-center gap-2 p-2">
        <Button size="small" variant="ghost" onClick={() => reload(n => n+1)}>{t("Reload")}</Button>
        <Button size="small" variant="secondary" aria-pressed={compact} onClick={() => shrink(!compact)}>{t("Mobile")}</Button>
        <bdi dir="ltr" className={secondary}>{t("preview.local/")}{key}</bdi>
      </div>
      <div key={refresh} className={styles.canvas} style={{ maxWidth: compact ? "20rem" : "100%", marginInline: "auto", borderRadius: reverted.includes(2) ? ".5rem" : "1.5rem" }}>
      <img src={"/carousel/" + image + ".webp"} alt="" className="aspect-video w-full object-cover" />
      <div className="grid gap-2 p-4"><p className="text-title-1-medium">{reverted.includes(0) ? t("Welcome") : t(title)}</p><p className="text-body-medium">{reverted.includes(1) ? t("Learn more") : t(action)} →</p></div></div>
    </div>}
    {terminal && <pre dir="ltr" className="whitespace-pre-wrap rounded-xl bg-background-primary-default p-3">{t("Demo terminal")}{"\n"}{t("$ git diff --stat")}{"\n"}{paths.filter((_,i) => !reverted.includes(i)).join("\n") || "Clean"}</pre>}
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
  const t = useTranslate();
  const fade = useScrollFade();
  const ref = useRef<HTMLDivElement>(null);
  const last = thread.messages.at(-1);
  useEffect(() => {
    const el = ref.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [thread.messages.length, thread.pending?.length]);
  return <div className="relative">
    <div className={styles.history} role="log" aria-label={t("Messages")} tabIndex={0} ref={ref} onScroll={fade.onScroll}>
      {thread.messages.map((m, i) => <article key={i} data-mine={m.mine} className={styles.message}>
        <h3 className="text-body-2-medium">{t(m.author)}</h3>
        {m.text && <p dir="auto" className="text-body-regular whitespace-pre-wrap">{m.mine ? m.text : t(m.text)}</p>}
        {!!m.files?.length && <p className="text-body-2-medium">{t("Attached ·")} {m.files.join(", ")}</p>}
        {m.meta && <p className="text-caption-1-medium">{t(m.meta)}</p>}
        {m.search && <Sources query={m.text} pending={m === last && !!thread.pending?.length} />}
        {!m.mine && <div className={styles.tools}>{(["Helpful","Retry"] as const).map(vote =>
          <Button key={vote} size="xs" variant={m.vote === vote ? "secondary" : "ghost"} aria-pressed={m.vote === vote}
            onClick={() => update({ messages: thread.messages.map((r, j) => j === i ? { ...r, vote: m.vote === vote ? undefined : vote } : r) })}>
            {vote === "Helpful" ? t(vote) : t("Needs work")}</Button>)}</div>}
      </article>)}
      {thread.pending?.length ? <p className={secondary}>{t(thread.pending[0].author)} {t("is responding…")}</p> : null}
    </div>
    <ScrollFade progress={fade.progress} surfaceClassName={charts.fade} />
  </div>;
}

function Chat({ group }: { group: boolean }) {
  const t = useTranslate();
  const { agent, save, error } = useIdentity();
  const [threads, setThreads] = useState<Thread[]>(() => initialThreads(group));
  const [current, select] = useState(threads[0].id);
  const [editing, edit] = useState(false);
  const [rosterRows, configure] = useState<Roster>([]);
  const [target, manage] = useState<string>();
  const [full, maximize] = useState(false);
  const [query, search] = useState("");
  const [filter, find] = useState("");
  const [expanded, expand] = useState(true);
  const [persist, remember] = useState(false);
  const [notice, tell] = useState("");
  const [ready, markReady] = useState(!group);
  useEffect(() => {
    if (!group) return;
    try {
      const raw = localStorage.getItem(storage);
      if (raw) {
        const parsed = JSON.parse(raw);
        const data = saved.parse(Array.isArray(parsed) ? parsed : parsed.threads);
        const agents = roster.parse(Array.isArray(parsed) ? [] : parsed.agents);
        if (data.some(t => t.members.some(m => m.startsWith("agent-") && !agents.some(a => a.id === m)))) throw Error("Missing participant");
        configure(agents);
        setThreads(data); select(data[0].id); remember(true);
      }
    } catch { tell("Could not read saved conversations. Using demo data."); }
    markReady(true);
  }, [group]);
  useEffect(() => {
    if (!group || !ready || !persist) return;
    try { localStorage.setItem(storage, JSON.stringify({ threads: JSON.parse(serialize(threads)), agents: rosterRows })); }
    catch { tell("Saving failed. New messages are only held in this tab."); remember(false); }
  }, [persist, ready, group, threads, rosterRows]);

  const thread = threads.find(t => t.id === current)!;
  const name = (m: Member) => m === "Personal" ? agent.name : rosterRows.find(r => r.id === m)?.profile.name ?? m;
  const term = query.trim().toLowerCase();
  const matches = (text: string) => text.toLowerCase().includes(term);
  const matching = threads.filter(row => matches(row.title) || matches(t(row.title)) ||
    row.messages.some(m => matches(m.text) || (!m.mine && matches(t(m.text)))));
  const custom = rosterRows.find(a => a.id === target);
  async function copy() {
    try { await navigator.clipboard.writeText(thread.messages.map(m => m.author + " · " + m.text).join("\n")); tell("Conversation copied"); }
    catch { tell("Clipboard unavailable"); }
  }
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
          m.startsWith("agent-") ? "Reviewing this as " + (rosterRows.find(a => a.id === m)?.profile.role || name(m)) + ". Let's confirm the scope of " + thread.title + "." :
          m === "Jules" ? "I would test the mobile layout and check the empty states before handoff." :
            "Compare activation and retention with the previous cohort.") :
        "I prepared a sample diff for " + thread.title + ". Open Workspace preview to review the files.",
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
  return <AppShell title={group ? t("Multi-agent chat") : t("AI chat")} icon={group ? RiGroup2Line : RiCodeBoxLine} showOffer={false}
    actions={<Button leadingIcon={RiAddLine} disabled={!ready || threads.length >= 30} onClick={() => add(false)}>{t("New chat")}</Button>}>
    <div className={layout.content}>
      <p className={secondary}>{t("Local demo · Sample replies and search results · Files stay on this device")}</p>
      {(error || notice) && <p role="status">{t(error || notice)}</p>}
      <div className={styles.workspace} data-full={full} data-chat={!group}>
        <div className={styles.threads} hidden={full}>
          <Panel title={group ? t("Conversations") : t("Repositories")} tools={
            <Button size="small" variant="secondary" aria-expanded={expanded} onClick={() => expand(!expanded)}>{expanded ? t("Hide list") : t("Show list")}</Button>}>
            {expanded && <Input aria-label={t("Search conversations")} size="small" placeholder={t("Search conversations")} value={query} onChange={search} />}
            {!matching.length && <p className={secondary}>{t("No matching conversations")}</p>}
            {expanded && <TreeView aria-label={t("Conversations")} size="sm" defaultExpandedKeys={["Web","Docs","Team","Direct"]}
              selectedKeys={[current]} onSelectionChange={keys => {
                if (keys === "all") return;
                const key = String([...keys][0]);
                if (threads.some(t => t.id === key)) select(key);
              }}>
              {[...new Set(matching.map(t => t.project))].map(project => <TreeViewItem key={project} id={project} label={t(project)}>
                {matching.filter(t => t.project === project).map(row => <TreeViewItem key={row.id} id={row.id} label={t(row.title)}
                  trailingContent={row.pending?.length ? "…" : null} />)}
              </TreeViewItem>)}
            </TreeView>}
            {group && <div className={styles.tools}>
              <Button size="small" disabled={!ready} variant="secondary" aria-pressed={persist} onClick={toggleSave}>
                {persist ? t("Remove saved copy") : t("Save in browser")}</Button>
              <p className={secondary}>{persist ? t("Saving locally") : t("Optional local history")} {t("· Last 100 messages, filenames and drafts per chat")}</p>
            </div>}
          </Panel>
          <Panel title={thread.title} description={participants.map(m => t(name(m))).join(" · ")}>
            <div className={styles.tools}>
              <Button variant="ghost" size="small" onClick={copy}>{t("Copy conversation")}</Button>
              <Button variant="secondary" size="small" aria-pressed={!!thread.brief} onClick={() => update({ brief: !thread.brief })}>{t("Guided brief")}</Button>
              <Action label={t("Delete chat")} title={t("Delete conversation?")} description={t("Messages and drafts for this chat will be removed.")} danger
                disabled={threads.length === 1 || busy} onConfirm={() => { const rest = threads.filter(t => t !== thread); setThreads(rest); select(rest[0].id); }} />
            </div>
            <Transcript thread={thread} key={"log-" + current} update={update} />
            {threads.map(t => <div key={t.id} hidden={t.id !== current}>
              {t.brief && <GuidedRun />}
              <Composer project={t.project} branchName={t.title} used={t.messages.reduce((n,m) => n + m.text.length,0)} busy={!!t.pending?.length} text={t.draft} change={draft => update({ draft })} submit={send}
                mentions={t.members.map(name)} branch={threads.length < 30 ? () => add(true) : undefined}
                stop={() => update({ pending: [], messages: [...thread.messages, { author: "Workspace", text: "Stopped" }] })} />
            </div>)}
          </Panel>
        </div>
        {group ? <div className="grid min-w-0 gap-4">
          <Panel title={t("Participants")} description={t("Select one for a direct message or more for a group.")}>
            <div className={styles.cover}><Face agent={agent} />
              <div className="grid min-w-0 gap-1 wrap-anywhere"><p className="text-body-medium">{agent.name === "Milo" ? t(agent.name) : agent.name}</p><p className={secondary}>{agent.role === "Product strategist" ? t(agent.role) : agent.role}</p>
                <Button variant="secondary" size="small" onClick={() => edit(true)}>{t("Edit agent")}</Button></div></div>
            <div className={styles.tools}>{[...members,...rosterRows.map(a => a.id)].map(m => {
              const active = participants.includes(m);
              return <Button key={m} size="small" aria-pressed={active} disabled={busy || (active && participants.length === 1)}
                onClick={() => update({ members: active ? participants.filter(v => v !== m) : [...participants, m] })}
                variant={active ? "primary" : "secondary"}>{t(name(m))}</Button>;
            })}</div>
          </Panel>
          <Panel title={t("Your agents")} tools={<Button size="small" disabled={rosterRows.length >= 12} onClick={() => manage("new")}>{t("Create agent")}</Button>}>
            {!rosterRows.length && <p className={secondary}>{t("Create a teammate to invite into any room. Save conversations to keep custom agents.")}</p>}
            {rosterRows.map(a => <div key={a.id} className={styles.tools}><Face agent={a.profile} />
              <div className="flex-1 wrap-anywhere">{a.profile.name}<p className={secondary}>{a.profile.role}</p></div>
              <Button variant="secondary" size="small" onClick={() => manage(a.id)}>{t("Edit")}</Button>
              <Action danger label={t("Remove")} title={t("Remove agent?")} description={t("Past replies will stay in the conversation.")}
                onConfirm={() => { configure(rosterRows.filter(r => r !== a)); setThreads(prev => prev.map(t => ({
                  ...t, members: t.members.length === 1 && t.members[0] === a.id ? ["Personal"] : t.members.filter(m => m !== a.id),
                }))); }} /></div>)}
          </Panel>
          <Panel title={t("Plugin marketplace")} description={t("Sample tools · Enabled for this conversation only")}>
            <Input size="small" aria-label={t("Search plugins")} placeholder={t("Find a plugin")} value={filter} onChange={find} />
            {plugins.filter(p => p.toLowerCase().includes(filter.toLowerCase())).map(plugin => {
              const enabled = thread.plugins.includes(plugin);
              return <div className={styles.tools} key={plugin}>
                <img alt="" className="size-8" src={"/ai-chat/plugin-" + plugin.toLowerCase() + ".svg"} />
                <span className="flex-1 text-body-medium">{t(plugin)}</span>
                <Button aria-label={t(enabled ? "Disable" : "Enable") + " " + t(plugin)} size="small" variant="secondary"
                  onClick={() => update({ plugins: enabled ? thread.plugins.filter(p => p !== plugin) : [...thread.plugins, plugin] })}>
                  {enabled ? t("Disable") : t("Enable")}</Button>
              </div>;
            })}
          </Panel>
        </div> : <Changes key={current} thread={thread} update={update} full={full} maximize={maximize} />}
      </div>
      {threads.map(t => <Delivery key={t.id} thread={t} next={id => setThreads(prev => deliver(prev, id))} />)}
      {target && <Creator agent={custom?.profile ?? { ...agent, name: "", role: "" }} close={() => manage(undefined)} save={profile => {
        const id = custom?.id ?? "agent-" + crypto.randomUUID();
        configure(custom ? rosterRows.map(r => r.id === id ? { id, profile } : r) : [...rosterRows,{ id,profile }]);
        if (!custom) update({ members: [...participants,id] });
      }} />}
      {editing && <Creator agent={agent} save={save} close={() => edit(false)} />}
    </div>
  </AppShell>;
}

export function CodeChat() { return <Chat group={false} />; }
export function GroupChat() { return <Chat group />; }
