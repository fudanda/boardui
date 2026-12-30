"use client";

import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { useState } from "react";
import { RevenueChartCard, REVENUE_DATA } from "@/components/application/dashboard/revenue-chart-card";
import { EarningsChartCard } from "@/components/application/dashboard/earnings-chart-card";
import { dashboardCustomers, dashboardReport, type Period } from "@/components/application/dashboard/dashboard-data";
import { createCustomers } from "@/components/application/data-table/customer-data";
import { campaigns, report } from "@/components/application/insights/model";
import { BarList, Heatmap, StageBars } from "@/components/application/insights/panels";
import { TimeSeries } from "@/components/application/insights/timeseries";
import { ContributionsCard } from "@/components/application/insights/contributions";
import { RadarCard, RadialCard } from "@/components/application/insights/polar";
import { SankeyCard, ScatterCard } from "@/components/application/insights/distributions";
import { goals, portfolio, skills } from "@/components/application/insights/analytics-model";
import { MostActiveDays, ActivityRings, SleepScore, StepsChart } from "@/components/application/insights/activity";
import { sleepSample, weekDates } from "@/components/application/insights/activity-model";

// Each tuple names the documented export and the live examples used to generate the snippets.
export const chartSamples = {
  "revenue-chart-card": [RevenueChartCard, {
    "Annual": () => <RevenueChartCard />,
    "Forecast": function Example() {
      const t = useTranslate();
      return <RevenueChartCard title={t("Forecast")} data={REVENUE_DATA.map(point => ({ ...point, current: Math.round(point.current * 1.16) }))} />;
    },
  }],
  "earnings-chart-card": [EarningsChartCard, {
    "Earnings": function Example() {
      const [period, setPeriod] = useState<Period>("Monthly");
      const [customers] = useState(() => dashboardCustomers(createCustomers(1100)));
      const data = dashboardReport(customers, period);
      return (
        <EarningsChartCard data={data.earnings} period={period} onPeriod={setPeriod} />
      );
    },
  }],
  "area-chart-card": [TimeSeries, {
    "12 months": function Example() {
      const t = useTranslate();
      const data = report(campaigns, "12 months");
      return (
        <TimeSeries title={t("Visitors")} kind="area" rows={data.traffic} labels={["Direct", "Search", "Social"]} />
      );
    },
    "30 days": function Example() {
      const t = useTranslate();
      const data = report(campaigns, "30 days");
      return (
        <TimeSeries title={t("Visitors")} kind="area" rows={data.traffic} labels={["Direct", "Search", "Social"]} />
      );
    },
    "7 days": function Example() {
      const t = useTranslate();
      const data = report(campaigns, "7 days");
      return (
        <TimeSeries title={t("Visitors")} kind="area" rows={data.traffic} labels={["Direct", "Search", "Social"]} />
      );
    },
  }],
  "line-chart-card": [TimeSeries, {
    "12 months": function Example() {
      const t = useTranslate();
      const data = report(campaigns, "12 months");
      return (
        <TimeSeries title={t("Spend")} kind="line" rows={data.combo.map(row => ({ label: row.label, values: [row.spend] }))} />
      );
    },
    "30 days": function Example() {
      const t = useTranslate();
      const data = report(campaigns, "30 days");
      return (
        <TimeSeries title={t("Spend")} kind="line" rows={data.combo.map(row => ({ label: row.label, values: [row.spend] }))} />
      );
    },
    "7 days": function Example() {
      const t = useTranslate();
      const data = report(campaigns, "7 days");
      return (
        <TimeSeries title={t("Spend")} kind="line" rows={data.combo.map(row => ({ label: row.label, values: [row.spend] }))} />
      );
    },
  }],
  "combo-chart-card": [TimeSeries, {
    "12 months": function Example() {
      const t = useTranslate();
      const data = report(campaigns, "12 months");
      return (
        <TimeSeries title={t("Spend & return")} kind="combo" rows={data.combo} />
      );
    },
    "30 days": function Example() {
      const t = useTranslate();
      const data = report(campaigns, "30 days");
      return (
        <TimeSeries title={t("Spend & return")} kind="combo" rows={data.combo} />
      );
    },
    "7 days": function Example() {
      const t = useTranslate();
      const data = report(campaigns, "7 days");
      return (
        <TimeSeries title={t("Spend & return")} kind="combo" rows={data.combo} />
      );
    },
  }],
  "bar-list-card": [BarList, {
    "12 months": function Example() {
      const data = report(campaigns, "12 months");
      return (
        <BarList groups={data.ranks} />
      );
    },
    "30 days": function Example() {
      const data = report(campaigns, "30 days");
      return (
        <BarList groups={data.ranks} />
      );
    },
    "7 days": function Example() {
      const data = report(campaigns, "7 days");
      return (
        <BarList groups={data.ranks} />
      );
    },
  }],
  "funnel-chart-card": [StageBars, {
    "12 months": function Example() {
      const t = useTranslate();
      const data = report(campaigns, "12 months");
      return (
        <StageBars title={t("Acquisition funnel")} stages={data.stages} funnel />
      );
    },
    "30 days": function Example() {
      const t = useTranslate();
      const data = report(campaigns, "30 days");
      return (
        <StageBars title={t("Acquisition funnel")} stages={data.stages} funnel />
      );
    },
    "7 days": function Example() {
      const t = useTranslate();
      const data = report(campaigns, "7 days");
      return (
        <StageBars title={t("Acquisition funnel")} stages={data.stages} funnel />
      );
    },
  }],
  "stage-bars-card": [StageBars, {
    "12 months": function Example() {
      const data = report(campaigns, "12 months");
      return (
        <StageBars stages={data.stages} />
      );
    },
    "30 days": function Example() {
      const data = report(campaigns, "30 days");
      return (
        <StageBars stages={data.stages} />
      );
    },
    "7 days": function Example() {
      const data = report(campaigns, "7 days");
      return (
        <StageBars stages={data.stages} />
      );
    },
  }],
  "heatmap-chart-card": [Heatmap, {
    "Week": function Example() {
      const columns = ["00", "03", "06", "09", "12", "15", "18", "21"];
      const rows = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((label, day) => ({
        label, values: columns.map((_, i) => (i * 19 + day * 31) % 90),
      }));
      return (
        <Heatmap rows={rows} columns={columns} />
      );
    },
  }],
  "contributions-card": [ContributionsCard, {
    "Year": () => <ContributionsCard />,
    "Empty": () => <ContributionsCard read={() => 0} />,
  }],
  "radar-chart-card": [RadarCard, {
    "Skills": () => <RadarCard />,
    "Compact": () => <RadarCard axes={skills.slice(0, 4)} />,
  }],
  "radial-chart-card": [RadialCard, {
    "Goals": () => <RadialCard />,
    "Compact": () => <RadialCard items={goals.slice(0, 2)} />,
  }],
  "scatter-chart-card": [ScatterCard, {
    "Portfolio": () => <ScatterCard />,
    "Subset": () => <ScatterCard records={portfolio.slice(0, 5)} />,
  }],
  "sankey-chart-card": [SankeyCard, {
    "Cashflow": () => <SankeyCard />,
    "Simple": () => (
      <SankeyCard data={{
        nodes: [{ name: "Sales" }, { name: "Costs" }, { name: "Profit" }],
        links: [{ source: 0, target: 1, value: 70 }, { source: 0, target: 2, value: 30 }],
      }} />
    ),
  }],
  "most-active-days-card": [MostActiveDays, {
    "Year": function Example() {
      const [selected, select] = useState({ month: 11, day: 15 });
      return (
        <MostActiveDays selected={selected} onSelect={select} />
      );
    },
  }],
  "activity-rings-card": [ActivityRings, {
    "December": () => <ActivityRings selected={{ month: 11, day: 15 }} />,
    "January": () => <ActivityRings selected={{ month: 0, day: 1 }} />,
  }],
  "sleep-score-card": [SleepScore, {
    "Weekly": function Example() {
      const [offset, change] = useState(-1);
      return (
        <SleepScore offset={offset} change={change} sleep={sleepSample(offset, 0)} />
      );
    },
  }],
  "steps-card": [StepsChart, {
    "Weekly": function Example() {
      const [offset, change] = useState(-1);
      const days = weekDates(offset).map((date, index) => ({ date, value: [4300, 6100, null, 5280, 7800, 9200, 3500][index] }));
      return (
        <StepsChart offset={offset} change={change} days={days} />
      );
    },
  }],
} as const;
