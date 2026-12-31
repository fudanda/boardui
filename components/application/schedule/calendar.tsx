"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { Avatar } from "@/components/base/avatar/avatar";
import { Popover, PopoverTrigger, PopoverHeader } from "@/components/base/popover/popover";
import { useRef, useState } from "react";
import { parseDate } from "@internationalized/date";
import { RiCalendarLine, RiAddLine, RiArrowLeftSLine, RiArrowRightSLine } from "@remixicon/react";
import { AppShell } from "@/components/application/app-shell/app-shell";
import { Choice } from "@/components/application/choice";
import { Button } from "@/components/base/buttons/button";
import { DatePicker } from "@/components/base/date-picker/date-picker";
import { Input } from "@/components/base/input/input";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal";
import { Panel, colors, secondary, Segments } from "@/components/application/insights/panels";
import styles from "@/components/application/insights/insights.module.css";
import { agenda, meetingsOn, monthCells, sources, validMeeting, type Meeting } from "./dates";
import grid from "./calendar.module.css";

const stamp = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const modes = ["Month", "Agenda"] as const;
const sample = "2026-12-15";

function meetingCopy(row: Meeting, t: (text: string) => string) {
  const seed = agenda[row.id];
  return {
    title: seed?.title === row.title ? t(row.title) : row.title,
    guests: seed?.guests === row.guests ? t(row.guests) : row.guests,
  };
}

function Editor({ initial, save, close }: { initial: Meeting; save: (row: Meeting) => void; close: () => void }) {
  const t = useTranslate();
  const [row, update] = useState(initial);
  const set = (patch: Partial<Meeting>) => update({ ...row, ...patch });
  return <Modal isOpen size="sm" onOpenChange={v => !v && close()}>
    <ModalHeader title={row.id < 0 ? t("New event") : t("Edit event")} description={t("Local calendar · No invitations will be sent.")} />
    <ModalBody>
      <div className="grid gap-3">
        <Input label={t("Event name")} maxLength={70} autoFocus value={meetingCopy(row, t).title} onChange={title => set({ title })} />
        <div className={styles.filters}>{(["start","end"] as const).map(k => <div key={k}>
          <p className={secondary}>{k === "start" ? t("Start") : t("End")}</p>
          <DatePicker aria-label={k} value={parseDate(row[k])} minValue={parseDate("1900-01-01")} maxValue={parseDate("2100-12-31")}
            onChange={date => { if (date) set({ [k]: date.toString() }); }} /></div>)}</div>
        {row.start > row.end && <p role="alert" className="text-text-error-primary">{t("End must be on or after start.")}</p>}
        <Input label={t("Start time (HH:mm UTC)")} maxLength={5} value={row.time} onChange={time => set({ time })} />
        <Choice showLabel label={t("Calendar")} options={sources} value={row.source} change={source => set({ source })} />
        <Input label={t("Attendees")} maxLength={120} value={meetingCopy(row, t).guests} onChange={guests => set({ guests })} />
      </div>
    </ModalBody>
    <ModalFooter><Button variant="secondary" onClick={close}>{t("Cancel")}</Button>
      <Button disabled={!validMeeting(row)} onClick={() => save({ ...row, title: row.title.trim() })}>{t("Save event")}</Button>
    </ModalFooter>
  </Modal>;
}

