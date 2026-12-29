"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { RiRobot2Line } from "@remixicon/react";
import { AppShell } from "@/components/application/app-shell/app-shell";
import { LogRow, useLogMotion, useRevealTicker } from "@/components/application/agent-log/agent-log";
import { Button } from "@/components/base/buttons/button";
import { Chip } from "@/components/base/badges/chip";
import { Meter } from "@/components/base/meter/meter";
import { ProgressCircle } from "@/components/base/progress/progress";
import { BILLING_ACCOUNT } from "@/components/application/settings/settings-billing-data";
import { colors, count, Panel, secondary } from "@/components/application/insights/panels";
import styles from "@/components/application/insights/insights.module.css";
import { capacity, plan, values, type Answer, type Step } from "./run";
import { Questionnaire } from "./questionnaire";

export function AgentLimits({ tokens }: { tokens: number }) {
  const [details, setDetails] = useState(false);
  const [team, setTeam] = useState(false);
  const buckets = [{ label: "Instructions", value: 4600 }, { label: "Sample data", value: 18300 },
    { label: "Deferred tools", value: 1200 }, { label: "Run output", value: tokens }];
  const limit = 64000;
  const { used, free, over } = capacity(limit, buckets.map(b => b.value));
  const billing = BILLING_ACCOUNT;
  return (
    <Panel title="Usage & limits" value={count(used) + " / " + count(limit)} description="Context tokens · This run">
      <div className="flex h-3 overflow-hidden rounded-full bg-chart-track" aria-hidden>
        {buckets.map((b, i) => <span key={b.label} style={{ width: b.value / Math.max(used, limit) * 100 + "%", background: colors[i] }} />)}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={secondary}>{over ? count(over) + " over limit" : count(free) + " available"}</span>
        <Button size="small" variant="secondary" aria-expanded={details} onClick={() => setDetails(!details)}>Token details</Button>
      </div>
      {details && buckets.map((b, i) => <div key={b.label} className="flex items-center gap-2 text-body-2-regular">
        <span className="size-2 rounded-full" style={{ background: colors[i] }} />{b.label}
        <span className="ms-auto">{count(b.value)}</span>
      </div>)}
      <Meter label="Pro team · monthly credits" value={billing.creditsUsed} maxValue={billing.creditsIncluded}
        valueLabel={count(billing.creditsUsed) + " / " + count(billing.creditsIncluded)} />
      {details && <>
        <Meter label="5-hour window · resets at 16:00 UTC" value={Math.min(100,22+tokens/640)} maxValue={100} />
        <Meter label="Weekly · resets Monday" value={Math.min(100,46+tokens/6400)} maxValue={100} />
      </>}
      <p className={secondary}>Sample reset · {billing.creditsResetOn}. Pending usage is excluded. Replays do not consume credits.</p>
      <Button size="small" variant="secondary" aria-expanded={team} onClick={() => setTeam(!team)}>Member breakdown</Button>
      {team && [["Mertcan", 29320], ["John", 20180], ["Aspen", 11740]].map(([label, n]) =>
        <p key={label} className="flex justify-between text-body-2-regular">{label}<span>{count(Number(n))}</span></p>)}
    </Panel>
  );
}

type Status = "Ready" | "Running" | "Paused" | "Stopped" | "Completed";

export function TaskList({ steps, revealed }: { steps: Step[]; revealed: number }) {
  const [expanded, setExpanded] = useState(true);
  const reduce = useLogMotion();
  return (
    <Panel title="Task log" description={revealed + " events"} tools={
      <Button size="small" variant="secondary" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        {expanded ? "Hide history" : "Show history"}
      </Button>}>
      {!revealed && <p className={secondary}>Run a sample or submit the questionnaire to see the steps here.</p>}
      {expanded && <ol>{steps.slice(0, revealed).map((step, i) => (
        <LogRow key={step.id} first={!i} last={i === revealed - 1} reduce={reduce}>
          <div className="flex min-w-0 flex-col gap-1 py-2">
            <p className="text-body-medium">{step.title}</p>
            <p className={secondary}>{step.detail}</p>
            <div className="flex flex-wrap gap-2">
              <Chip color="blue" variant="caption"><bdi dir="ltr">{step.resource}</bdi></Chip>
              <span className={secondary}>{count(step.tokens)} tokens</span>
            </div>
          </div>
        </LogRow>
      ))}</ol>}
    </Panel>
  );
}

