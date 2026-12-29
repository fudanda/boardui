"use client";

import { useState } from "react";
import { RiAddLine, RiChat1Line, RiDraggable, RiLayoutColumnLine } from "@remixicon/react";
import { AppShell } from "@/components/application/app-shell/app-shell";
import { Choice } from "@/components/application/choice";
import { Avatar } from "@/components/base/avatar/avatar";
import { Chip, type ChipColor } from "@/components/base/badges/chip";
import { Button } from "@/components/base/buttons/button";
import { Drawer, DrawerBody, DrawerFooter, DrawerHeader } from "@/components/base/drawer/drawer";
import { Input } from "@/components/base/input/input";
import { Textarea } from "@/components/base/textarea/textarea";
import { TimeSeries } from "@/components/application/insights/timeseries";
import { colors, secondary } from "@/components/application/insights/panels";
import { initialTickets, lanes, members, moveTicket, priorities, projects, visibleTickets, type Ticket } from "./tickets";
import styles from "./board.module.css";

const tones: Record<string, ChipColor> = { Urgent: "rose", High: "orange", Medium: "blue", Low: "neutral" };
const blank: Ticket = { id: "", title: "", description: "", lane: lanes[0], owner: "Unassigned", project: projects[0],
  priority: "Medium", comments: [], usage: [] };

function Editor({ item, close, save }: { item: Ticket; close: () => void; save: (ticket: Ticket) => void }) {
  const [draft, setDraft] = useState(item);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const change = (next: Partial<Ticket>) => setDraft(old => ({ ...old, ...next }));
  const notes = () => comment.trim() ? [...draft.comments, comment.trim()] : draft.comments;
  return (
    <Drawer isOpen onOpenChange={open => { if (!open) close(); }} placement="end" size="lg">
      <DrawerHeader title={item.id || "New ticket"} description="Save to apply changes and comments to this local board." />
      <DrawerBody>
        <div className="flex flex-col gap-4">
          <Input label="Title" isRequired value={draft.title} onChange={title => change({ title })} maxLength={100} />
          <Textarea label="Description" rows={3} value={draft.description} onChange={description => change({ description })} maxLength={2000} />
          <Choice showLabel label="Status" options={lanes} value={draft.lane} change={lane => change({ lane })} />
          <Choice showLabel label="Priority" options={priorities} value={draft.priority} change={priority => change({ priority })} />
          <Choice showLabel label="Owner" options={members} value={draft.owner} change={owner => change({ owner })} />
          <Choice showLabel label="Project" options={projects} value={draft.project} change={project => change({ project })} />
          <h3 className="text-headline-medium">Comments ({draft.comments.length})</h3>
          {draft.comments.map((note, i) => <p key={i} dir="auto" className="rounded-xl bg-background-secondary-default p-3 text-body-regular wrap-anywhere">{note}</p>)}
          <Textarea label="Add a comment" rows={2} maxLength={1500} value={comment} onChange={setComment} />
          <Button size="small" variant="secondary" disabled={!comment.trim()}
            onClick={() => { change({ comments: notes() }); setComment(""); }}>Add to draft</Button>
          {item.usage.length > 0 && <TimeSeries title="Tokens by run" kind="line" labels={["Tokens"]}
            rows={item.usage.map((n, i) => ({ label: "#" + (i + 1), values: [n] }))} />}
        </div>
      </DrawerBody>
      <DrawerFooter>
        {error && <p role="alert" className="text-caption-1-medium text-text-error-primary">{error}</p>}
        <Button variant="secondary" onClick={close}>Cancel</Button>
        <Button disabled={!draft.title.trim()} onClick={() => {
          if (!navigator.onLine) return setError("Offline. Reconnect and save again.");
          save({ ...draft, title: draft.title.trim(), comments: notes() });
        }}>{item.id ? "Save" : "Create ticket"}</Button>
      </DrawerFooter>
    </Drawer>
  );
}

