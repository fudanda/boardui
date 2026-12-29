"use client";

import { useState } from "react";
import { RiAddLine, RiLayoutColumnLine } from "@remixicon/react";
import { AppShell } from "@/components/application/app-shell/app-shell";
import { Choice } from "@/components/application/choice";
import { Button } from "@/components/base/buttons/button";
import { Drawer, DrawerBody, DrawerFooter, DrawerHeader } from "@/components/base/drawer/drawer";
import { Input } from "@/components/base/input/input";
import { Textarea } from "@/components/base/textarea/textarea";
import { TimeSeries } from "@/components/application/insights/timeseries";
import { TicketLanes } from "./ticket-lanes";
import { initialTickets, lanes, members, placeTicket, priorities, projects, visibleTickets, type Slot, type Ticket } from "./tickets";
import styles from "./board.module.css";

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
  function move(ticket: Ticket, target: Slot) {
    if (!navigator.onLine) return setNotice("Offline. The ticket stayed in its original position.");
    const next = placeTicket(tickets, matches, ticket, target, order);
    if (next === tickets) return setNotice(ticket.id + " stayed in its original position.");
    setTickets(next);
    const result = target.lane === ticket.lane ? "position " + (target.index + 1) : target.lane;
    setNotice(ticket.id + " moved to " + result + ".");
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
          <Choice label="Ticket order" options={["Manual", "Priority", "Newest"]} value={order} change={next => { setOrder(next); setNotice(""); }} />
          <Button size="small" variant="secondary" onClick={() => { clear(); setOrder("Manual"); setNotice(""); }}>Reset</Button>
        </div>
        <TicketLanes rows={matches} columns={columns} order={order} notice={notice} announce={setNotice}
          actions={{ edit: setEditing, move }} add={lane => setEditing({ ...blank, lane })} />
      </div>
      {editing && <Editor item={editing} close={() => setEditing(undefined)} save={save} />}
    </AppShell>
  );
}
