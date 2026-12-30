"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { memo, useState } from "react";
import { Button } from "@/components/base/buttons/button";
import { hash, MONTHS, ringPct, YEAR, type SelectedDay } from "@/components/application/medical/medical-data";
import { WeekRangePill } from "@/components/application/medical/week-range-pill";
import { ScrollFade, useScrollFade } from "@/components/foundations/scroll-fade/scroll-fade";
import { useDirection } from "@/components/foundations/direction/direction";
import { cx } from "@/utils/cx";
import { Arc, KeyRow, useInspect } from "./chart-parts";
import { colors, count, NumberValue, Panel, percent, secondary } from "./panels";
import { fraction } from "./analytics-model";
import { dateLabel, dayMs, lastDay, sleepSample, weekDates, weekTotal, type DaySteps, type Sleep } from "./activity-model";
import styles from "./advanced.module.css";

const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const goals = [
  { label: "Move", color: colors[3], target: 600, unit: "kcal" },
  { label: "Exercise", color: colors[1], target: 45, unit: "min" },
  { label: "Running", color: colors[4], target: 8, unit: "km" },
];
function measures({ month, day }: SelectedDay, sample = 0) {
  return goals.map((goal, i) => {
    const scale = i === 2 ? 10 : 1;
    const value = Math.round(ringPct(month, day, i, sample) * goal.target * scale) / scale;
    return { ...goal, value, portion: fraction(value, goal.target) };
  });
}

function Rings({ rows, inspect }: { rows: ReturnType<typeof measures>; inspect?: ReturnType<typeof useInspect> }) {
  return <svg aria-hidden className="w-full" viewBox="0 0 200 200">
    {rows.map((row, i) => <Arc key={row.label} r={87 - i * 24} width={20} portion={row.portion} color={row.color}
      dim={inspect?.active !== undefined && inspect.active !== i} events={inspect?.pointer(i)} />)}
  </svg>;
}

export function ActivityRings({ selected, sample = 0 }: { selected: SelectedDay; sample?: number }) {
  const t = useTranslate();
  const inspect = useInspect();
  const rows = measures(selected, sample);
  const row = inspect.active === undefined ? null : rows[inspect.active];
  return <Panel title={t("Activity rings")} value={row ? row.label + " · " + percent(row.portion) : dateLabel(Date.UTC(YEAR, selected.month, selected.day))}
    description={row ? dateLabel(Date.UTC(YEAR, selected.month, selected.day)) : t("Daily goals · Select a day in the calendar")}>
    <div className={styles.split}>
      <div className={styles.dial}><Rings rows={rows} inspect={inspect} /></div>
      <div className={styles.keys}>
        {rows.map((r, i) => <KeyRow key={r.label} color={r.color} label={t(r.label)} inspect={inspect} index={i}
          value={count(r.value) + " / " + r.target + " " + t(r.unit)} />)}
      </div>
    </div>
  </Panel>;
}

export const MostActiveDays = memo(function MostActiveDays({ selected, onSelect, sample = 0 }: {
  sample?: number;
  selected: SelectedDay; onSelect: (day: SelectedDay) => void;
}) {
  const t = useTranslate();
  const [months, setMonths] = useState(3);
  const [visible, setVisible] = useState(11);
  const fade = useScrollFade();
  const rtl = useDirection() === "rtl";
  const selectedDate = Date.UTC(YEAR, selected.month, selected.day);
  return <Panel title="Most active days" value={<span className="inline-flex rounded-full bg-background-primary-default px-3 py-1 text-headline-medium shadow-xs">{t(MONTHS[visible] + " " + YEAR)}</span>}
    description={"Selected · " + dateLabel(selectedDate)}>
    <div className={cx(styles.month, "text-center", secondary)}>
      {labels.map(label => <span key={label}>{t(label.slice(0, 2))}</span>)}
    </div>
    <div className="relative">
      <div className={styles.history} role="group" aria-label={t("Activity history")} onScroll={event => {
        fade.onScroll(event);
        const root = event.currentTarget;
        const current = Array.from(root.querySelectorAll<HTMLElement>("[data-month]"))
          .findLast(node => node.offsetTop <= root.scrollTop + 36);
        setVisible(Number(current?.dataset.month ?? 11));
        if (root.scrollTop + root.clientHeight >= root.scrollHeight - 48 && months < 12) setMonths(months + 1);
      }}>
        {Array.from({ length: months }, (_, index) => {
          const month = 11 - index;
          const days = new Date(Date.UTC(YEAR, month + 1, 0)).getUTCDate();
          const offset = (new Date(Date.UTC(YEAR, month, 1)).getUTCDay() + 6) % 7;
          return <div className={styles.month} data-month={month} key={month}>
            {index > 0 && <p className="col-span-full py-2 text-body-medium">{t(MONTHS[month])}</p>}
            {Array.from({ length: days }, (_, i) => {
              const item = { month, day: i + 1 };
              const date = Date.UTC(YEAR, month, i + 1);
              return <Button key={date} variant="ghost" className={styles.day} aria-label={t(dateLabel(date))}
                data-date={date} aria-pressed={date === selectedDate} tabIndex={date === selectedDate ? 0 : -1}
                style={{ gridColumnStart: i === 0 ? offset + 1 : undefined }} onClick={() => onSelect(item)}
                onKeyDown={event => {
                  const step: Record<string, number> = { ArrowLeft: rtl ? 1 : -1, ArrowRight: rtl ? -1 : 1, ArrowDown: 7, ArrowUp: -7 };
                  if (!(event.key in step)) return;
                  event.preventDefault();
                  const next = date + step[event.key] * dayMs;
                  if (next < Date.UTC(YEAR, 0, 1) || next > lastDay) return;
                  const root = event.currentTarget.closest('[role="group"]');
                  const needed = 12 - new Date(next).getUTCMonth();
                  if (needed > months) setMonths(needed);
                  requestAnimationFrame(() => root?.querySelector<HTMLElement>('[data-date="' + next + '"]')?.focus());
                }}>
                <Rings rows={measures(item, sample)} />
                <span className="text-caption-1-medium">{i + 1}</span>
              </Button>;
            })}
          </div>;
        })}
      </div>
      <ScrollFade progress={fade.progress} surfaceClassName={styles.fade} />
    </div>
  </Panel>;
});