export function AgentProgress({ steps, revealed, status, seconds }: {
  steps: Step[]; revealed: number; status: Status; seconds: number;
}) {
  const [expanded, setExpanded] = useState(true);
  return (
    <Panel title="Run progress" description={revealed + " of " + steps.length + " steps · " + seconds + "s"}
      tools={<ProgressCircle size="lg" aria-label="Run progress" value={revealed} maxValue={steps.length} />}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span role="status" className="text-body-medium">{status}</span>
        <Button size="small" variant="secondary" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          {expanded ? "Collapse" : "Expand"}
        </Button>
      </div>
      {expanded && <ol className="grid gap-2">
        {steps.map((step, i) => <li key={step.id} className="flex min-w-0 items-center gap-2">
          <Chip color={i < revealed ? "lime" : i === revealed && status === "Running" ? "blue" : "neutral"}>
            {i < revealed ? "Done" : i === revealed && status === "Running" ? "Now" : i + 1}
          </Chip>
          <span className={secondary}>{step.title}</span>
        </li>)}
      </ol>}
    </Panel>
  );
}

const example = ["Campaign performance", "Key metrics", "Leadership"].map(item => ({ selected: [item], custom: "" }));

function Replay({ answers, status, change }: { answers: Answer[]; status: Status; change: (status: Status) => void }) {
  const steps = useMemo(() => plan(answers), [answers]);
  const running = status === "Running";
  const [seconds, setSeconds] = useState(0);
  const revealed = useRevealTicker({ total: steps.length, run: running, startDelay: 900, stepInterval: 1400,
    onComplete: () => { if (running || status === "Paused") change("Completed"); } });
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setSeconds(value => value + 1), 1000);
    return () => window.clearInterval(id);
  }, [running]);
  const tokens = steps.slice(0, revealed).reduce((sum, step) => sum + step.tokens, 0);
  const topic = values(answers[0])[0];
  return (
    <>
      <AgentProgress steps={steps} revealed={revealed} status={status} seconds={seconds} />
      <AgentLimits tokens={tokens} />
      <div className="grid min-w-0 content-start gap-4">
        <TaskList steps={steps} revealed={revealed} />
        {status === "Completed" && <Panel title="Sample brief" description={topic + " · " + values(answers[2])[0]}>
          {values(answers[1]).map((part, i) => <div key={i}>
            <p className="text-body-medium">{part}</p>
            <p className={secondary}>{part === "Risks" ? "Missing activity can distort comparisons. Check the reporting window." :
              part === "Next actions" ? "Assign a reviewer and agree on a follow-up date." :
              topic === "Campaign performance" ? "80 sample campaigns are available for channel and spend comparisons." :
              topic === "Team capacity" ? "24 of 30 seats are in use. Six are available." :
              topic === "Project delivery" ? "Three of the 15 sample tickets are complete. Three are in review." : "Review the scope with the intended audience."}</p>
          </div>)}
        </Panel>}
      </div>
    </>
  );
}

export function GuidedRun() {
  const [status, set] = useState<Status>("Ready");
  const [answers, capture] = useState<Answer[]>();
  return <div className="grid min-w-0 gap-3">
    {!answers ? <Questionnaire busy={false} onStart={a => { capture(a); set("Running"); }} /> : <>
      <Replay answers={answers} status={status} change={set} />
      <Button size="small" variant="secondary" onClick={() => { capture(undefined); set("Ready"); }}>
        {status === "Running" ? "Cancel brief" : "New brief"}
      </Button>
    </>}
  </div>;
}

export function Workbench() {
  const [status, setStatus] = useState<Status>("Ready");
  const [session, setSession] = useState({ id: 0, answers: example });
  const active = status === "Running" || status === "Paused";
  const region = useRef<HTMLDivElement>(null);
  function start(answers: Answer[]) {
    setSession(old => ({ id: old.id + 1, answers }));
    setStatus("Running");
    requestAnimationFrame(() => region.current?.querySelector<HTMLElement>('[aria-label="Run progress"]')?.scrollIntoView({ block: "nearest" }));
  }
  return (
    <AppShell title="AI workbench" icon={RiRobot2Line} showOffer={false} actions={active ? <>
      <Button variant="secondary" onClick={() => setStatus(status === "Running" ? "Paused" : "Running")}>{status === "Running" ? "Pause" : "Resume"}</Button>
      <Button variant="danger" onClick={() => setStatus("Stopped")}>Stop</Button>
    </> : <Button onClick={() => start(session.answers)}>{session.id ? "Replay" : "Run sample"}</Button>}>
      <p className={secondary}>Local simulation · Each run uses a snapshot of your answers. No model calls or external files.</p>
      <div ref={region} className={styles.content}>
        <div className={styles.grid}>
          <Questionnaire busy={active} onStart={start} />
          <Replay key={session.id} answers={session.answers} status={status} change={setStatus} />
        </div>
      </div>
    </AppShell>
  );
}
