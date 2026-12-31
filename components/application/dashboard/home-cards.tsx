"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { useState } from "react";
import { RiArrowLeftLine, RiArrowRightLine, RiCheckboxCircleLine, RiGroupLine, RiLoader4Line, RiTimeLine } from "@remixicon/react";
import { Avatar } from "@/components/base/avatar/avatar";
import { Button } from "@/components/base/buttons/button";
import { Select, SelectItem } from "@/components/base/select/select";
import { PHOTO_PEOPLE } from "@/components/application/data-table/customer-data";
import { cx } from "@/utils/cx";
import { StatGrid, type Metric } from "@/components/application/analytics/presentation";
import { change, ranges, type DashboardReport, type Period } from "./dashboard-data";
import { PeriodPicker, type PeriodControl } from "./earnings-chart-card";
import styles from "./home.module.css";

const positions = ["Engineer", "Product designer", "Researcher", "Developer", "Team lead", "UI designer", "Analyst", "DevOps engineer"];
const hires = PHOTO_PEOPLE.map((person, index) => ({
  ...person,
  title: positions[index],
  team: index % 2 ? "Design" : "Engineering",
  joined: ["Today", "Yesterday", "3 days ago", "Last week", "Last week", "2 weeks ago", "3 weeks ago", "Last month"][index],
}));

export function RecentHires() {
  const t = useTranslate();
  const [team, setTeam] = useState("FanoQuench team");
  const [page, setPage] = useState(0);
  const people = hires.filter(person => team === "FanoQuench team" || person.team === team);
  return (
    <section data-slot="recent-hires" aria-label={t("Recent hires")} className={cx(styles.card, "gap-3")}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-body-medium text-text-secondary">{t("Recent hires")}</h2>
          <p className="text-title-1-medium text-text-primary">{people.length}</p>
        </div>
        <Select size="sm" aria-label={t("Hiring team")} selectedKey={team}
          onSelectionChange={key => { setTeam(String(key)); setPage(0); }}>
          {["FanoQuench team", "Design", "Engineering"].map(item => <SelectItem key={item} id={item}>{t(item)}</SelectItem>)}
        </Select>
      </div>
      <ul aria-live="polite" className={cx(styles.hires, "grid flex-1 grid-cols-2 gap-2")}>
        {people.slice(page * 4, page * 4 + 4).map(person => (
          <li key={person.name} className="flex min-w-0 flex-col justify-center gap-2 rounded-(--fanoquench-ui-menu-item-radius) bg-background-inner-default p-2 shadow-2xs">
            <div className="flex min-w-0 items-center gap-2">
              <Avatar size="md" src={person.avatar} aria-hidden />
              <div className="min-w-0">
                <p className="text-body-medium text-text-primary">{t(person.name)}</p>
                <p className="text-caption-1-medium text-text-secondary">{t(person.joined)}</p>
              </div>
            </div>
            <span className="rounded-md bg-background-secondary-default px-2 py-1 text-center text-caption-1-medium text-text-secondary">
              {t(person.title)}
            </span>
          </li>
        ))}
      </ul>
      <div className="flex gap-2">
        <Button className="flex-1" size="small" variant="secondary" leadingIcon={RiArrowLeftLine} disabled={!page}
          aria-label={t("Previous hires")} onClick={() => setPage(page - 1)}>{t("Previous")}</Button>
        <Button className="flex-1" size="small" variant="secondary" trailingIcon={RiArrowRightLine} disabled={(page + 1) * 4 >= people.length}
          aria-label={t("Next hires")} onClick={() => setPage(page + 1)}>{t("Next")}</Button>
      </div>
    </section>
  );
}

export function CustomerMetrics({ totals, period, onSelect }: {
  totals: DashboardReport["totals"]; period: Period; onSelect: (key: keyof DashboardReport["totals"]["current"]) => void;
}) {
  function metric(key: keyof typeof totals.current, label: string, icon: Metric["icon"], tone: Metric["tone"]): Metric {
    const delta = change(totals.current[key], totals.previous[key]);
    return { id: key, label, icon, tone, onClick: () => onSelect(key), value: totals.current[key].toLocaleString("en-US"),
      delta: delta.label, deltaColor: delta.color, caption: ranges[period].comparison };
  }
  return (
    <StatGrid className={cx(styles.metrics, "grid-cols-1 gap-4")} items={[
      metric("customers", "Customers", RiGroupLine, "blue"),
      metric("completed", "Completed", RiCheckboxCircleLine, "emerald"),
      metric("processing", "Processing", RiLoader4Line, "purple"),
      metric("waiting", "Waiting", RiTimeLine, "orange"),
    ]} />
  );
}

export function ActivityCard({ activity, period, onPeriod }: PeriodControl & { activity: DashboardReport["activity"] }) {
  const t = useTranslate();
  const [hover, setHover] = useState<{ activity: DashboardReport["activity"]; text: string }>();
  const values = activity.flatMap(day => day.hours);
  const peak = Math.max(...values);
  const total = values.reduce((sum, n) => sum + n, 0);
  const busiest = values.indexOf(peak);
  const peakHour = activity[Math.floor(busiest / 24)].label + " " + (busiest % 24) + ":00";
  return (
    <section data-slot="activity-card" aria-label={t("Customer activity")} className={cx(styles.card, "gap-4")}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-body-medium text-text-secondary">{t("Customer activity")}</h2>
          <p className="text-title-1-medium text-text-primary tabular-nums">{total.toLocaleString("en-US")}</p>
        </div>
        <PeriodPicker label={t("Activity period")} period={period} onPeriod={onPeriod} />
      </div>
      <figure className="flex min-h-44 flex-1 flex-col gap-1" onMouseLeave={() => setHover(undefined)}>
        {activity.map(day => (
          <div key={day.label} className={styles.hours}>
            <span className="text-caption-1-medium text-text-secondary">{t(day.label)}</span>
            {day.hours.map((count, hour) => {
              const text = day.label + " " + hour + ":00 UTC · " + count + (count === 1 ? " customer" : " customers");
              return (
                <span key={hour} aria-hidden title={t(text)} onPointerEnter={() => setHover({ activity, text })}
                  className={cx("h-full rounded-sm", count ? "bg-chart-5-active" : "bg-chart-track")}
                  style={{ opacity: count ? 0.3 + 0.7 * count / peak : 0.6 }} />
              );
            })}
          </div>
        ))}
        <div className={styles.hours} aria-hidden>
          {[0, 6, 12, 18].map(hour => (
            <span key={hour} style={{ gridColumn: (hour + 2) + " / span 6" }} className="text-caption-1-medium text-text-secondary">
              {String(hour).padStart(2, "0")}:00
            </span>
          ))}
        </div>
        <figcaption className="mt-2 text-caption-1-medium text-text-secondary">
          {t(hover?.activity === activity ? hover.text : (peak ? "Peak · " + peakHour + " UTC · " + peak + (peak === 1 ? " customer" : " customers") : "No matching activity"))}
        </figcaption>
      </figure>
    </section>
  );
}
