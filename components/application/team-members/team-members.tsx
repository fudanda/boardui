"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { memberName } from "./sample-team";

import { Choice } from "@/components/application/choice";
import { elapsedMinutes } from "@/components/application/relative-time";

import { useRef, useState } from "react";
import {
  RiArmchairLine, RiGroupLine, RiMailSendLine, RiShieldCheckLine, RiShieldUserLine,
} from "@remixicon/react";
import { AppShell } from "@/components/application/app-shell/app-shell";
import { StatCards, type Stat } from "@/components/application/dashboard/stat-cards";
import { Avatar } from "@/components/base/avatar/avatar";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Chip } from "@/components/base/badges/chip";
import { Button } from "@/components/base/buttons/button";
import { Pagination } from "@/components/base/pagination/pagination";
import { SearchField } from "@/components/base/search-field/search-field";
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";
import { Select, SelectItem } from "@/components/base/select/select";
import { Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from "@/components/base/table/table";
import { cx } from "@/utils/cx";
import { InviteMembers, MemberActions, RolePicker } from "./member-actions";
import { useWorkspace } from "@/components/application/team-settings/workspace";
import { SettingsNav } from "@/components/application/team-settings/shared";
import { counts, results, roles, updateTeam, type Person, type Status, type TeamAction } from "./team";
import styles from "./team-members.module.css";

const views: Status[] = ["Members", "Invited", "Deactivated"];

function metrics(team: ReturnType<typeof counts>): Stat[] {
  // Fixed previous-period sample values keep comparisons independent of filtering.
  function stat(icon: Stat["icon"], label: string, value: number, previous: number): Stat {
    const change = value - previous;
    return {
      icon, label, value: String(value), delta: (change > 0 ? "+" : "") + change,
      deltaColor: change === 0 ? "neutral" : change > 0 ? "lime" : "rose",
    };
  }
  return [
    stat(RiGroupLine, "Members", team.Members, 21),
    stat(RiArmchairLine, "Seats left", team.available, 9),
    stat(RiMailSendLine, "Pending invites", team.Invited, 2),
    stat(RiShieldUserLine, "Admins", team.admins, 4),
  ];
}

function Identity({ person }: { person: Person }) {
  const t = useTranslate();
  const { email, photo, role } = person;
  const name = memberName(person, t);
  const initials = name ? name.split(" ").map(part => part[0]).join("") : email[0].toUpperCase();
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <Avatar size="md" src={photo} initials={initials} color={photo ? "neutral" : "blue"} aria-hidden />
      <div className="flex min-w-0 flex-col gap-0.5">
        <div className="flex items-center gap-1.5">
          <bdi dir={name ? "auto" : "ltr"} className="truncate" title={name || email}>{name || email}</bdi>
          {role === "Owner" && <Chip variant="caption" color="gray">{t("You")}</Chip>}
        </div>
        <bdi dir={name ? "ltr" : "auto"} className="truncate text-caption-1-medium text-text-secondary">
          {name ? email : t("Invited by Mertcan")}
        </bdi>
      </div>
    </div>
  );
}

const messages = {
  deactivate: "Member deactivated.",
  reactivate: "Member reactivated.",
  remove: "Member removed.",
  resend: "Invite resent.",
  revoke: "Invite revoked.",
  role: "Role updated.",
  invite: "Pending invitations updated.",
};

async function saveDemo(people: Person[], action: TeamAction, capacity: number) {
  await new Promise(resolve => setTimeout(resolve, 250));
  return updateTeam(people, action, capacity);
}

