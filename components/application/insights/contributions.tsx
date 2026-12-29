"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { useMemo, useState } from "react";
import { Choice } from "@/components/application/choice";
import { hash, MONTHS } from "@/components/application/medical/medical-data";
import { cx } from "@/utils/cx";
import { count, Panel, secondary } from "./panels";
import { dateLabel, dayMs, lastDay, yearGrid } from "./activity-model";
import styles from "./advanced.module.css";

const tones = {
  Forest: "var(--color-chart-2-active)", Coral: "var(--color-chart-3-active)", Sunlight: "var(--color-chart-4-active)",
  Mist: "var(--color-chart-1)", Mint: "var(--color-chart-2)", Lilac: "var(--color-chart-5)", Accent: "var(--color-accent-500)", Ocean: "var(--color-chart-1-active)", Iris: "var(--color-chart-5-active)" };
const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
function sample(date: number) {
  const n = hash(date / dayMs);
  return date > lastDay || n < .03 ? null : Math.floor(n ** 2 * 16);
}
function shade(value: number | null, color: string) {
  if (value === null) return "transparent";
  const amount = value === 0 ? 0 : Math.min(100,25 * Math.ceil(value / 4));
  return "color-mix(in srgb, " + color + " " + amount + "%, var(--color-chart-track))";
}

export function ContributionsCard({ read = sample }: { read?: (date: number) => number | null }) {
  const t = useTranslate();
  const [year, setYear] = useState("2026");
  const [start, setStart] = useState("Monday");
  const [tone, setTone] = useState("Accent");
  const [active, setActive] = useState<number>();
  const [hover, setHover] = useState<number>();
  const first = start === "Monday" ? 1 : 0;
  const dates = useMemo(() => yearGrid(Number(year), first), [year, first]);
  const values = useMemo(() => new Map(dates.flat().filter(d => d !== null).map(d => [d, read(d)])), [dates, read]);
  const total = Array.from(values.values()).reduce<number>((sum, n) => sum + (n ?? 0), 0);
  const history = Array.from(values.entries()).sort(([a],[b]) => a-b).map(([,n]) => n ?? 0);
  let streak = 0, best = 0;
  for (const n of history) { streak = n ? streak + 1 : 0; best = Math.max(best,streak); }
  const selected = hover ?? active;
  const value = selected === undefined ? total : values.get(selected);
  const color = tones[tone as keyof typeof tones];
  const initial = Date.UTC(Number(year), 0, 1);
  return (
    <Panel title={t("Contributions")} value={value == null ? "No data" : count(value)}
      description={selected === undefined ? "Contributions in " + year : dateLabel(selected)}
      tools={<div className="flex flex-wrap gap-2">
        <Choice label={t("Contribution year")} value={year} options={["2026", "2025", "2024"]}
          change={next => { setActive(undefined); setHover(undefined); setYear(next); }} />
        <Choice label={t("Week starts on")} value={start} options={["Monday", "Sunday"]} change={setStart} />
        <Choice label={t("Contribution palette")} value={tone} options={Object.keys(tones)} change={setTone} />
      </div>}>
      <div className={styles.yearScroll} dir="ltr">
        <div className={cx(styles.year, "text-caption-1-medium")} role="grid" aria-label={t("Daily contributions " + year)}
          style={{ gridTemplateColumns: "auto repeat(" + dates.length + ", minmax(0, 1fr))" }}>
          <div role="row" className="contents">
            {MONTHS.map((label, i) => {
              const col = dates.findIndex(week => week.includes(Date.UTC(Number(year), i, 1)));
              return <span key={label} role="columnheader" style={{ gridColumn: (col + 2) + " / span 3", gridRow: 1 }}>{t(label.slice(0, 3))}</span>;
            })}
          </div>
          {Array.from({ length: 7 }, (_, i) => (
            <div className="contents" role="row" key={i}>
              <span role="rowheader" style={{ gridColumn: 1, gridRow: i + 2 }}>{i % 2 === 0 && t(days[(first + i) % 7])}</span>
              {dates.map((week, col) => {
                const date = week[i];
                if (date === null) return null;
                const n = values.get(date) ?? null;
                return <span role="gridcell" key={date} data-date={date} data-missing={n === null || undefined}
                  aria-label={t(dateLabel(date) + " · " + (n === null ? "No data" : n + " contributions"))}
                  tabIndex={date === (active ?? initial) ? 0 : -1} aria-selected={date === selected}
                  className={styles.cell} style={{ gridColumn: col + 2, gridRow: i + 2, background: shade(n, color) }}
                  onMouseEnter={() => setHover(date)} onMouseLeave={() => setHover(undefined)}
                  onFocus={() => setActive(date)} onClick={event => event.currentTarget.focus()}
                  onKeyDown={event => {
                    const delta: Record<string, number> = { ArrowRight: 7, ArrowLeft: -7, ArrowUp: -1, ArrowDown: 1 };
                    if (event.key === "Escape") { setActive(undefined); setHover(undefined); return; }
                    if (!(event.key in delta) && event.key !== "Home" && event.key !== "End") return;
                    event.preventDefault();
                    const target = event.key === "Home" ? initial : event.key === "End" ? Date.UTC(Number(year), 11, 31) : date + dayMs * delta[event.key];
                    setHover(undefined);
                    event.currentTarget.closest('[role="grid"]')?.querySelector<HTMLElement>('[data-date="' + target + '"]')?.focus();
                  }} />;
              })}
            </div>
          ))}
        </div>
      </div>
      <div className={cx("flex flex-wrap items-center gap-1.5", secondary)}>
        <span className={styles.cell} data-missing />{t("No data")}
        <span className="ms-auto">{t("Less")}</span>
        {[0, 4, 8, 12, 16].map(n => <span key={n} className={styles.cell} style={{ background: shade(n, color) }} />)}
        {t("More activity")}
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[["Total",total],["Active days",history.filter(Boolean).length],["Peak",Math.max(0,...history)],["Longest streak",best]].map(([label,n]) =>
          <div key={label} className="rounded-xl bg-background-primary-default p-3"><p className={secondary}>{t(String(label))}</p>
            <span className="text-headline-medium">{count(Number(n))}</span></div>)}
      </div>
    </Panel>
  );
}
