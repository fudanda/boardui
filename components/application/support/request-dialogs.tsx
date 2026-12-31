"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { useEffect, useRef, useState } from "react";
import { RiAddLine, RiCheckLine, RiRestartLine, RiSendPlaneLine } from "@remixicon/react";
import { Avatar } from "@/components/base/avatar/avatar";
import { Chip } from "@/components/base/badges/chip";
import { Button } from "@/components/base/buttons/button";
import { Drawer, DrawerBody, DrawerFooter, DrawerHeader } from "@/components/base/drawer/drawer";
import { Input } from "@/components/base/input/input";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal";
import { Select, SelectItem } from "@/components/base/select/select";
import { Textarea } from "@/components/base/textarea/textarea";
import { agents, sampleBody, sampleSubject } from "./sample-tickets";
import { categories, demoSend, type Change, type RequestFields, type Ticket } from "./tickets";

export function StatusChips({ ticket }: { ticket: Ticket }) {
  const t = useTranslate();
  const color = ticket.status === "Solved" ? "lime" : ticket.status === "Waiting on you" ? "orange" : "blue";
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Chip variant="caption" color={color}>{t(ticket.status)}</Chip>
      {ticket.urgent && <Chip variant="caption" color="rose">{t("Urgent")}</Chip>}
    </div>
  );
}

export function NewRequest({ open, onClose, create, diagnostics }: {
  open: boolean;
  onClose: () => void;
  create: (fields: RequestFields) => void;
  diagnostics?: string;
}) {
  const t = useTranslate();
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState<RequestFields["category"]>("Billing");
  const [urgent, setUrgent] = useState(false);
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const sending = useRef(false);
  const invalid = !subject.trim() || !description.trim();

  function reset() {
    setSubject("");
    setCategory("Billing");
    setUrgent(false);
    setDescription("");
    setError("");
    onClose();
  }

  return (
    <Modal isOpen={open} onOpenChange={value => { if (!value && !sending.current) reset(); }}
      isDismissable={!pending} isKeyboardDismissDisabled={pending}>
      <form className="flex min-h-0 flex-col gap-2" noValidate onSubmit={async event => {
        event.preventDefault();
        if (sending.current || invalid) return;
        sending.current = true;
        setPending(true);
        setError("");
        try {
          await demoSend();
          create({ subject, category, urgent, description, diagnostics });
          reset();
        } catch (e) {
          setError((e as Error).message);
        } finally {
          sending.current = false;
          setPending(false);
        }
      }}>
        <ModalHeader title={t("New request")} description={t("This demo keeps requests on this page only.")} showCloseButton={!pending} />
        <ModalBody>
          <div className="flex min-w-0 flex-col gap-4">
            <Input label={t("Subject")} isRequired autoFocus maxLength={120} value={subject} onChange={setSubject}
              isDisabled={pending} placeholder={t("What do you need help with?")} />
            <Select label={t("Category")} selectedKey={category} isDisabled={pending} triggerClassName="w-full justify-between"
              onSelectionChange={key => {
                const selected = categories.find(item => item === key);
                if (selected) setCategory(selected);
              }}>
              {categories.map(item => <SelectItem key={item} id={item}>{t(item)}</SelectItem>)}
            </Select>
            <Select label={t("Priority")} selectedKey={urgent ? "urgent" : "normal"} isDisabled={pending}
              triggerClassName="w-full justify-between" onSelectionChange={key => setUrgent(key === "urgent")}>
              <SelectItem id="normal">{t("Normal")}</SelectItem>
              <SelectItem id="urgent">{t("Urgent, work is blocked")}</SelectItem>
            </Select>
            <Textarea label={t("Description")} isRequired rows={4} resize="none" maxLength={4000}
              value={description} onChange={setDescription} isDisabled={pending}
              placeholder={t("Include steps, expected results and any errors.")} />
            {diagnostics && <p className="text-body-2-regular text-text-secondary">{t("Included diagnostics ·")} {diagnostics}</p>}
          </div>
        </ModalBody>
        {error && <p role="alert" className="px-(--fanoquench-ui-modal-padding) text-body-2-medium text-text-error-primary">{error}</p>}
        <ModalFooter>
          <Button disabled={pending} variant="secondary" onClick={reset}>{t("Cancel")}</Button>
          <Button type="submit" leadingIcon={RiAddLine} disabled={invalid || pending}>
            {pending ? t("Sending…") : t("Send request")}
          </Button>
        </ModalFooter>
      </form>
    </Modal>
  );
}

