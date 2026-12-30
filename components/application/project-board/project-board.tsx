"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { useState } from "react";
import { RiAddLine, RiLayoutColumnLine } from "@remixicon/react";
import { AppShell } from "@/components/application/app-shell/app-shell";
import { Choice } from "@/components/application/choice";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Avatar } from "@/components/base/avatar/avatar";
import { Popover, PopoverTrigger } from "@/components/base/popover/popover";
import { Button } from "@/components/base/buttons/button";
import { Drawer, DrawerBody, DrawerFooter, DrawerHeader } from "@/components/base/drawer/drawer";
import { Input } from "@/components/base/input/input";
import { Textarea } from "@/components/base/textarea/textarea";
import { TimeSeries } from "@/components/application/insights/timeseries";
import { TicketLanes } from "./ticket-lanes";
import { displayTicket, initialTickets, lanes, members, placeTicket, priorities, projects, visibleTickets, type Slot, type Ticket } from "./tickets";
import styles from "./board.module.css";

const blank: Ticket = { id: "", title: "", description: "", lane: lanes[0], owner: "Unassigned", project: projects[0],
  priority: "Medium", comments: [], usage: [] };

function Editor({ item, close, save }: { item: Ticket; close: () => void; save: (ticket: Ticket) => void }) {
  const t = useTranslate();
  const [draft, setDraft] = useState(item);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const change = (next: Partial<Ticket>) => setDraft(old => ({ ...old, ...next }));
  const notes = () => comment.trim() ? [...draft.comments, { author: "You", time: new Date().toLocaleString("en-US"), body: comment.trim() }] : draft.comments;
  return (
    <Drawer isOpen onOpenChange={open => { if (!open) close(); }} placement="end" size="lg">
      <DrawerHeader title={item.id || "New ticket"} description={t("Save to apply changes and comments to this local board.")} />
      <DrawerBody>
        <div className="flex flex-col gap-4">
          <Input label={t("Title")} isRequired value={displayTicket(draft, t).title} onChange={title => change({ title })} maxLength={100} />
          <Textarea label={t("Description")} rows={3} value={displayTicket(draft, t).description} onChange={description => change({ description })} maxLength={2000} />
          <Choice showLabel label={t("Status")} options={lanes} value={draft.lane} change={lane => change({ lane })} />
          <Choice showLabel label={t("Priority")} options={priorities} value={draft.priority} change={priority => change({ priority })} />
          <Choice showLabel label={t("Owner")} options={members} value={draft.owner} change={owner => change({ owner, collaborators: draft.collaborators?.filter(name => name !== owner) })} />
          <Choice showLabel label={t("Project")} options={projects} value={draft.project} change={project => change({ project })} />
          <fieldset className="flex flex-wrap gap-3"><legend className="mb-2 text-body-medium">{t("Additional assignees")}</legend>
            {members.filter(n => n !== draft.owner && n !== "Unassigned").map(n =>
              <Checkbox key={n} isSelected={!!draft.collaborators?.includes(n)}
                onChange={checked => change({ collaborators: checked ? [...(draft.collaborators ?? []),n] : draft.collaborators?.filter(x => x !== n) })}>{t(n)}</Checkbox>)}
          </fieldset>
          <Input label={t("Resource URL")} type="url" value={draft.resource ?? ""} onChange={resource => change({ resource })} />
          {draft.resource && (/^https:\/\/[^\s/]+/i.test(draft.resource) ?
            <a className="underline" href={draft.resource} target="_blank" rel="noreferrer">{t("Open resource")}</a> :
            <p role="alert">{t("Use an HTTPS link")}</p>)}
          <h3 className="text-headline-medium">{t("Comments (")}{draft.comments.length})</h3>
          {draft.comments.map((note, i) => <p key={i} dir="auto" className="rounded-xl bg-background-secondary-default p-3 text-body-regular wrap-anywhere"><span className="mb-2 flex items-center gap-2 text-caption-1-medium"><Avatar initials={note.author[0]} size="xs" color="blue" />{t(note.author)} · {t(note.time)}</span>{note.author === "You" ? note.body : t(note.body)}</p>)}
          <Textarea label={t("Add a comment")} rows={2} maxLength={1500} value={comment} onChange={setComment} />
          <Button size="small" variant="secondary" disabled={!comment.trim()}
            onClick={() => { change({ comments: notes() }); setComment(""); }}>{t("Add to draft")}</Button>
          {item.usage.length > 0 && <TimeSeries title={t("Tokens by run")} kind="line" labels={["Tokens"]}
            rows={item.usage.map((n, i) => ({ label: "#" + (i + 1), values: [n] }))} />}
        </div>
      </DrawerBody>
      <DrawerFooter>
        {error && <p role="alert" className="text-caption-1-medium text-text-error-primary">{error}</p>}
        <Button variant="secondary" onClick={close}>{t("Cancel")}</Button>
        <Button disabled={!draft.title.trim() || (!!draft.resource && !/^https:\/\/[^\s/]+/i.test(draft.resource))} onClick={() => {
          if (!navigator.onLine) return setError("Offline. Reconnect and save again.");
          save({ ...draft, title: draft.title.trim(), comments: notes() });
        }}>{item.id ? t("Save") : t("Create ticket")}</Button>
      </DrawerFooter>
    </Drawer>
  );
}

