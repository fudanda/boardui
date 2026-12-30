"use client";

import { useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { RiArrowRightUpLine, RiLockLine, RiRefreshLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Drawer } from "@/components/base/drawer/drawer";
import { Descriptions, StatusTag } from "@/components/base/feedback/details";
import { Empty, ErrorState, LoadingState } from "@/components/base/feedback/feedback";
import { Modal, ModalBody, ModalHeader } from "@/components/base/modal/modal";
import { SearchField } from "@/components/base/search-field/search-field";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

export interface DetailPanelProps {
  title: string;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  presentation?: "modal" | "drawer";
  groups?: readonly { title: string; items: ComponentProps<typeof Descriptions>["items"] }[];
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  children?: ReactNode;
}

export function DetailPanel({ title, isOpen, onOpenChange, presentation = "drawer", groups, loading, error,
  onRetry, children }: DetailPanelProps) {
  const Panel = presentation === "modal" ? Modal : Drawer;
  return <Panel size="lg" isOpen={isOpen} onOpenChange={onOpenChange}>
    <ModalHeader title={<span className="wrap-anywhere">{title}</span>} />
    <ModalBody>
      {loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={onRetry} /> :
        <div data-slot="entity-detail" className="grid min-w-0 grid-cols-1 gap-5">
          {groups?.map(group => <section key={group.title} className="grid min-w-0 gap-3">
            <h3 className="text-headline-medium text-text-primary">{group.title}</h3>
            <Descriptions items={group.items} />
          </section>)}
          {children}
        </div>}
    </ModalBody>
  </Panel>;
}

export type Entity = { id: string; label: string; description?: string; restricted?: boolean };

export function EntityReference({ entity, onOpen, onNavigate }: {
  entity: Entity; onOpen?: (id: string) => void; onNavigate?: (id: string) => void;
}) {
  const t = useTranslate();
  if (entity.restricted) return <StatusTag icon={RiLockLine}>{t("Access restricted")}</StatusTag>;
  const label = <bdi className="wrap-anywhere whitespace-normal">{entity.label}</bdi>;
  return <div data-slot="entity-reference" data-entity={entity.id} className="flex min-w-0 flex-wrap items-center gap-1">
    {onOpen ? <Button size="small" variant="ghost" className="h-auto min-w-0 max-w-full justify-start text-start text-accent-600"
      onClick={() => onOpen(entity.id)}>{label}</Button> : label}
    {onNavigate && <Button size="small" variant="ghost" iconOnly aria-label={t("Open record") + " · " + entity.label}
      title={t("Open record")} leadingIcon={RiArrowRightUpLine} onClick={() => onNavigate(entity.id)} />}
  </div>;
}

export interface RelationPanelProps {
  /** Change this key when the owning record or permission scope changes. */
  recordKey: string;
  label: string;
  groups: readonly { id: string; label: string }[];
  load: (groupId: string, signal: AbortSignal) => Promise<readonly Entity[]>;
  onOpen?: (id: string) => void;
  onNavigate?: (id: string) => void;
  /** Resolve labels from live locale data without refetching. */
  format?: (entity: Entity) => Entity;
}

export function RelationPanel(props: RelationPanelProps) {
  return <Relations key={props.recordKey} {...props} />;
}

function Relations({ label, groups, ...props }: RelationPanelProps) {
  const t = useTranslate();
  const [active, select] = useState(groups[0]?.id);
  const group = groups.find(g => g.id === active) ?? groups[0];
  return <section aria-label={label} data-slot="relation-panel" className="grid min-w-0 grid-cols-1 gap-3">
    <h3 className="text-headline-medium text-text-primary">{label}</h3>
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {groups.map(g => <Button key={g.id} size="small" aria-pressed={group.id === g.id}
        variant={group.id === g.id ? "primary" : "secondary"} className="h-auto max-w-full wrap-anywhere whitespace-normal"
        onClick={() => select(g.id)}>{g.label}</Button>)}
    </div>
    {group ? <GroupRecords key={group.id} {...props} groupId={group.id} /> : <Empty title={t("No related records")} />}
  </section>;
}

function GroupRecords({ groupId, load, format, onOpen, onNavigate }: Pick<RelationPanelProps,
  "load" | "format" | "onOpen" | "onNavigate"> & { groupId: string }) {
  const t = useTranslate();
  const [query, search] = useState("");
  const [attempt, reload] = useState(0);
  const [items, setItems] = useState<readonly Entity[] | "loading" | "failed">("loading");
  const loader = useRef(load);
  useLayoutEffect(() => { loader.current = load; });
  useLayoutEffect(() => {
    const request = new AbortController();
    const { signal } = request;
    setItems("loading");
    void Promise.resolve().then(() => {
      signal.throwIfAborted();
      return loader.current(groupId, signal);
    }).then(records => {
      if (!signal.aborted) setItems(records);
    }).catch(() => { if (!signal.aborted) setItems("failed"); });
    return () => request.abort();
  }, [groupId, attempt]);

  const refresh = () => reload(i => i + 1);
  const filter = query.trim().toLowerCase();
  const shown = typeof items === "string" ? [] : items.map(item =>
    !item.restricted && format ? format(item) : item
  ).filter(item => !filter || !item.restricted &&
    [item.label, item.description].some(text => text?.toLowerCase().includes(filter)));
  return <>
    <div className="flex min-w-0 items-center gap-2">
      <SearchField aria-label={t("Filter records")} placeholder={t("Filter records")} value={query}
        onChange={search} className="min-w-0 flex-1" />
      <Button iconOnly variant="secondary" leadingIcon={RiRefreshLine} aria-label={t("Refresh")}
        title={t("Refresh")} disabled={items === "loading"} onClick={refresh} />
    </div>
    {items === "loading" ? <LoadingState /> : items === "failed" ?
      <ErrorState message={t("Could not load related records")} onRetry={refresh} /> :
      shown.length ? <ul className="divide-y divide-separator-border">
        {shown.map(item => <li key={item.id} className="flex flex-wrap items-center justify-between gap-1 py-2">
          <EntityReference entity={item} onOpen={onOpen} onNavigate={onNavigate} />
          {!item.restricted && item.description && <bdi className="wrap-anywhere text-body-2-regular text-text-secondary">{item.description}</bdi>}
        </li>)}
      </ul> : <Empty filtered={!!filter} title={t(filter ? "No matching records" : "No related records")} />}
  </>;
}
