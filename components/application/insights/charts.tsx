"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { useMemo, useState } from "react";
import { RiBarChartBoxLine } from "@remixicon/react";
import { Choice } from "@/components/application/choice";
import { ButtonLink } from "@/components/base/buttons/button";
import { AppShell } from "@/components/application/app-shell/app-shell";
import { campaigns, periods, report, type Period } from "./model";
import { BarList, Heatmap, Segments, StageBars, secondary } from "./panels";
import { TimeSeries } from "./timeseries";
import { ContributionsCard } from "./contributions";
import { ActivityCharts } from "./activity";
import { RadarCard, RadialCard } from "./polar";
import { SankeyCard, ScatterCard } from "./distributions";
import styles from "./insights.module.css";

export function Charts() {
  const t = useTranslate();
  const [period, setPeriod] = useState<Period>("12 months");
  const data = useMemo(() => report(campaigns, period), [period]);
  const [ranges, changeRange] = useState<Record<string,string>>({});
  const range = (name: string) => <Choice label={t(name + " range")} options={["Dashboard",...periods]} value={ranges[name] ?? "Dashboard"}
    change={v => changeRange({ ...ranges,[name]: v })} />;
  const subset = (name: string) => periods.find(p => p === ranges[name]) ?? period;
  const trafficPeriod = subset("Visitors"), trendPeriod = subset("Trend");
  const traffic = useMemo(() => report(campaigns,trafficPeriod).traffic,[trafficPeriod]);
  const series = useMemo(() => report(campaigns,trendPeriod).combo,[trendPeriod]);
  const change = useMemo(() => series.map((row, i) => ({
    label: row.label, values: [i === 0 ? null : row.spend - series[i - 1].spend],
  })), [series]);
  const hours = ["00", "03", "06", "09", "12", "15", "18", "21"];
  const byDay = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((label, day) => ({
    label, values: hours.map((_, i) => day === 0 && i === 0 ? null : (i * 19 + day * 31 + periods.indexOf(subset("Heatmap")) * 11 * i) % 90),
  }));
  return (
    <AppShell title={t("Charts")} heading={t("Chart gallery")} actions={
      <nav aria-label={t("Chart groups")} className="flex flex-wrap gap-1">
        <ButtonLink variant="secondary" size="small" href="#overview">{t("Overview")}</ButtonLink>
        <ButtonLink variant="secondary" size="small" href="#analytics">{t("Analytics")}</ButtonLink>
        <ButtonLink variant="secondary" size="small" href="#activity">{t("Activity")}</ButtonLink>
      </nav>} icon={RiBarChartBoxLine} showOffer={false}>
      <div className={styles.content}>
        <div className="flex flex-wrap items-center justify-between gap-2 scroll-mt-6" id="overview">
          <h2 className="text-title-3-semibold text-text-primary">{t("Overview")}</h2>
          <Segments label={t("Chart period")} items={periods} value={period} onChange={setPeriod} />
        </div>
        <p className={secondary}>{t("Demo data · Hover or use the arrow keys to inspect a timeline. Press Esc to return to the total.")}</p>
        <div className={styles.grid}>
          <div className="grid min-w-0 content-start gap-2">{range("Visitors")}<TimeSeries title={t("Visitors")} kind="area" rows={traffic} labels={["Direct", "Search", "Social"]} /></div>
          <TimeSeries title={t("Spend & return")} kind="combo" rows={data.combo} />
          <BarList groups={data.ranks} />
          <StageBars stages={data.stages} />
          <div className="grid min-w-0 content-start gap-2">{range("Trend")}<TimeSeries title={t("Change in spend ($)")} kind="line" rows={change} /></div>
          <div className="grid min-w-0 content-start gap-2">{range("Heatmap")}<Heatmap rows={byDay} columns={hours} /></div>
        </div>
        <h2 id="analytics" className="scroll-mt-6 text-title-3-semibold text-text-primary">{t("Analytics")}</h2>
        <div className={styles.grid}>
          <RadarCard />
          <RadialCard />
          <SankeyCard />
          <ScatterCard />
        </div>
        <ContributionsCard />
        <h2 id="activity" className="scroll-mt-6 text-title-3-semibold text-text-primary">{t("Activity")}</h2>
        <div className={styles.grid}>
          <ActivityCharts />
        </div>
      </div>
    </AppShell>
  );
}