export function ProjectBoard() {
  const t = useTranslate();
  const [tickets, setTickets] = useState(initialTickets);
  const [query, setQuery] = useState("");
  const [priority, setPriority] = useState("All priorities");
  const [owner, setOwner] = useState("All owners");
  const [order, setOrder] = useState("Manual");
  const [stage, setStage] = useState("All stages");
  const [editing, setEditing] = useState<Ticket>();
  const [notice, setNotice] = useState("");
  const matches = visibleTickets(tickets, query, priority, owner, order, t);
  const [wide, fill] = useState(false);
  const [done, include] = useState(true);
  const available = lanes.filter(lane => done || lane !== "Done");
  const columns = available.filter(lane => stage === "All stages" || stage === lane);
  function clear() {
    setQuery(""); setPriority("All priorities"); setOwner("All owners"); setStage("All stages");
  }
  function save(item: Ticket) {
    if (!item.id) {
      const id = "UI-" + (100 + tickets.length);
      setTickets([{ ...item, id }, ...tickets]);
      clear();
      setNotice(id + " created in " + item.lane);
    } else {
      setTickets(tickets.map(t => t.id === item.id ? item : t));
      setNotice(item.id + " saved in " + item.lane);
    }
    setEditing(undefined);
  }
  function move(ticket: Ticket, target: Slot) {
    if (!navigator.onLine) return setNotice("Offline. The ticket stayed in its original position.");
    const next = placeTicket(tickets, matches, ticket, target, order);
    if (next === tickets) return setNotice(ticket.id + " stayed in its original position.");
    setTickets(next);
    const result = target.lane === ticket.lane ? "position " + (target.index + 1) : target.lane;
    setNotice(ticket.id + " moved to " + result + ".");
  }
  return (
    <AppShell title={t("Project board")} heading={t("Design & engineering")} icon={RiLayoutColumnLine} showOffer={false}
      columnClassName={wide ? "max-w-none" : undefined}
      actions={<><PopoverTrigger><Button variant="secondary">{t("Inbox")}</Button><Popover aria-label={t("Recent comments")}>
        {({ close }) => <div className="grid gap-2">{tickets.filter(t => t.comments.length).slice(-5).reverse().map(ticket => <Button key={ticket.id} variant="ghost" onClick={() => { close(); setEditing(ticket); }}>{ticket.id} · {t(ticket.comments.at(-1)?.author ?? "")}</Button>)}</div>}
      </Popover></PopoverTrigger>
      <PopoverTrigger><Button variant="secondary">{t("Display")}</Button><Popover aria-label={t("Display options")}><div className="grid gap-3">
        <Checkbox isSelected={wide} onChange={fill}>{t("Fill wide screens")}</Checkbox>
        <Checkbox isSelected={done} onChange={v => { include(v); if (stage === "Done") setStage("All stages"); }}>{t("Show done column")}</Checkbox>
      </div></Popover></PopoverTrigger><Button leadingIcon={RiAddLine} onClick={() => setEditing({ ...blank, lane: columns[0] })}>{t("New ticket")}</Button></>}>
      <div className={styles.board} data-count={columns.length}>
        <div className="flex flex-wrap items-center gap-2">
          <div className="min-w-0 max-w-full flex-1 basis-52"><Input size="small" aria-label={t("Search tickets")} placeholder={t("Search ID, title or project")} value={query} onChange={setQuery} /></div>
          <Choice label={t("Stage")} options={["All stages", ...available]} value={stage} change={setStage} />
          <Choice label={t("Priority filter")} options={["All priorities", ...priorities]} value={priority} change={setPriority} />
          <Choice label={t("Owner filter")} options={["All owners", ...members]} value={owner} change={setOwner} />
          <Choice label={t("Ticket order")} options={["Manual", "Priority", "Newest"]} value={order} change={next => { setOrder(next); setNotice(""); }} />
          <Button size="small" variant="secondary" onClick={() => { clear(); setOrder("Manual"); setNotice(""); }}>{t("Reset")}</Button>
        </div>
        <TicketLanes rows={matches} columns={columns} order={order} notice={notice} announce={setNotice}
          actions={{ edit: setEditing, move }} add={lane => setEditing({ ...blank, lane })} />
      </div>
      {editing && <Editor item={editing} close={() => setEditing(undefined)} save={save} />}
    </AppShell>
  );
}
