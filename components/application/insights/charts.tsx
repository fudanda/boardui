"use client";

import { useMemo, useState } from "react";
import { RiBarChartBoxLine } from "@remixicon/react";
import { AppShell } from "@/components/application/app-shell/app-shell";
import { campaigns, periods, report, type Period } from "./model";
import { BarList, Heatmap, Segments, StageBars, secondary } from "./panels";
import { TimeSeries } from "./timeseries";
import styles from "./insights.module.css";

export function Charts() {
  const [period, setPeriod] = useState<Period>("12 months");
  const data = useMemo(() => report(campaigns, period), [period]);
  const change = useMemo(() => data.combo.map((row, i) => ({
    label: row.label, values: [i === 0 ? null : row.spend - data.combo[i - 1].spend],
  })), [data]);
  const hours = ["00", "03", "06", "09", "12", "15", "18", "21"];
  const byDay = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((label, day) => ({
    label, values: hours.map((_, i) => day === 0 && i === 0 ? null : (i * 19 + day * 31 + period.length * i) % 90),
  }));
  return (
    <AppShell title="Charts" heading="Chart gallery" actions={<Segments label="Chart period" items={periods}
      value={period} onChange={setPeriod} />} icon={RiBarChartBoxLine} showOffer={false}>
      <p className={secondary}>Demo data · Hover or use the arrow keys to inspect a timeline. Press Esc to return to the total.</p>
      <div className={styles.content}>
        <div className={styles.grid}>
          <TimeSeries title="Visitors" kind="area" rows={data.traffic} labels={["Direct", "Search", "Social"]} />
          <TimeSeries title="Spend & return" kind="combo" rows={data.combo} />
          <BarList groups={data.ranks} />
          <StageBars stages={data.stages} />
          <TimeSeries title="Change in spend ($)" kind="line" rows={change} />
          <Heatmap rows={byDay} columns={hours} />
        </div>
      </div>
    </AppShell>
  );
}
