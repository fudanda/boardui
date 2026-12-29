"use client";

import { useState } from "react";
import { RiStethoscopeLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { AppShell } from "@/components/application/app-shell/app-shell";
import { Choice } from "@/components/application/choice";
import { Panel, secondary } from "@/components/application/insights/panels";
import { ActivityCharts } from "@/components/application/insights/activity";
import { ImportantAlertsCard } from "./important-alerts-card";
import { Editor, Records } from "@/components/application/insights/records";
import styles from "@/components/application/insights/insights.module.css";
import { PatientInfoCard } from "./patient-info-card";

const statuses = ["Admitted","Outpatient","Discharged"];
const conditions = ["Stable","Recovering","In treatment"];
const initial = [
  ["Ari Reed", "12 May 1990", "Male", "B+", "D. Gray"],
  ["Liv Wong", "04 Feb 1986", "Female", "A+", "K. Hill"],
  ["Maya Li", "19 Jul 1994", "Female", "O+", "D. Gray"],
  ["Sam Finn", "10 Apr 1988", "Male", "AB+", "R. Mills"],
  ["Tia Diaz", "27 Sep 1979", "Female", "B−", "K. Hill"],
].map(([name, born, gender, blood, doctor], i) => ({ name, born, gender, blood, doctor, id: i + 1, status: statuses[i%3], condition: conditions[(i+1)%3], tags: ["Routine","Follow-up","Review"][i%3], visit: String(i*4+10) }));
const reminders = ["Confirm appointment", "Update contact information", "Review activity log"];

export function MedicalProfile() {
  const [patients, update] = useState(initial);
  const [active, choose] = useState(1);
  const patient = patients.find(p => p.id === active)!;
  const [reports, file] = useState<{ id: number; note: string }[]>([]);
  const edit = (row: typeof patient) => update(prev => prev.map(p => p.id === row.id ? row : p));
  const [checked, setChecked] = useState<string[]>([]);
  const select = (value: string) => choose(patients.find(p => p.name === value)!.id);
  return <AppShell title="Medical profile" icon={RiStethoscopeLine} showOffer={false} actions={<Editor label="File a report" title={"Report · " + patient.name}
    fields={{ Summary: { value: "" } }} save={draft => file([{ id: active, note: draft.Summary },...reports])} />}>
    <div className={styles.content}>
      <div className={styles.filters}>
        <Choice label="Patient" options={patients.map(p => p.name)} value={patient.name} change={select} />
        <p className={secondary}>Fictional records · Dec 2026 · No clinical interpretation</p>
      </div>
      <div key={patient.id} className={styles.grid}>
        <PatientInfoCard patient={patient} />
        <Panel title="Reminders" description={patient.name + " · December"}>
          {reminders.map((title, i) => {
            const id = patient.id + "-" + i;
            const done = checked.includes(id);
            return <div key={id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-background-primary-default p-3">
              <div><h3 className="text-body-medium">{title}</h3>
                <p className={secondary}>Dec {5 + i * 7 + patient.id} · {done ? "Reviewed" : "Pending"}</p></div>
              <Button variant="secondary" size="small" aria-pressed={done}
                onClick={() => setChecked(done ? checked.filter(k => k !== id) : [...checked, id])}>{done ? "Undo" : "Mark reviewed"}</Button>
            </div>;
          })}
        </Panel>
        <ImportantAlertsCard />
        <Panel title="Reports" description={patient.name + " · Demo only"}>
          <p>{patient.status} · {patient.condition} · {patient.tags} · Dec {patient.visit}</p>
          {reports.filter(r => r.id === active).map((r,i) => <p className="rounded-xl bg-background-primary-default p-3" key={i}>{r.note}</p>)}
        </Panel>
        <ActivityCharts sample={patient.id} />
      </div>
      <Records title="Patients" groups={["D. Gray","K. Hill","R. Mills"]} columns={["Patient","Record","Doctor","Admission","Condition","Tags","Next appointment","Actions"]}
        filters={{ statuses, conditions }}
        rows={patients.map(p => ({ id: p.id, text: p.name + " " + p.doctor + " P-10" + p.id, group: p.doctor,
          facets: [p.status,p.condition], sort: [p.name,p.id,p.doctor,p.status,p.condition,p.tags,Number(p.visit)],
          cells: [p.name, "P-10" + p.id,p.doctor,<Choice key={p.id} label={"Admission for " + p.name} options={statuses}
            value={p.status} change={status => edit({ ...p,status })} />, p.condition,p.tags,"Dec " + p.visit,
            <><Editor label="Edit" title={"Edit " + p.name} fields={{ Doctor: { value: p.doctor, options: ["D. Gray","K. Hill","R. Mills"] },
              Condition: { value: p.condition, options: conditions }, Tags: { value: p.tags },
              "Next appointment": { value: p.visit, options: Array.from({ length: 31 },(_,i)=>String(i+1)) } }}
              save={d => edit({ ...p,doctor: d.Doctor,condition: d.Condition,tags: d.Tags,visit: d["Next appointment"] })} />
            <Button key={p.id} size="small" variant="secondary"
            aria-label={"Open " + p.name} disabled={patient.id === p.id} onClick={event => {
              choose(p.id);
              event.currentTarget.closest("[data-slot=shell-content]")?.scrollTo({ top: 0 });
            }}>{p.id === patient.id ? "Selected" : "View chart"}</Button></>] }))} />
    </div>
  </AppShell>;
}
