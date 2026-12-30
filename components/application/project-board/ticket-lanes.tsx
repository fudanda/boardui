"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { DndContext, DragOverlay, PointerSensor, useDraggable, useDroppable, useSensor, useSensors,
  type CollisionDetection, type DragMoveEvent } from "@dnd-kit/core";
import { motion } from "motion/react";
import { RiAddLine, RiChat1Line, RiDraggable } from "@remixicon/react";
import { Choice } from "@/components/application/choice";
import { Avatar } from "@/components/base/avatar/avatar";
import { Chip, type ChipColor } from "@/components/base/badges/chip";
import { Button } from "@/components/base/buttons/button";
import { useBoardMotion } from "@/components/foundations/appearance/motion";
import { useDirection } from "@/components/foundations/direction/direction";
import { colors, secondary } from "@/components/application/insights/panels";
import { cx } from "@/utils/cx";
import { displayTicket, destination, insertionIndex, lanes, ticketSlot, type Cell, type Slot, type Ticket } from "./tickets";
import styles from "./board.module.css";

const tones: Record<string, ChipColor> = { Urgent: "rose", High: "orange", Medium: "blue", Low: "neutral" };
type Actions = {
  edit: (ticket: Ticket) => void;
  move: (ticket: Ticket, target: Slot) => void;
};
type Drag = { ticket: Ticket; target: Slot | null; keyboard: boolean };

function Contents({ ticket, grip, actions }: { ticket: Ticket; grip?: ReactNode; actions?: Actions }) {
  const t = useTranslate();
  return <>
    <div className="flex flex-wrap items-center gap-1.5">
      {grip ?? <RiDraggable className="size-6 text-foreground-icon-tertiary" aria-hidden />}
      <bdi dir="ltr" className="text-caption-1-medium text-text-secondary">{ticket.id}</bdi>
      <Chip color={tones[ticket.priority]} variant="caption" className="ms-auto">{t(ticket.priority)}</Chip>
    </div>
    <Button variant="ghost" aria-label={t("Open") + " " + ticket.id} className={styles.open}
      onClick={() => actions?.edit(ticket)}><bdi dir="auto">{displayTicket(ticket, t).title}</bdi></Button>
    <p className={secondary}>{t(ticket.project)}</p>
    <div className="my-3 flex flex-wrap items-center gap-1.5">
      <Avatar size="xs" initials={ticket.owner[0]} color="blue" aria-hidden />
      <span className="text-caption-1-medium text-text-secondary">{t(ticket.owner.split(" ")[0])}{ticket.collaborators?.length ? " +" + ticket.collaborators.length : ""}</span>
      <RiChat1Line className="ms-auto size-4 text-foreground-icon-tertiary" aria-hidden />
      <span className="text-caption-1-medium">{ticket.comments.length}</span>
    </div>
    <div data-stage-menu>
      <Choice label={"Move " + ticket.id} options={lanes} value={ticket.lane}
        change={lane => { if (lane !== ticket.lane) actions?.move(ticket, { lane, index: Infinity }); }} />
    </div>
  </>;
}

function Card({ ticket, actions, picked, destination, keyboard, onKey }: {
  ticket: Ticket; actions: Actions; picked: boolean; destination: boolean; keyboard: boolean;
  onKey: (e: KeyboardEvent, ticket: Ticket) => void;
}) {
  const t = useTranslate();
  const { setNodeRef, setActivatorNodeRef, attributes, listeners } = useDraggable({ id: ticket.id });
  const reduced = useBoardMotion();
  return (
    <motion.article ref={setNodeRef} data-ticket={ticket.id} className={styles.ticket}
      data-picked={picked || undefined} data-destination={destination || undefined} layout={reduced || picked ? false : "position"}
      transition={{ layout: { duration: .18, ease: "easeOut" } }}
      onPointerDown={event => {
        const target = event.target as Element; // Leave the stage control to React Aria.
        if (keyboard || target.closest("[data-stage-menu]")) return;
        if (event.pointerType !== "mouse" && !target.closest("[data-grip]")) return;
        listeners?.onPointerDown(event);
      }}>
      <Contents ticket={ticket} actions={actions} grip={
        <Button {...attributes} ref={setActivatorNodeRef} variant="ghost" size="xs" leadingIcon={RiDraggable}
          data-grip={ticket.id} className={styles.grip} iconOnly aria-label={t("Drag") + " " + ticket.id}
          aria-pressed={picked} onKeyDown={e => onKey(e, ticket)} />
      } />
    </motion.article>
  );
}