function WeekPicker({ offset, change }: { offset: number; change: (offset: number) => void }) {
  const dates = weekDates(offset);
  const short = (n: number) => MONTHS[new Date(n).getUTCMonth()].slice(0, 3) + " " + new Date(n).getUTCDate();
  return <WeekRangePill label={short(dates[0]) + " – " + short(dates[6])} className={styles.week}
    prevDisabled={offset <= -52} nextDisabled={offset >= 0} onPrev={() => change(offset - 1)} onNext={() => change(offset + 1)} />;
}

type WeekProps = { offset: number; change: (offset: number) => void };
export function SleepScore({ sleep, ...week }: WeekProps & { sleep: Sleep }) {
  const t = useTranslate();
  const inspect = useInspect();
  const { duration, quality, regularity, score } = sleep;
  const items = [
    { label: "Duration", value: duration, max: 480, text: duration === null ? "—" : Math.floor(duration / 60) + "h " + duration % 60 + "m" },
    { label: "Quality", value: quality, max: 100, text: quality === null ? "—" : quality + "%" },
    { label: "Regularity", value: regularity, max: 100, text: regularity === null ? "—" : regularity + "%" },
  ];
  const current = inspect.active === undefined ? null : items[inspect.active];
  return <Panel title={t("Sleep score")} value={current?.text ?? (score === null ? "No score" : <><NumberValue value={score} /> / 100</>)}
    description={current?.label ?? "Weekly summary · " + new Date(weekDates(week.offset)[0]).getUTCFullYear()}
    tools={<WeekPicker {...week} />}>
    <div className={styles.split}>
      <div className={styles.dial}>
        <svg aria-hidden viewBox="0 0 200 200" className="w-full">
          {items.map((item, i) => <Arc key={item.label} r={85} width={16} start={140 + i * 98} sweep={84}
            color={colors[i]} portion={item.value === null ? null : fraction(item.value, item.max)}
            dim={!!current && item !== current} events={inspect.pointer(i)} />)}
        </svg>
        <span className={styles.center}><span className="text-title-1-medium">{score ?? "—"}</span></span>
      </div>
      <div className={styles.keys}>
        {items.map((item, i) => <KeyRow key={item.label} index={i} label={t(item.label)} color={colors[i]} value={item.text} inspect={inspect} />)}
      </div>
    </div>
    <p className={secondary}>{t("Sample scores · Duration uses an 8-hour target.")}</p>
  </Panel>;
}

export function StepsChart({ days, ...week }: WeekProps & { days: DaySteps[] }) {
  const t = useTranslate();
  const inspect = useInspect();
  const total = weekTotal(days);
  const max = Math.max(1, ...days.map(d => d.date <= lastDay ? d.value ?? 0 : 0));
  const current = inspect.active === undefined ? null : days[inspect.active];
  const value = (d: DaySteps) => d.date > lastDay ? "Upcoming" : d.value === null ? "Not synced" : count(d.value);
  return <Panel title={t("Steps chart")} value={current ? value(current) : total.value === null ? "—" : <NumberValue value={total.value} />}
    description={current ? dateLabel(current.date) : "Weekly steps · " + total.synced + " of 7 days synced"}
    tools={<WeekPicker {...week} />}>
    <div className={styles.bars}>
      {days.map((d, i) => <Button key={i} variant="ghost" className={styles.bar}
        aria-label={t(dateLabel(d.date) + " · " + value(d))} data-active={inspect.active === i || undefined} {...inspect.control(i)}>
        <span className={styles.track}>
          {d.date <= lastDay && d.value !== null ? <span className={styles.fill} style={{ height: 100 * d.value / max + "%" }} /> :
            <span className="mb-2 text-caption-1-medium">{d.date > lastDay ? "…" : "–"}</span>}
        </span>
        <span className="text-caption-1-medium">{t(labels[i])}</span>
      </Button>)}
    </div>
    <p className={secondary}>{t("A dash means no sync. Dots mark upcoming days.")}</p>
  </Panel>;
}

export function ActivityCharts({ sample = 0 }: { sample?: number } = {}) {
  const [selected, select] = useState<SelectedDay>({ month: 11, day: 15 });
  const [offset, change] = useState(-1);
  const days = weekDates(offset).map(date => ({
    date, value: date > lastDay || date === lastDay - dayMs ? null : Math.round(2600 + hash(date / dayMs + sample * 1000) * 11500),
  }));
  return <>
    <MostActiveDays sample={sample} selected={selected} onSelect={select} />
    <ActivityRings sample={sample} selected={selected} />
    <SleepScore offset={offset} change={change} sleep={sleepSample(offset, sample)} />
    <StepsChart offset={offset} change={change} days={days} />
  </>;
}