function Transcript({ ticket }: { ticket: Ticket }) {
  const t = useTranslate();
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const scroller = list.current?.parentElement;
    if (scroller) scroller.scrollTop = scroller.scrollHeight;
  }, [ticket.id, ticket.messages.length]);

  return (
    <DrawerBody>
      <ol ref={list} aria-label={t("Conversation")} aria-live="polite" className="flex flex-col gap-5">
        {ticket.messages.map((message, index) => {
          const mine = message.from === "you";
          return (
            <li key={index} className="flex items-start gap-2.5">
              <Avatar size="md" aria-hidden src={mine ? undefined : agents[ticket.agent]}
                color={mine ? "blue" : "neutral"} initials={mine ? "M" : ticket.agent[0]} />
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <span className="text-body-medium text-text-primary">{mine ? t("You") : t(ticket.agent)}</span>
                  <span className="text-caption-1-medium text-text-secondary">{t(message.time)}</span>
                </div>
                <p dir="auto" className="whitespace-pre-wrap text-body-regular text-text-primary [overflow-wrap:anywhere]">
                  {sampleBody(ticket, index, t)}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
      {ticket.diagnostics && <p className="mt-4 text-caption-1-medium text-text-secondary">{t("Diagnostics ·")} {ticket.diagnostics}</p>}
    </DrawerBody>
  );
}

export interface ReplyState {
  text: string;
  pending?: boolean;
  error?: string;
}

export function Conversation({ ticket, open, close, draft, edit, send, change, chat = false }: {
  ticket: Ticket;
  open: boolean;
  close: () => void;
  draft: ReplyState;
  edit: (text: string) => void;
  send: () => void;
  change: (action: Change) => void;
  chat?: boolean;
}) {
  const t = useTranslate();
  const solved = ticket.status === "Solved";
  const input = useRef<HTMLTextAreaElement>(null);
  const reopen = useRef<HTMLButtonElement>(null);

  // These controls disappear or become disabled on activation. Keep focus
  // inside the dialog so Escape and keyboard navigation continue to work.
  function switchStatus() {
    change({ type: solved ? "reopen" : "solve" });
    requestAnimationFrame(() => (solved ? input : reopen).current?.focus());
  }

  return (
    <Drawer isOpen={open} onOpenChange={value => { if (!value) close(); }} size="lg">
      <DrawerHeader title={<span className="line-clamp-3 [overflow-wrap:anywhere]">{sampleSubject(ticket, t)}</span>}
        description={chat ? t("Simulated conversation · No messages leave this page.") : ticket.id}>
        {!chat && (
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <StatusChips ticket={ticket} />
            <Chip variant="caption" color="gray">{t(ticket.category)}</Chip>
          </div>
        )}
      </DrawerHeader>
      <Transcript ticket={ticket} />
      <DrawerFooter className="sm:flex-col sm:items-stretch flex-col border-t border-separator-border pt-3">
        {solved ? (
          <>
            <div className="flex flex-wrap items-center gap-2 text-body-medium text-text-primary">
              {t("Was this helpful?")}
              {[true, false].map(answer => (
                <Button key={String(answer)} size="small" variant={ticket.helpful === answer ? "primary" : "secondary"}
                  aria-pressed={ticket.helpful === answer} onClick={() => change({ type: "rate", helpful: answer })}>
                  {answer ? t("Yes") : t("No")}
                </Button>
              ))}
            </div>
            <Button ref={reopen} variant="secondary" leadingIcon={RiRestartLine} onClick={switchStatus}>
              {t("Reopen request")}
            </Button>
          </>
        ) : (
          <>
            <Textarea ref={input} aria-label={t("Reply")} placeholder={t("Write a reply")} rows={2} resize="none" value={draft.text}
              maxLength={4000} onChange={edit} isReadOnly={draft.pending} />
            {draft.error && <span role="alert" className="text-body-2-medium text-text-error-primary">{t(draft.error)}</span>}
            <div className="flex flex-wrap justify-end gap-2">
              {!chat && (
                <Button variant="secondary" leadingIcon={RiCheckLine} disabled={draft.pending}
                  onClick={switchStatus}>{t("Mark as solved")}</Button>
              )}
              <Button leadingIcon={RiSendPlaneLine} disabled={draft.pending || !draft.text.trim()} onClick={() => {
                input.current?.focus();
                send();
              }}>
                {draft.pending ? t("Sending…") : draft.error ? t("Retry reply") : t("Send reply")}
              </Button>
            </div>
          </>
        )}
      </DrawerFooter>
    </Drawer>
  );
}