export function ProjectBoard() {
  const [tickets, setTickets] = useState(initialTickets);
  const [query, setQuery] = useState("");
  const [priority, setPriority] = useState("All priorities");
  const [owner, setOwner] = useState("All owners");
  const [order, setOrder] = useState("Manual");
  const [stage, setStage] = useState("All stages");
  const [editing, setEditing] = useState<Ticket>();
  const [drag, setDrag] = useState("");
  const [over, setOver] = useState("");
  const [notice, setNotice] = useState("");
  const matches = visibleTickets(tickets, query, priority, owner, order);
  const columns = lanes.filter(lane => stage === "All stages" || stage === lane);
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
  function move(id: string, lane: string, before?: string) {
    if (before === id) return;
    if (!navigator.onLine) return setNotice("Offline. The ticket stayed in its original position.");
    const next = moveTicket(tickets, id, lane, order === "Manual" ? before : undefined);
    if (next === tickets) return;
    setTickets(next);
    setNotice(id + " moved to " + lane);
  }
  return (
    <AppShell title="Project board" heading="Design & engineering" icon={RiLayoutColumnLine} showOffer={false}
      actions={<Button leadingIcon={RiAddLine} onClick={() => setEditing({ ...blank, lane: columns[0] })}>New ticket</Button>}>
      <div className={styles.board}>
        <div className="flex flex-wrap items-center gap-2">
          <div className="min-w-0 max-w-full flex-1 basis-52"><Input size="small" aria-label="Search tickets" placeholder="Search ID, title or project" value={query} onChange={setQuery} /></div>
          <Choice label="Stage" options={["All stages", ...lanes]} value={stage} change={setStage} />
          <Choice label="Priority filter" options={["All priorities", ...priorities]} value={priority} change={setPriority} />
          <Choice label="Owner filter" options={["All owners", ...members]} value={owner} change={setOwner} />
          <Choice label="Ticket order" options={["Manual", "Priority", "Newest"]} value={order} change={setOrder} />
          <Button size="small" variant="secondary" onClick={() => { clear(); setOrder("Manual"); setNotice(""); }}>Reset</Button>
        </div>
        <p className={secondary}>Local demo · Drag a card or use its stage menu. Manual order supports dropping before another card.</p>
        {notice && <p role="status" className="text-body-medium text-text-secondary">{notice}</p>}
        <div className={columns.length === 1 ? "" : styles.columns}>
          {columns.map(lane => {
            const rows = matches.filter(ticket => ticket.lane === lane);
            return (
              <section key={lane} aria-label={lane} data-lane={lane} className={styles.lane} data-drop={over === lane || undefined}
                onDragOver={event => {
                  if (!drag) return;
                  event.preventDefault();
                  event.dataTransfer.dropEffect = "move";
                  if (over !== lane) setOver(lane);
                }}
                onDrop={event => {
                  if (!drag) return;
                  event.preventDefault();
                  const target = (event.target as Element).closest<HTMLElement>("[data-ticket]");
                  move(drag, lane, target?.dataset.ticket);
                  setOver(""); setDrag("");
                }}>
                <div className="flex flex-wrap items-center gap-1.5 p-1">
                  <span className="size-2 rounded-full" style={{ background: colors[lanes.indexOf(lane)] }} />
                  <h2 className="text-body-medium text-text-primary">{lane}</h2>
                  <span className="text-caption-1-medium text-text-secondary">{rows.length}</span>
                  <Button className="ms-auto" size="xs" variant="ghost" leadingIcon={RiAddLine} iconOnly
                    aria-label={"New ticket in " + lane} onClick={() => setEditing({ ...blank, lane })} />
                </div>
                <div className={styles.cards}>
                  {rows.map(ticket => (
                    <article key={ticket.id} data-ticket={ticket.id} className={styles.ticket} draggable
                      onDragStart={event => {
                        event.dataTransfer.effectAllowed = "move";
                        event.dataTransfer.setData("text/plain", ticket.id);
                        setDrag(ticket.id);
                      }} onDragEnd={() => { setDrag(""); setOver(""); }}>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <RiDraggable className="size-4 text-foreground-icon-tertiary" aria-hidden />
                        <bdi dir="ltr" className="text-caption-1-medium text-text-secondary">{ticket.id}</bdi>
                        <Chip color={tones[ticket.priority]} variant="caption" className="ms-auto">{ticket.priority}</Chip>
                      </div>
                      <Button variant="ghost" aria-label={"Open " + ticket.id} className={styles.open}
                        onClick={() => setEditing(ticket)}><bdi dir="auto">{ticket.title}</bdi></Button>
                      <p className={secondary}>{ticket.project}</p>
                      <div className="my-3 flex flex-wrap items-center gap-1.5">
                        <Avatar size="xs" initials={ticket.owner[0]} color="blue" aria-hidden />
                        <span className="text-caption-1-medium text-text-secondary">{ticket.owner.split(" ")[0]}</span>
                        <RiChat1Line className="ms-auto size-4 text-foreground-icon-tertiary" aria-hidden />
                        <span className="text-caption-1-medium">{ticket.comments.length}</span>
                      </div>
                      <Choice label={"Move " + ticket.id} options={lanes} value={lane}
                        change={value => { if (value !== lane) move(ticket.id, value); }} />
                    </article>
                  ))}
                </div>
                {!rows.length && <p className="py-4 text-center text-body-2-regular text-text-secondary">No matching tickets</p>}
              </section>
            );
          })}
        </div>
      </div>
      {editing && <Editor item={editing} close={() => setEditing(undefined)} save={save} />}
    </AppShell>
  );
}