function Lane({ lane, count, add, children }: {
  lane: string; count: number; add: () => void; children: ReactNode;
}) {
  const t = useTranslate();
  const { setNodeRef } = useDroppable({ id: lane });
  return (
    <section ref={setNodeRef} data-lane={lane} aria-label={t(lane)} className={styles.lane}>
      <div className="flex flex-wrap items-center gap-1.5 p-1">
        <span className="size-2 rounded-full" style={{ background: colors[lanes.indexOf(lane)] }} />
        <h2 className="text-body-medium text-text-primary">{t(lane)}</h2>
        <span className="text-caption-1-medium text-text-secondary">{count}</span>
        <Button className="ms-auto" size="xs" variant="ghost" leadingIcon={RiAddLine} iconOnly
          aria-label={t("New ticket") + " · " + t(lane)} onClick={add} />
      </div>
      <div className={styles.cards}>{children}</div>
      {!count && <p data-empty className="py-4 text-center text-body-2-regular text-text-secondary">{t("No matching tickets")}</p>}
    </section>
  );
}

function measure(board: HTMLElement) {
  const cells = new Map<string, Cell[]>();
  for (const lane of board.querySelectorAll<HTMLElement>("[data-lane]")) {
    cells.set(lane.dataset.lane!, Array.from(lane.querySelectorAll<HTMLElement>("[data-ticket]"), node => ({
      top: node.offsetTop, left: node.offsetLeft, width: node.offsetWidth, height: node.offsetHeight,
    })));
  }
  return cells;
}

function slotFrom({ collisions }: Pick<DragMoveEvent, "collisions">): Slot | null {
  return collisions?.[0]?.data?.slot ?? null;
}

