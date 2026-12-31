"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { useEffect, useRef, useState } from "react";
import {
  RiAddLine, RiCheckboxCircleLine, RiCustomerServiceLine, RiEmotionHappyLine,
  RiInboxLine, RiTimeLine,
} from "@remixicon/react";
import { AppShell } from "@/components/application/app-shell/app-shell";
import { StatCards, type Stat } from "@/components/application/dashboard/stat-cards";
import { Button } from "@/components/base/buttons/button";
import { useAppearance } from "@/components/foundations/appearance/provider";
import { Conversation, NewRequest, type ReplyState } from "./request-dialogs";
import { RequestList } from "./request-list";
import { sampleTickets } from "./sample-tickets";
import { SupportPanels } from "./support-panels";
import styles from "./support.module.css";
import {
  changeTicket, createTicket, demoSend, messageTime, summary,
  type Change, type RequestFields, type Ticket,
} from "./tickets";

const demoChat: Ticket = {
  id: "chat", subject: "Live chat", category: "Something else", status: "In progress",
  agent: "Support team", updated: "Now", urgent: false,
  messages: [{ from: "support", body: "Welcome to the demo chat. How can we help?", time: "Today" }],
};

function metrics(tickets: Ticket[]): Stat[] {
  const { open, waiting, solved, satisfaction } = summary(tickets);
  // Compare against a fixed earlier snapshot of the demo workspace.
  function stat(icon: Stat["icon"], label: string, value: number | null, baseline: number, suffix = ""): Stat {
    const delta = (value ?? baseline) - baseline;
    return {
      icon, label, value: value === null ? "—" : value + suffix,
      delta: value === null ? "No ratings" : (delta > 0 ? "+" : "") + delta + (suffix ? " pp" : ""),
      deltaColor: delta === 0 ? "neutral" : delta > 0 ? "lime" : "rose",
    };
  }
  return [
    stat(RiInboxLine, "Open requests", open, 5),
    stat(RiTimeLine, "Waiting on you", waiting, 1),
    stat(RiCheckboxCircleLine, "Solved requests", solved, 3),
    stat(RiEmotionHappyLine, "Satisfaction", satisfaction, 98, "%"),
  ];
}

export function SupportPage() {
  const t = useTranslate();
  const { value } = useAppearance();
  const [tickets, setTickets] = useState(sampleTickets);
  const [chat, setChat] = useState(demoChat);
  const [drafts, setDrafts] = useState<Record<string, ReplyState>>({});
  const [selected, setSelected] = useState("");
  const [open, setOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [diagnostics, setDiagnostics] = useState(false);
  const [notice, setNotice] = useState("");
  const pending = useRef(new Set<string>());
  const trigger = useRef<HTMLElement | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const active = selected === chat.id ? chat : tickets.find(ticket => ticket.id === selected);

  useEffect(() => {
    // Consume the dashboard shortcut once, so refresh does not restart a cancelled form.
    if (window.location.hash !== "#new") return;
    window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    setCreating(true);
  }, []);

  function focusList() {
    const region = list.current?.querySelector<HTMLElement>("section");
    region?.focus({ preventScroll: true });
    region?.scrollIntoView({ block: "start" });
  }

  function view(id: string) {
    trigger.current = document.activeElement as HTMLElement;
    setSelected(id);
    setOpen(true);
  }

  function create(fields: RequestFields) {
    const ticket = createTicket(tickets, fields, messageTime());
    setTickets(previous => [ticket, ...previous]);
    setNotice(ticket.id + " created.");
    requestAnimationFrame(focusList);
  }

  function change(id: string, action: Change) {
    if (pending.current.has(id)) {
      setNotice("Wait for the reply to finish sending.");
      return;
    }
    setTickets(previous => previous.map(ticket => ticket.id === id ? changeTicket(ticket, action) : ticket));
    const labels = { reply: "reply sent", solve: "solved", reopen: "reopened", rate: "rating saved" };
    setNotice(id + " · " + labels[action.type] + ".");
  }

  function edit(id: string, draft: ReplyState) {
    setDrafts(previous => ({ ...previous, [id]: draft }));
  }

  async function send(id: string) {
    const text = drafts[id]?.text;
    if (!text?.trim() || pending.current.has(id)) return;
    pending.current.add(id);
    edit(id, { text, pending: true });
    try {
      await demoSend();
      const reply: Change = { type: "reply", body: text, time: messageTime() };
      if (id === chat.id) {
        setChat(previous => {
          const next = changeTicket(previous, reply);
          return { ...next, messages: [...next.messages, {
            from: "support", time: reply.time,
            body: "Demo reply received. For a tracked conversation, create a support request.",
          }] };
        });
      } else {
        setTickets(previous => previous.map(ticket => ticket.id === id ? changeTicket(ticket, reply) : ticket));
        setNotice(id + " · reply sent.");
      }
      edit(id, { text: "" });
    } catch (e) {
      edit(id, { text, error: (e as Error).message });
    } finally {
      pending.current.delete(id);
    }
  }

  return (
    <AppShell title={t("Support")} icon={RiCustomerServiceLine} showOffer={false} className={styles.shell}
      actions={<Button leadingIcon={RiAddLine} onClick={() => setCreating(true)}>{t("New request")}</Button>}>
      <StatCards stats={metrics(tickets)} className="gap-2 sm:gap-4" />
      <div ref={list} className="min-w-0">
        <RequestList key={tickets[0]?.id} tickets={tickets} view={view} notice={t(notice)} notify={setNotice}
          toggle={ticket => {
            change(ticket.id, { type: ticket.status === "Solved" ? "reopen" : "solve" });
            requestAnimationFrame(focusList);
          }} />
      </div>
      <SupportPanels diagnostics={diagnostics} onDiagnostics={setDiagnostics}
        chat={() => view(chat.id)} create={() => setCreating(true)} />
      <p className="text-caption-1-medium text-text-secondary">
        {t("Demo workspace · Requests, messages and preferences reset on refresh. No external notifications are sent.")}
      </p>
      <NewRequest open={creating} onClose={() => setCreating(false)} create={create}
        diagnostics={diagnostics ? "FanoQuench team · " + value.preset : undefined} />
      {active && (
        <Conversation ticket={active} open={open} chat={active.id === chat.id}
          close={() => {
            setOpen(false);
            if (!trigger.current?.isConnected) requestAnimationFrame(focusList);
          }}
          draft={drafts[active.id] ?? { text: "" }} edit={text => edit(active.id, { text })}
          send={() => send(active.id)} change={action => change(active.id, action)} />
      )}
    </AppShell>
  );
}