export function TeamMembers({ save = saveDemo }: { save?: typeof saveDemo }) {
  const t = useTranslate();
  const { data: { people, billing }, update } = useWorkspace();
  const [view, setView] = useState<Status>("Members");
  const [role, setRole] = useState("All roles");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const region = useRef<HTMLElement>(null);
  const team = counts(people, billing.seats);
  const [sort, order] = useState("Default");
  const [chosen, select] = useState<string[]>([]);
  const ordered = sort === "Default" ? people : [...people].sort((a,b) => sort === "Member" ?
    (a.name || a.email).localeCompare(b.name || b.email) : elapsedMinutes(a.activity)-elapsedMinutes(b.activity));
  const { rows, matches, pages, current } = results(ordered, view, role, query, page, person => memberName(person, t));
  const filtered = !!query.trim() || role !== "All roles";

  function reset(next: Status) {
    select([]); setView(next);
    setQuery("");
    setRole("All roles");
    setPage(1);
    setNotice("");
  }

  function focusResults() {
    requestAnimationFrame(() => {
      region.current?.focus({ preventScroll: true });
      region.current?.scrollIntoView({ block: "start" });
    });
  }

  async function submit(action: TeamAction) {
    if (pending.current) throw new Error("Please wait for the current change to finish.");
    pending.current = true;
    setBusy(true);
    setNotice("");
    try {
      const next = await save(people, action, billing.seats);
      update("people", previous => previous === people ? next : previous);
      let message = messages[action.type];
      if (action.type === "invite") {
        reset("Invited");
        focusResults();
      } else {
        const updated = results(next, view, role, query, current, person => memberName(person, t));
        setPage(updated.current);
        if (!updated.matches.some(p => p.email === action.email)) {
          if (action.type === "role") message += " This person no longer matches the filter.";
          focusResults();
        }
      }
      setNotice(message);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return (
    <AppShell title={t("People")} heading={t("Team members")} icon={RiGroupLine} showOffer={false}
      actions={<InviteMembers people={people} capacity={billing.seats} available={team.available} submit={submit} busy={busy} />}>
      <SettingsNav active="people" />
      <StatCards stats={metrics(team)} className="gap-2 sm:gap-4" />
      <section aria-label={t("People")} data-slot="data-table" ref={region} tabIndex={-1}
        className={cx(styles.panel, "min-w-0 rounded-[var(--bui-panel-radius,var(--radius-3xl))] border border-border-table bg-background-primary-default outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-border-focus-ring")}>
        <div className="flex flex-wrap items-center justify-between gap-3 p-3">
          <SegmentedControl aria-label={t("Show")} selectedKeys={[view]} isDisabled={busy}
            className={styles.views} onSelectionChange={keys => {
              const next = views.find(v => keys.has(v));
              if (next && next !== view) reset(next);
            }}>
            {views.map(v => (
              <SegmentedControlItem key={v} id={v} className="min-w-0 gap-1.5">
                {t(v)}<span className="text-caption-1-medium text-text-secondary tabular-nums">{team[v]}</span>
              </SegmentedControlItem>
            ))}
          </SegmentedControl>
          <div className="flex flex-wrap items-center gap-2">
            <Choice label={t("Sort members")} value={sort} options={["Default","Member","Last active"]} change={v => { order(v); setPage(1); }} />
            {chosen.length > 0 && <Button size="small" variant="secondary" onClick={async () => {
              try { await navigator.clipboard.writeText(chosen.join(", ")); setNotice("Addresses copied"); }
              catch { setNotice("Clipboard unavailable"); }
            }}>{t("Copy")} {chosen.length} {t("addresses")}</Button>}
          </div>
          <div role="search" aria-label={t("Filter people")} className={cx(styles.filters, "flex min-w-0 flex-wrap items-center gap-2")}>
            <Select aria-label={t("Filter by role")} selectedKey={role} isDisabled={busy} onSelectionChange={key => {
              setRole(String(key)); setPage(1); setNotice("");
            }}>
              {["All roles", "Owner", ...roles].map(r => <SelectItem key={r} id={r}>{t(r)}</SelectItem>)}
            </Select>
            <SearchField aria-label={t("Search name or email")} placeholder={t("Search")} shape="rounded"
              className="min-w-0 flex-1 sm:w-60 sm:flex-auto" isDisabled={busy} value={query}
              onChange={value => { setQuery(value); setPage(1); setNotice(""); }} />
          </div>
        </div>
        <div role="status" aria-live="polite" className={cx("text-body-2-medium text-text-secondary",
          notice || filtered || busy ? "px-4 pb-3" : "sr-only")}>
          {filtered && <span className="me-2">{matches.length} {matches.length === 1 ? t("result") : t("results")} </span>}
          {busy ? t("Saving…") : t(notice)}
        </div>
        {rows.length === 0 ? (
          <div className="flex flex-col items-center gap-3 border-t border-border-table px-3 py-12 text-center text-body-regular text-text-secondary">
            <RiGroupLine className="size-6 text-foreground-icon-secondary" aria-hidden />
            {filtered ? t("No people match these filters.") : view === "Invited" ? t("No pending invitations.") : t("No deactivated members.")}
            {filtered && <Button variant="secondary" onClick={() => { reset(view); focusResults(); }}>{t("Clear filters")}</Button>}
          </div>
        ) : (
          <Table aria-label={t(view)} className={styles.table}>
            <TableHeader>
              <TableColumn id="member" isRowHeader>{t("Member")}</TableColumn>
              <TableColumn id="role">{t("Role")}</TableColumn>
              <TableColumn id="teams">{t("Teams")}</TableColumn>
              <TableColumn id="activity">{view === "Invited" ? t("Invited") : t("Last active")}</TableColumn>
              <TableColumn id="security">{t("Two-factor")}</TableColumn>
              <TableColumn id="actions">{t("Actions")}</TableColumn>
            </TableHeader>
            <TableBody>
              {rows.map(person => (
                <TableRow key={person.email} id={person.email} textValue={memberName(person, t) || person.email}>
                  <TableCell className={styles.identity}><div className="flex min-w-0 items-center gap-2">
                    <Checkbox slot={null} aria-label={t("Select") + " " + person.email} isSelected={chosen.includes(person.email)}
                      onChange={on => select(on ? [...chosen,person.email] : chosen.filter(s => s !== person.email))} />
                    <Identity person={person} /></div></TableCell>
                  <TableCell>
                    {person.role === "Owner" || view === "Deactivated" ? t(person.role) : (
                      <RolePicker name={memberName(person, t) || person.email} value={person.role} disabled={busy}
                        onChange={role => submit({ type: "role", email: person.email, role }).catch(e => setNotice(e.message))} />
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {person.teams.length ? person.teams.map(team => (
                        <Chip key={team} variant="caption" color="gray">{t(team)}</Chip>
                      )) : <span className="text-text-secondary">{t("No teams")}</span>}
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-body-2-regular text-text-secondary">
                      {person.activity !== "Active now" && !person.resends && (
                        <span className={styles.activity}>{view === "Invited" ? t("Invited") : t("Last active")} · </span>
                      )}
                      {person.resends ? t("Resent · ") : ""}{t(person.activity)}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-1.5">
                      <span className={styles.activity}>{t("2FA")}</span>
                      {view === "Invited" ? <Chip variant="caption" color="orange">{t("Pending")}</Chip> : (
                        <Chip variant="caption" color={person.twoFactor ? "lime" : "gray"}>
                          {person.twoFactor && <RiShieldCheckLine className="me-1 size-3" aria-hidden />}
                          {person.twoFactor ? t("On") : t("Off")}
                        </Chip>
                      )}
                    </span>
                  </TableCell>
                  <TableCell className="text-center">
                    {person.role !== "Owner" && <MemberActions person={person} submit={submit} busy={busy} notify={setNotice} />}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
        {pages > 1 && (
          <div className="border-t border-border-table p-3" inert={busy}>
            <Pagination page={current} totalPages={pages} onChange={value => {
              setPage(value); setNotice(""); focusResults();
            }} />
          </div>
        )}
      </section>
      <p className="text-caption-1-medium text-text-secondary">
        {t("Demo team · Changes reset on refresh. Invitations do not send email.")}
      </p>
    </AppShell>
  );
}
