"use client";

import { useState } from "react";
import { RiStethoscopeLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { AppShell } from "@/components/application/app-shell/app-shell";
import { Choice } from "@/components/application/choice";
import { Panel, secondary } from "@/components/application/insights/panels";
import { ActivityCharts } from "@/components/application/insights/activity";
import { Records } from "@/components/application/insights/records";
import styles from "@/components/application/insights/insights.module.css";
import { PatientInfoCard } from "./patient-info-card";

const patients = [
  ["Ari Reed", "12 May 1990", "Male", "B+", "D. Gray"],
  ["Liv Wong", "04 Feb 1986", "Female", "A+", "K. Hill"],
  ["Maya Li", "19 Jul 1994", "Female", "O+", "D. Gray"],
  ["Sam Finn", "10 Apr 1988", "Male", "AB+", "R. Mills"],
  ["Tia Diaz", "27 Sep 1979", "Female", "B−", "K. Hill"],
].map(([name, born, gender, blood, doctor], i) => ({ name, born, gender, blood, doctor, id: i + 1 }));
const reminders = ["Confirm appointment", "Update contact information", "Review activity log"];

export function MedicalProfile() {
  const [patient, choose] = useState(patients[0]);
  const [checked, setChecked] = useState<string[]>([]);
  const select = (value: string) => choose(patients.find(p => p.name === value)!);
  return <AppShell title="Medical profile" icon={RiStethoscopeLine} showOffer={false}>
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
        <ActivityCharts sample={patient.id} />
      </div>
      <Records title="Patients" groups={["D. Gray","K. Hill","R. Mills"]} columns={["Patient","Record","Birth date","Doctor","Profile"]}
        rows={patients.map(p => ({ id: p.id, text: p.name + " " + p.doctor + " P-10" + p.id, group: p.doctor,
          cells: [p.name, "P-10" + p.id, p.born, p.doctor, <Button key={p.id} size="small" variant="secondary"
            aria-label={"Open " + p.name} disabled={patient.id === p.id} onClick={event => {
              choose(p);
              event.currentTarget.closest("[data-slot=shell-content]")?.scrollTo({ top: 0 });
            }}>{p.id === patient.id ? "Selected" : "View"}</Button>] }))} />
    </div>
  </AppShell>;
}
