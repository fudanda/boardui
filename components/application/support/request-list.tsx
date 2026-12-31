"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { Choice } from "@/components/application/choice";
import { elapsedMinutes } from "@/components/application/relative-time";

import { useRef, useState } from "react";
import { RiCheckLine, RiChat3Line, RiFileCopyLine, RiMore2Fill, RiRestartLine } from "@remixicon/react";
import { Avatar } from "@/components/base/avatar/avatar";
import { Button, buttonStyles } from "@/components/base/buttons/button";
import { Dropdown, DropdownItem, DropdownPopover, DropdownTrigger } from "@/components/base/dropdown/dropdown";
import { Pagination } from "@/components/base/pagination/pagination";
import { SearchField } from "@/components/base/search-field/search-field";
import { Select, SelectItem } from "@/components/base/select/select";
import { Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from "@/components/base/table/table";
import { cx } from "@/utils/cx";
import { agents, sampleSubject } from "./sample-tickets";
import { StatusChips } from "./request-dialogs";
import { requestPage, statuses, type Ticket } from "./tickets";
import styles from "./support.module.css";

function Actions({ ticket, view, toggle, notify }: {
  ticket: Ticket;
  view: () => void;
  toggle: () => void;
  notify: (message: string) => void;
}) {
  const t = useTranslate();
  const [open, setOpen] = useState(false);
  const solved = ticket.status === "Solved";
  const Icon = solved ? RiRestartLine : RiCheckLine;
  return (
    <Dropdown isOpen={open} onOpenChange={setOpen}>
      <DropdownTrigger aria-label={t("Actions for " + ticket.id)}
        className={cx(buttonStyles.base, buttonStyles.size.small, buttonStyles.iconOnlySize.small, buttonStyles.variant.secondary)}>
        <RiMore2Fill className={buttonStyles.icon.small} aria-hidden />
      </DropdownTrigger>
      <DropdownPopover aria-label={t("Request actions")} variant="compact" placement="bottom end" className="w-52">
        <DropdownItem onSelect={() => { setOpen(false); view(); }}>
          <RiChat3Line className="size-4" aria-hidden />{t("View conversation")}
        </DropdownItem>
        <DropdownItem onSelect={async () => {
          setOpen(false);
          try {
            await navigator.clipboard.writeText(ticket.id);
            notify("Copied " + ticket.id + ".");
          } catch {
            notify("Clipboard unavailable. Request ID · " + ticket.id);
          }
        }}>
          <RiFileCopyLine className="size-4" aria-hidden />{t("Copy request ID")}
        </DropdownItem>
        <DropdownItem onSelect={() => { setOpen(false); toggle(); }}>
          <Icon className="size-4" aria-hidden />{solved ? t("Reopen request") : t("Mark as solved")}
        </DropdownItem>
      </DropdownPopover>
    </Dropdown>
  );
}

export function RequestList({ tickets, view, toggle, notice, notify }: {
  tickets: Ticket[];
  view: (id: string) => void;
  toggle: (ticket: Ticket) => void;
  notice: string;
  notify: (message: string) => void;
}) {
  const t = useTranslate();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All statuses");
  const [page, setPage] = useState(1);
  const region = useRef<HTMLElement>(null);
  const [sort, order] = useState("Default");
  const ordered = sort === "Default" ? tickets : [...tickets].sort((a,b) =>
    (sort === "Newest" ? 1 : -1)*(elapsedMinutes(a.updated)-elapsedMinutes(b.updated)));
  const { rows, current, pages, total } = requestPage(ordered, status, query, page, t);

  function top() {
    region.current?.focus({ preventScroll: true });
    region.current?.scrollIntoView({ block: "start" });
  }

  function resetPage() {
    notify("");
    setPage(1);
  }

  return (
    <section ref={region} tabIndex={-1} data-slot="data-table" aria-label={t("Requests")}
      className={cx(styles.requests, "min-w-0 rounded-[var(--fanoquench-ui-panel-radius,var(--radius-3xl))] border border-border-table bg-background-primary-default outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-border-focus-ring")}>
      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <h2 className="text-headline-medium text-text-primary">{t("Requests")}</h2>
          <p role="status" className="text-body-2-regular text-text-secondary">
            {total} {total === 1 ? t("request") : t("requests")}{notice && " · " + notice}
          </p>
        </div>
        <div role="search" aria-label={t("Filter requests")} className={cx(styles.filters, "flex min-w-0 flex-wrap items-center gap-2")}>
          <Choice label={t("Order by update")} options={["Default","Newest","Oldest"]} value={sort} change={v => { order(v); resetPage(); }} />
          <Select aria-label={t("Filter by status")} selectedKey={status}
            onSelectionChange={value => { setStatus(String(value)); resetPage(); }}>
            {["All statuses", ...statuses].map(item => <SelectItem id={item} key={item}>{t(item)}</SelectItem>)}
          </Select>
          <SearchField aria-label={t("Search requests")} placeholder={t("Search")} shape="rounded" className="min-w-0 flex-1 sm:w-56 sm:flex-auto"
            value={query} onChange={text => { setQuery(text); resetPage(); }} />
        </div>
      </div>
      {total === 0 ? (
        <div className="flex flex-col items-center gap-3 border-t border-border-table p-8 text-center text-body-regular text-text-secondary">
          {t("No matching requests.")}
          <Button variant="secondary" onClick={() => { setStatus("All statuses"); setQuery(""); resetPage(); top(); }}>{t("Clear filters")}</Button>
        </div>
      ) : (
        <Table aria-label={t("Support requests")} className={styles.table}>
          <TableHeader>
            <TableColumn id="subject" isRowHeader>{t("Request")}</TableColumn>
            <TableColumn id="status">{t("Status")}</TableColumn>
            <TableColumn id="agent">{t("Assigned to")}</TableColumn>
            <TableColumn id="updated">{t("Updated")}</TableColumn>
            <TableColumn id="actions">{t("Actions")}</TableColumn>
          </TableHeader>
          <TableBody>
            {rows.map(ticket => (
              <TableRow key={ticket.id} id={ticket.id} textValue={sampleSubject(ticket, t)}>
                <TableCell>
                  <Button variant="ghost" className="h-auto max-w-full justify-start whitespace-normal bg-transparent p-0 text-start text-text-primary hover:underline"
                    aria-label={t("View " + ticket.id)} onClick={() => view(ticket.id)}>
                    <bdi className="block text-start [overflow-wrap:anywhere]">{sampleSubject(ticket, t)}</bdi>
                  </Button>
                  <bdi dir="ltr" className="block text-caption-1-medium text-text-secondary">{ticket.id}</bdi>
                </TableCell>
                <TableCell><StatusChips ticket={ticket} /></TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Avatar size="xs" src={agents[ticket.agent]} aria-hidden initials={ticket.agent[0]} />
                    {t(ticket.agent)}
                  </div>
                </TableCell>
                <TableCell><span className="text-body-2-regular text-text-secondary">{t(ticket.updated)}</span></TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-2">
                    {ticket.status === "Waiting on you" && (
                      <Button size="small" variant="secondary" aria-label={t("Reply to " + ticket.id)}
                        onClick={() => view(ticket.id)}>{t("Reply")}</Button>
                    )}
                    <Actions ticket={ticket} view={() => view(ticket.id)} toggle={() => toggle(ticket)} notify={notify} />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      {pages > 1 && (
        <div className="border-t border-border-table p-3">
            <Pagination page={current} totalPages={pages} onChange={value => { setPage(value); notify(""); top(); }} />
        </div>
      )}
    </section>
  );
}
