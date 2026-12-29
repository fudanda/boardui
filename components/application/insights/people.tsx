"use client";

import { useState } from "react";
import { RiTeamLine, RiUserAddLine, RiLogoutBoxLine, RiHeartLine } from "@remixicon/react";
import { AppShell } from "@/components/application/app-shell/app-shell";
import { Choice } from "@/components/application/choice";
import { Avatar } from "@/components/base/avatar/avatar";
import { BarList, Panel, StageBars, percent, secondary } from "./panels";
import { TimeSeries } from "./timeseries";
import { RadarCard } from "./polar";
import { Metrics, Records } from "./records";
import { employees, hrReport, months, teams } from "./business";
import styles from "./insights.module.css";

const offices = [...new Set(employees.map(e => e.office))];
const date = (m: number) => m > 0 ? months[m - 1] + " 2026" : months[11 + m] + " 2025";

export function People() {
  const [team, setTeam] = useState("All teams");
  const [period, setPeriod] = useState("6 months");
  const span = parseInt(period);
  const { list, active, hires, exits, trend, engagement } = hrReport(team, span);
  const rank = (keys: string[], prop: "team" | "office") => keys.map(label => ({
    label, value: active.filter(e => e[prop] === label).length,
  })).filter(item => item.value).sort((a, b) => b.value - a.value);
  const axes = ["Trust", "Growth", "Support", "Clarity", "Purpose", "Balance"].map((label, i) => ({
    label, max: 100, current: (engagement ?? 0) + [7, -8, 5, -5, 9, -8][i],
    previous: 65 + (i * 13 + span) % 24,
  }));
  const stages = ["Applicants", "Reviewed", "Interviews", "Offers", "Joined"].map((label, i) => ({
    label, value: hires.length * [12, 8, 5, 2, 1][i],
  }));
  return <AppShell title="HR management" icon={RiTeamLine} showOffer={false}>
    <div className={styles.content}>
      <div className={styles.filters}>
        <Choice label="Department" options={["All teams", ...teams]} value={team} change={setTeam} />
        <Choice label="HR period" options={["3 months", "6 months", "12 months"]} value={period} change={setPeriod} />
        <span className={secondary}>Workforce snapshot · Dec 31, 2026 · Sample data</span>
      </div>
      <Metrics items={[
        ["Headcount", String(active.length), RiTeamLine, "Currently employed"],
        ["New hires", String(hires.length), RiUserAddLine, period],
        ["Departures", String(exits.length), RiLogoutBoxLine, period],
        ["Engagement", percent(engagement === null ? null : engagement / 100), RiHeartLine, "Current survey"],
      ]} />
      {list.length ? <>
        <div className={styles.grid}>
          <Panel title="Latest hires" description={hires.length + " joined in " + period}>
            {hires.slice(-5).reverse().map(e => <div key={e.id} className="flex items-center gap-3">
              <Avatar initials={e.name[0]} color={e.id % 2 ? "blue" : "lime"} />
              <div className="flex-1 text-body-medium">{e.name}<p className={secondary}>{e.team} · {e.office}</p></div>
              <span className={secondary}>{date(e.joined)}</span>
            </div>)}
          </Panel>
          <StageBars title="Recruiting pipeline" unit="applicants" stages={stages} />
          <RadarCard title="Engagement" axes={axes} />
          <TimeSeries title="Team changes" kind="dual" labels={["Hires", "Exits"]} rows={trend} />
        </div>
        <BarList title="Headcount" groups={{ Team: rank(teams, "team"), Office: rank(offices, "office") }} />
        <Records key={team} title="Employees" columns={["Name", "Team", "Office", "Joined", "Status"]}
          groups={["Active", "Departed"]} rows={list.map(e => ({ id: e.id, text: [e.name, e.team, e.office].join(" "),
            group: e.left ? "Departed" : "Active", cells: [e.name, e.team, e.office, date(e.joined), e.left ? "Left " + date(e.left) : "Active"] }))} />
      </> : <Panel title="No employees"><p className={secondary}>Select another department to view its report.</p></Panel>}
    </div>
  </AppShell>;
}
