"use client";

import { useId, useRef, useState, type PointerEvent } from "react";
import {
  RiArrowDownLine, RiArrowUpLine, RiDraggable, RiFileListLine,
  RiFolderOpenLine, RiLockLine,
} from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { ActionMenu } from "@/components/base/buttons/action-menu";
import { useDirection } from "@/components/foundations/direction/direction";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { cx } from "@/utils/cx";
import { canPlace, flatten, indexItems, moveItem, type SortableItem, type SortMove } from "./model";

export interface SortableProps {
  label: string;
  items: readonly SortableItem[];
  onChange: (next: readonly SortableItem[], move: SortMove) => void;
  canMove?: (move: SortMove) => boolean;
  className?: string;
}

export function SortableList(props: SortableProps) {
  return <Sorter {...props} tree={false} />;
}

export function SortableTree(props: SortableProps) {
  return <Sorter {...props} tree />;
}

function Sorter({ label, items, onChange, canMove, className, tree }: SortableProps & { tree: boolean }) {
  const t = useTranslate();
  const direction = useDirection();
  const description = useId();
  const root = useRef<HTMLOListElement>(null);
  const drag = useRef<{ id: string; pointer: number; x: number; y: number } | null>(null);
  const [pending, setPending] = useState<SortMove | null>(null);
  const [notice, setNotice] = useState("");
  const rows = flatten(items);
  const lookup = indexItems(rows);
  const labels = new Map(rows.map(({ item }) => [item.id, item.label]));
  const valid = (move: SortMove) => canPlace(lookup, move) && (canMove?.(move) ?? true);
  const describe = (move: SortMove) => [
    labels.get(move.id), t({ before: "Move before", after: "Move after", inside: "Move into" }[move.position]), labels.get(move.target),
  ].join(" · ");

  function apply(move: SortMove) {
    if (!valid(move)) return;
    onChange(moveItem(items, move), move);
    setNotice(describe(move));
  }

  function destination(event: PointerEvent<HTMLButtonElement>): SortMove | null {
    const start = drag.current;
    if (!start || start.pointer !== event.pointerId ||
      Math.hypot(event.clientX - start.x, event.clientY - start.y) < 4) return null;
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>("[data-sort-item]");
    if (!target || target.parentElement !== root.current) return null;
    const id = target.dataset.sortItem!;
    const rect = target.getBoundingClientRect();
    const ratio = (event.clientY - rect.top) / rect.height;
    const accepts = tree && lookup.get(id)?.item.children;
    const sourceIndex = rows.findIndex(row => row.item.id === start.id);
    const targetIndex = rows.findIndex(row => row.item.id === id);
    const position = accepts && ratio > 0.24 && ratio < 0.76 ? "inside"
      : ratio < 0.4 || (ratio <= 0.6 && sourceIndex > targetIndex) ? "before" : "after";
    return { id: start.id, target: id, position };
  }

  function cancel() {
    drag.current = null;
    setPending(null);
  }

  const permitted = pending && valid(pending);
  return <div data-slot={tree ? "sortable-tree" : "sortable-list"} className={cx("grid min-w-0 gap-2", className)}>
    <p id={description} className="text-body-2-regular text-text-secondary">
      {t(tree ? "Drag onto a folder or use arrow keys to move and nest items." : "Drag or use the up and down arrows to reorder.")}
    </p>
    <ol ref={root} aria-label={label} className="grid min-w-0 grid-cols-1">
      {rows.map(({ item, ancestors, siblings, index, locked }) => {
        const { id } = item;
        const previous = siblings[index - 1];
        const next = siblings[index + 1];
        const parent = ancestors.at(-1);
        const move = (target: string, position: SortMove["position"]) => ({ id, target, position });
        const up = previous && move(previous.id, "before");
        const down = next && move(next.id, "after");
        const indent = previous?.children && move(previous.id, "inside");
        const outdent = parent !== undefined ? move(parent, "after") : undefined;
        const keys: Record<string, SortMove | undefined> = {
          ArrowUp: up, ArrowDown: down,
          ArrowLeft: direction === "rtl" ? indent : outdent,
          ArrowRight: direction === "rtl" ? outdent : indent,
        };
        const actions = [
          { id: "up", label: t("Move up"), move: up },
          { id: "down", label: t("Move down"), move: down },
          { id: "in", label: t("Indent"), move: indent },
          { id: "out", label: t("Outdent"), move: outdent },
        ].flatMap(action => {
          const m = action.move;
          return m && valid(m) ? [{ id: action.id, label: action.label, run: () => apply(m) }] : [];
        });
        const hint = pending?.target === id && pending.position;
        const Icon = item.children ? RiFolderOpenLine : RiFileListLine;
        return <li key={id} data-sort-item={id} className={cx(
          "relative min-w-0 border-y-2 border-transparent py-0.5",
          permitted && hint === "before" && "border-t-accent-500",
          permitted && hint === "after" && "border-b-accent-500",
        )} style={{ paddingInlineStart: tree ? Math.min(ancestors.length, 5) * 1.25 + "rem" : undefined }}>
          <div className={cx("flex min-w-0 items-center gap-2 rounded-xl border border-border-button-default bg-background-primary-default p-2",
            pending?.id === id && "opacity-60",
            hint && permitted && hint === "inside" && "border-accent-500 bg-accent-500/10",
            hint && !permitted && pending?.id !== id && "border-border-error-default")}>
            <Button size="small" variant="ghost" iconOnly leadingIcon={locked ? RiLockLine : RiDraggable}
              aria-label={t("Reorder") + " · " + item.label} aria-describedby={description}
              disabled={locked} className="shrink-0 touch-none cursor-grab active:cursor-grabbing"
              onPointerDown={event => {
                if (locked || event.button !== 0 || !event.isPrimary) return;
                drag.current = { id, pointer: event.pointerId, x: event.clientX, y: event.clientY };
                event.currentTarget.setPointerCapture(event.pointerId);
              }}
              onPointerMove={event => { if (drag.current) setPending(destination(event)); }}
              onPointerUp={event => {
                const m = destination(event);
                cancel();
                if (m) apply(m);
              }}
              onLostPointerCapture={cancel} onPointerCancel={cancel}
              onKeyDown={event => {
                if (event.key === "Escape") cancel();
                if (!Object.hasOwn(keys, event.key)) return;
                event.preventDefault();
                const m = keys[event.key];
                if (m) apply(m);
              }} />
            {tree && <Icon className="size-4 shrink-0 text-foreground-icon-secondary" aria-hidden />}
            <span className="min-w-0 flex-1 text-body-medium wrap-anywhere text-text-primary">
              {ancestors.length > 0 && <span className="sr-only">{ancestors.map(key => labels.get(key)).join(" / ")} / </span>}
              {item.label}
            </span>
            {tree ? <ActionMenu label={t("More actions") + " · " + item.label} actions={actions} /> :
              <div className="flex gap-1">
                <Button variant="ghost" iconOnly size="small" leadingIcon={RiArrowUpLine}
                  aria-label={t("Move up") + " · " + item.label} disabled={!up || !valid(up)} onClick={() => up && apply(up)} />
                <Button variant="ghost" iconOnly size="small" leadingIcon={RiArrowDownLine}
                  aria-label={t("Move down") + " · " + item.label} disabled={!down || !valid(down)} onClick={() => down && apply(down)} />
              </div>}
          </div>
        </li>;
      })}
    </ol>
    <output className="text-caption-1-medium text-text-secondary">
      {pending ? permitted ? describe(pending) : t("Move unavailable") : notice}
    </output>
  </div>;
}
