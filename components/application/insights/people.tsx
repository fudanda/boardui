"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { useState } from "react";
import { RiTeamLine, RiUserAddLine, RiLogoutBoxLine, RiHeartLine } from "@remixicon/react";
import { AppShell } from "@/components/application/app-shell/app-shell";
import { Choice } from "@/components/application/choice";
import { Button } from "@/components/base/buttons/button";
import { Avatar } from "@/components/base/avatar/avatar";
import { BarList, Panel, StageBars, percent, secondary } from "./panels";
import { TimeSeries } from "./timeseries";
import { RadarCard } from "./polar";
import { Metrics, Records, Editor } from "./records";
import { employees, hrReport, months, teams } from "./business";
import styles from "./insights.module.css";

const offices = [...new Set(employees.map(e => e.office))];
const date = (m: number) => m > 0 ? months[m - 1] + " 2026" : months[11 + m] + " 2025";

const states = ["Active", "On leave", "Departed"];
const status = (e: typeof employees[number]) => e.left ? states[2] : states[Number(e.leave)];
const band = (salary: number) => salary < 80000 ? "Under $80k" : salary < 120000 ? "$80–120k" : "$120k+";

export function People() {
  const t = useTranslate();
  const [team, setTeam] = useState("All teams");
  const [period, setPeriod] = useState("6 months");
  const [staff, update] = useState(employees);
  const [batch, setBatch] = useState(0);
  const employeeName = (row: typeof employees[number]) =>
    employees[row.id]?.name === row.name ? t(row.name) : row.name;
  function save(item: typeof staff[number]) {
    update(prev => prev.some(e => e.id === item.id) ? prev.map(e => e.id === item.id ? item : e) : [...prev, item]);
  }
  function editor(item?: typeof staff[number]) {
    return <Editor label={item ? t("Edit") : t("Add employee")} title={item ? t("Edit employee") : t("Add employee")}
      fields={{ Name: { value: item ? employeeName(item) : "" }, Team: { value: item?.team ?? (team === "All teams" ? teams[0] : team), options: teams },
        Office: { value: item?.office ?? offices[0], options: offices }, Salary: { value: String(item?.salary ?? 80000) },
        Status: { value: item ? status(item) : "Active", options: states } }}
      check={d => /^[1-9]\d{2,6}$/.test(d.Salary) ? "" : "Enter an annual salary of 100–9,999,999 USD."}
      save={d => save({ ...(item ?? { id: Math.max(0,...staff.map(e => e.id))+1, joined: 12, score: 75, source: "Direct" }),
        name: item && employeeName(item) === d.Name ? item.name : d.Name, team: d.Team, office: d.Office, salary: Number(d.Salary), leave: d.Status === states[1],
        left: d.Status === states[2] ? item?.left ?? 12 : null })} />;
  }
  const span = parseInt(period);
  const { list, active, hires, exits, trend, engagement } = hrReport(team, span, staff);
  const start = Math.min(batch, Math.max(0, Math.ceil(hires.length / 5)-1)) * 5;
  const rank = (keys: string[], prop: "team" | "office" | "source") => keys.map(label => ({
    label, value: active.filter(e => e[prop] === label).length,
  })).filter(item => item.value).sort((a, b) => b.value - a.value);
  const axes = ["Trust", "Growth", "Support", "Clarity", "Purpose", "Balance"].map((label, i) => ({
    label, max: 100, current: (engagement ?? 0) + [7, -8, 5, -5, 9, -8][i],
    previous: 65 + (i * 13 + span) % 24,
  }));
  const stages = ["Applicants", "Reviewed", "Interviews", "Offers", "Joined"].map((label, i) => ({
    label, value: hires.length * [12, 8, 5, 2, 1][i],
  }));
  return <AppShell title={t("HR management")} icon={RiTeamLine} showOffer={false} actions={editor()}>
    <div className={styles.content}>
      <div className={styles.filters}>
        <Choice label={t("Department")} options={["All teams", ...teams]} value={team} change={v => { setTeam(v); setBatch(0); }} />
        <Choice label={t("HR period")} options={["3 months", "6 months", "12 months"]} value={period} change={v => { setPeriod(v); setBatch(0); }} />
        <span className={secondary}>{t("Workforce snapshot · Dec 31, 2026 · Sample data")}</span>
      </div>
      <Metrics items={[
        ["Headcount", String(active.length), RiTeamLine, "Currently employed"],
        ["New hires", String(hires.length), RiUserAddLine, period],
        ["Departures", String(exits.length), RiLogoutBoxLine, period],
        ["Engagement", percent(engagement === null ? null : engagement / 100), RiHeartLine, "Current survey"],
      ]} />
      <dl className="grid grid-cols-1 gap-3 rounded-2xl border border-border-button-default p-4 sm:grid-cols-3">
        {[
          ["Open roles", Math.max(0, (team === "All teams" ? 108 : 21) - active.length)],
          ["Time to hire", hires.length ? Math.round(hires.reduce((n,e) => n + 14 + e.id % 25,0)/hires.length) + " days" : "—"],
          ["Attrition", percent(list.length ? exits.length / list.length : null)],
        ].map(([label,value]) => <div key={label} className="flex flex-wrap items-center justify-between gap-2 px-2">
          <dt className={secondary}>{t(String(label))}</dt><dd className="text-headline-medium tabular-nums">{typeof value === "string" ? t(value) : value}</dd>
        </div>)}
      </dl>
      {list.length ? <>
        <div className={styles.grid}>
          <Panel title={t("Latest hires")} description={hires.length + " joined in " + period}>
            {hires.slice().reverse().slice(start,start+5).map(e => <div key={e.id} className="flex flex-wrap items-center gap-3">
              <Avatar initials={e.name[0]} color={e.id % 2 ? "blue" : "lime"} />
              <div className="flex-1 text-body-medium">{employeeName(e)}<p className={secondary}>{t(e.team)} · {t(e.office)}</p></div>
              <span className={secondary}>{t(date(e.joined))}</span>
            </div>)}
            <div className={styles.filters}>
              <Button size="small" variant="secondary" disabled={!start} onClick={() => setBatch(start/5-1)}>{t("Previous hires")}</Button>
              <Button size="small" variant="secondary" disabled={start+5 >= hires.length} onClick={() => setBatch(start/5+1)}>{t("Next hires")}</Button>
            </div>
          </Panel>
          <StageBars title={t("Recruiting pipeline")} unit="applicants" stages={stages} />
          <RadarCard title={t("Engagement")} axes={axes} />
          <TimeSeries title={t("Team changes")} kind="dual" labels={["Hires", "Exits"]} rows={trend} />
        </div>
        <BarList title={t("Headcount")} groups={{ Team: rank(teams, "team"), Office: rank(offices, "office"), Source: rank(["Referral","Direct","Recruiter"], "source") }} />
        <Records key={team} title={t("Employees")} columns={["Name", "Team", "Office", "Joined", "Salary", "Status", "Actions"]}
          groups={states} filters={{ departments: teams, salaries: ["Under $80k","$80–120k","$120k+"] }}
          remove={ids => update(staff.filter(e => !ids.includes(e.id)))}
          rows={list.map(e => ({ id: e.id, text: [e.name,employeeName(e),e.team,t(e.team),e.office,t(e.office)].join(" "), group: status(e),
            facets: [e.team,band(e.salary)], sort: [e.name,e.team,e.office,e.joined,e.salary,status(e)],
            cells: [employeeName(e),t(e.team),t(e.office),t(date(e.joined)),"$" + e.salary.toLocaleString("en-US"),
              <Choice key={e.id} label={t("Work status") + " · " + employeeName(e)} options={states} value={status(e)}
                change={v => save({ ...e, leave: v === states[1], left: v === states[2] ? 12 : null })} />, editor(e)] }))} />
      </> : <Panel title={t("No employees")}><p className={secondary}>{t("Select another department to view its report.")}</p></Panel>}
    </div>
  </AppShell>;
}