export function TicketLanes({ rows, columns, order, actions, add, notice, announce }: {
  rows: Ticket[]; columns: string[]; order: string; actions: Actions; add: (lane: string) => void;
  notice: string; announce: (message: string) => void;
}) {
  const t = useTranslate();
  const [drag, setDrag] = useState<Drag>();
  const board = useRef<HTMLDivElement>(null);
  const cells = useRef(new Map<string, Cell[]>());
  const focusAfter = useRef<string | null>(null);
  const direction = useDirection();
  const rtl = direction === "rtl";
  const reduced = useBoardMotion();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));
  const contextId = useId();
  const released = useRef<{ x: number; y: number } | null>(null);
  const pointerId = useRef<number | null>(null);

  // The first move past the activation threshold can also be the last one.
  // Read the release before the sensor ends, even outside the board.
  useLayoutEffect(() => {
    const capture = (event: PointerEvent) => {
      if (event.pointerId === pointerId.current) released.current = { x: event.clientX, y: event.clientY };
    };
    window.addEventListener("pointerup", capture, true);
    return () => window.removeEventListener("pointerup", capture, true);
  }, []);

  function locate(ticket: Ticket, x: number, y: number): Slot | null {
    const root = board.current;
    if (!root) return null;
    const viewport = root.closest("[data-slot=shell-content]")?.getBoundingClientRect();
    if (viewport && (y < viewport.top || y > viewport.bottom)) return null;
    for (const node of root.querySelectorAll<HTMLElement>("[data-lane]")) {
      const rect = node.getBoundingClientRect();
      if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) continue;
      const lane = node.dataset.lane!;
      let index = insertionIndex(cells.current.get(lane) ?? [], x - rect.left, y - rect.top, rtl);
      if (ticket.lane === lane && index > ticketSlot(rows, ticket).index) index--;
      return destination(rows, ticket, lane, index, order);
    }
    return null;
  }

  const detect: CollisionDetection = ({ pointerCoordinates, active }) => {
    const ticket = rows.find(t => t.id === active.id);
    if (!pointerCoordinates || !ticket) return [];
    const slot = locate(ticket, pointerCoordinates.x, pointerCoordinates.y);
    return slot ? [{ id: slot.lane, data: { slot } }] : [];
  };

  function preview(event: DragMoveEvent) {
    const target = slotFrom(event);
    setDrag(old => !old || (old.target?.lane === target?.lane && old.target?.index === target?.index)
      ? old : { ...old, target });
  }

  function finish(target: Slot | null) {
    pointerId.current = null;
    if (!drag) return;
    if (drag.keyboard) focusAfter.current = drag.ticket.id;
    if (target) actions.move(drag.ticket, target);
    else announce("Move cancelled. " + drag.ticket.id + " stayed in " + drag.ticket.lane + ".");
    setDrag(undefined);
  }

  useLayoutEffect(() => {
    const root = board.current;
    if (drag?.keyboard) {
      root?.querySelector<HTMLElement>('[data-grip="' + drag.ticket.id + '"]')?.focus({ preventScroll: true });
      root?.querySelector<HTMLElement>("[data-destination]")?.scrollIntoView({ block: "nearest" });
    } else if (focusAfter.current) {
      const grip = root?.querySelector<HTMLElement>('[data-grip="' + focusAfter.current + '"]');
      grip?.focus({ preventScroll: true });
      grip?.scrollIntoView({ block: "nearest" });
      focusAfter.current = null;
    }
  }, [drag]);

  function onKey(event: KeyboardEvent, ticket: Ticket) {
    const confirm = event.key === " " || event.key === "Enter";
    if (!drag) {
      if (!confirm || event.repeat) return;
      event.preventDefault();
      setDrag({ ticket, target: ticketSlot(rows, ticket), keyboard: true });
      return;
    }
    if (!drag.keyboard || drag.ticket.id !== ticket.id || !drag.target) return;
    if (event.key === "Tab") { setDrag(undefined); return; }
    event.preventDefault();
    if (event.key === "Escape") return finish(null);
    if (confirm) { if (!event.repeat) finish(drag.target); return; }
    let { lane, index } = drag.target;
    const forward = rtl ? -1 : 1;
    switch (event.key) {
      case "ArrowUp": index--; break;
      case "ArrowDown": index++; break;
      case "Home": index = 0; break;
      case "End": index = Infinity; break;
      case "ArrowLeft": lane = columns[columns.indexOf(lane) - forward] ?? lane; break;
      case "ArrowRight": lane = columns[columns.indexOf(lane) + forward] ?? lane; break;
      default: return;
    }
    setDrag({ ...drag, target: destination(rows, ticket, lane, index, order) });
  }

  const target = drag?.target;
  const instructions = order === "Manual"
    ? t("Drag to reorder. Keyboard: Space to lift or drop, arrows to move, Esc to cancel.")
    : "Sorted by " + order.toLowerCase() + ". Move between stages only. Select Manual to reorder.";
  return (
    <DndContext id={contextId} sensors={sensors} collisionDetection={detect}
      autoScroll={{ threshold: { x: 0, y: .12 }, acceleration: 8, layoutShiftCompensation: false }}
      accessibility={{ screenReaderInstructions: { draggable: instructions } }}
      onDragStart={({ active, activatorEvent }) => {
        const ticket = rows.find(t => t.id === active.id);
        if (!ticket || !board.current) return;
        pointerId.current = activatorEvent instanceof PointerEvent ? activatorEvent.pointerId : null;
        released.current = null;
        cells.current = measure(board.current);
        setDrag({ ticket, keyboard: false, target: ticketSlot(rows, ticket) });
      }}
      onDragOver={preview} onDragMove={preview}
      onDragEnd={event => {
        const up = released.current;
        const ticket = rows.find(t => t.id === event.active.id);
        const slot = up && ticket ? locate(ticket, up.x, up.y) : slotFrom(event);
        finish(slot);
      }} onDragCancel={() => finish(null)}>
      <p className={cx(secondary, styles.notice)} role="status" aria-atomic="true">
        {drag ? drag.ticket.id + (target ? " · " + target.lane + " · Position " + (target.index + 1) : " · Release to cancel")
          : t(notice || instructions)}
      </p>
      <div ref={board} className={columns.length === 1 ? undefined : styles.columns}
        data-dragging={drag ? true : undefined} data-pointer={drag && !drag.keyboard ? true : undefined}
        onBlur={event => {
          if (drag?.keyboard && event.relatedTarget && event.target !== event.relatedTarget) setDrag(undefined);
        }}>
        {columns.map(lane => {
          const list = rows.filter(ticket => ticket.lane === lane);
          const here = drag && target?.lane === lane;
          const incoming = here && drag.ticket.lane !== lane;
          if (here && !incoming) {
            list.splice(list.findIndex(item => item.id === drag.ticket.id), 1);
            list.splice(target.index, 0, drag.ticket);
          }
          const cards = list.map(ticket => (
            <Card key={ticket.id} ticket={ticket} actions={actions} picked={drag?.ticket.id === ticket.id}
              destination={!!here && drag.ticket.id === ticket.id} keyboard={!!drag?.keyboard} onKey={onKey} />
          ));
          if (incoming) cards.splice(target.index, 0,
            <div key="incoming" data-destination inert aria-hidden className={cx(styles.ticket, styles.incoming)}>
              <Contents ticket={{ ...drag.ticket, lane }} />
            </div>);
          return <Lane key={lane} lane={lane} count={list.length} add={() => add(lane)}>{cards}</Lane>;
        })}
      </div>
      {typeof document !== "undefined" && createPortal(
        <DragOverlay dropAnimation={reduced ? null : { duration: 190, easing: "ease-out" }} className={styles.overlay}>
          {drag && !drag.keyboard ? <div dir={direction} inert aria-hidden data-ticket-preview={drag.ticket.id}
            className={cx(styles.ticket, styles.floating, !reduced && styles.tilt)}>
            <Contents ticket={target ? { ...drag.ticket, lane: target.lane } : drag.ticket} />
          </div> : null}
        </DragOverlay>, document.body)}
    </DndContext>
  );
}