export function Calendar() {
  const t = useTranslate();
  const [rows, setRows] = useState(agenda);
  const [day, select] = useState(sample);
  const [source, filter] = useState("All calendars");
  const [mode, setMode] = useState<typeof modes[number]>("Month");
  const anchor = useRef<HTMLElement>(null);
  const [detail, show] = useState<Meeting>();
  const [draft, edit] = useState<Meeting>();
  const [joined, join] = useState(false);
  const [confirm, ask] = useState(false);
  const [expanded, expand] = useState(false);
  const month = day.slice(0, 7);
  const date = parseDate(day);
  const cells = monthCells(date.year, date.month - 1);
  const title = new Date(day).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
  const list = (d: string) => meetingsOn(rows, d, source);
  const visible = cells.filter(d => d.startsWith(month) && list(d).length);
  const open = (row: Meeting, trigger?: HTMLElement) => { anchor.current = !expanded && trigger && window.innerWidth >= 768 ? trigger : null; join(false); ask(false); expand(false); show(row); };
  const add = () => edit({ id: -1, title: "", start: day, end: day, time: "10:00", guests: "", source: sources.includes(source) ? source : sources[0] });
  function save(row: Meeting) {
    setRows(row.id < 0 ? [...rows, { ...row, id: Math.max(0, ...rows.map(r => r.id)) + 1 }] : rows.map(r => r.id === row.id ? row : r));
    select(row.start);
    if (source !== "All calendars") filter(row.source);
    edit(undefined);
  }
  function event(m: Meeting, small = false) {
    return <Button key={m.id} variant="ghost" size="small" className={small ? grid.event : grid.entry}
      aria-label={meetingCopy(m, t).title + " · " + m.time} onClick={e => open(m,e.currentTarget)}
      style={{ borderInlineStart: "3px solid " + colors[sources.indexOf(m.source)] }}>
      {m.time} · {meetingCopy(m, t).title}
    </Button>;
  }
  const agendaView = <div className="grid gap-4">{visible.length ? visible.map(d => <div key={d} className="grid min-w-0 gap-1">
    <p className="text-body-medium">{t(stamp(d))}</p>{list(d).map(m => event(m))}
  </div>) : <p className={secondary}>{t("No events this month.")}</p>}</div>;
  const details = detail && <div className="grid gap-3 wrap-anywhere text-body-regular">
        <p>{t(stamp(detail.start))} – {t(stamp(detail.end))}</p>
        <div className="flex flex-wrap gap-1">{detail.guests.split(",").filter(Boolean).map((g,i) =>
          <Avatar key={i} initials={g.trim().slice(0,1)} color="blue" size="sm" />)}</div>
        <p>{t("Attendees ·")} {meetingCopy(detail, t).guests || t("Just you")}</p><p>{t("Meeting code · FanoQuench-")}{1000 + detail.id}</p>
        {joined && <p role="status">{t("Demo lobby open · No network connection")}</p>}
        {confirm && <p role="alert">{t("Remove this event from the calendar?")}</p>}
      </div>;
  const controls = detail && <div className={styles.filters}>
        <Button variant="ghost" onClick={() => { if (!confirm) return ask(true); setRows(rows.filter(r => r.id !== detail.id)); show(undefined); }}>
          {confirm ? t("Confirm removal") : t("Remove")}</Button>
        <Button variant="secondary" onClick={() => { edit(detail); show(undefined); }}>{t("Edit")}</Button>
        <Button onClick={() => join(!joined)}>{joined ? t("Leave lobby") : t("Join demo")}</Button>
      </div>;
  return <AppShell title={t("Calendar")} icon={RiCalendarLine} showOffer={false}
    actions={<><PopoverTrigger><Button variant="secondary">{t("Inbox")}</Button>
      <Popover aria-label={t("Calendar inbox")}>{({ close }) => <div className="grid gap-2">
        {rows.filter(r => r.guests).slice(-5).reverse().map(r =>
          <Button key={r.id} variant="ghost" onClick={() => { close(); select(r.start); open(r); }}>{meetingCopy(r, t).title} · {r.time}</Button>)}
        {!rows.some(r => r.guests) && <p>{t("No invitations")}</p>}
      </div>}</Popover></PopoverTrigger><Button leadingIcon={RiAddLine} onClick={add}>{t("New event")}</Button></>}>
    <div className={styles.content}>
      <Panel title={t(title)} description={"Local demo · UTC · Selected " + stamp(day)}
        tools={<div className={styles.filters}>
          <Button variant="secondary" size="small" aria-label={t("Previous month")} disabled={month === "1900-01"}
            onClick={() => select(date.subtract({ months: 1 }).toString())}><RiArrowLeftSLine className="size-4 rtl:rotate-180" /></Button>
          <Button variant="secondary" size="small" onClick={() => select(sample)}>{t("Dec 2026")}</Button>
          <Button variant="secondary" size="small" aria-label={t("Next month")} disabled={month === "2100-12"}
            onClick={() => select(date.add({ months: 1 }).toString())}><RiArrowRightSLine className="size-4 rtl:rotate-180" /></Button>
          <Choice label={t("Calendar source")} options={["All calendars", ...sources]} value={source} change={filter} />
          <Segments label={t("Calendar view")} items={modes} value={mode} onChange={setMode} />
        </div>}>
        {mode === "Month" && <div className={grid.month}>
          {["Mo","Tu","We","Th","Fr","Sa","Su"].map(d => <span className="py-2 text-center text-body-medium" key={d}>{t(d)}</span>)}
          {cells.map(d => {
            const events = list(d);
            return <div key={d} className={grid.cell} data-outside={!d.startsWith(month)}>
              <Button variant={d === day ? "primary" : "ghost"} size="small" aria-label={t(stamp(d) + " · " + events.length + " events")}
                disabled={d < "1900-01-01" || d > "2100-12-31"} onClick={() => { select(d); expand(true); }}>{Number(d.slice(-2))}</Button>
              <div className={grid.summary}>{events.slice(0, 2).map(m => event(m, true))}
                {events.length > 2 && <Button size="small" variant="ghost" onClick={() => { select(d); expand(true); }}>+{events.length - 2} {t("more")}</Button>}
              </div>
              <div aria-hidden className={grid.dots}>{events.slice(0, 3).map(m => <span key={m.id} className="size-1 rounded-full"
                style={{ background: colors[sources.indexOf(m.source)] }} />)}</div>
            </div>;
          })}
        </div>}
        <div className={mode === "Month" ? grid.mobile : undefined}>{agendaView}</div>
      </Panel>
      <div className={styles.filters}>{sources.map((name, i) => <span className="flex items-center gap-2 text-body-2-medium" key={name}>
        <span className="size-2 rounded-full" style={{ background: colors[i] }} />{t(name)}</span>)}</div>
    </div>
    {expanded && <Modal isOpen size="sm" onOpenChange={expand}>
      <ModalHeader title={t(stamp(day))} description={t(list(day).length + " events · UTC")} />
      <ModalBody><div className="grid gap-2">{list(day).map(m => event(m))}</div></ModalBody>
      <ModalFooter><Button variant="secondary" onClick={() => expand(false)}>{t("Close")}</Button>
        <Button onClick={() => { expand(false); add(); }}>{t("Add event")}</Button></ModalFooter>
    </Modal>}
    {detail && (anchor.current ? <Popover triggerRef={anchor} isOpen onOpenChange={v => !v && show(undefined)} placement="bottom">
      <PopoverHeader title={meetingCopy(detail, t).title} description={t(detail.source) + " · " + detail.time + " UTC"} />
      <div className="grid gap-4 p-2">{details}{controls}</div>
    </Popover> : <Modal isOpen size="sm" onOpenChange={v => !v && show(undefined)}>
      <ModalHeader title={meetingCopy(detail, t).title} description={t(detail.source) + " · " + detail.time + " UTC"} />
      <ModalBody>{details}</ModalBody><ModalFooter>{controls}</ModalFooter>
    </Modal>)}
    {draft && <Editor initial={draft} save={save} close={() => edit(undefined)} />}
  </AppShell>;
}
