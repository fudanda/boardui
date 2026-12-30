"use client";

import { useRef, useState } from "react";
import { RiBarChartBoxLine, RiCheckLine, RiErrorWarningLine, RiRefreshLine } from "@remixicon/react";
import { StarterFrame } from "@/components/application/app-shell/starter-frame";
import { ChartPanel, DataBar, StatGrid } from "@/components/application/analytics/presentation";
import { AreaChart, BarChart, LineChart, MixedChart, type Series } from "@/components/application/analytics/series";
import { HeatmapChart, PieChart, SankeyChart, ScatterChart, TreemapChart } from "@/components/application/analytics/distributions";
import { LogDetail } from "@/components/application/analytics/records";
import { ExportButton } from "@/components/application/data-transfer/export-button";
import { PageContainer } from "@/components/application/page-layout/page-container";
import { ProTable, type TableQuery } from "@/components/application/pro-table/pro-table";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { StatusTag } from "@/components/base/feedback/details";
import { Select, SelectItem } from "@/components/base/select/select";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { auditReport, initialAudit, type AuditFilter, type AuditRow } from "./analytics-data";

type Report = ReturnType<typeof auditReport>;
const charts = ["Donut chart", "Pie chart", "Grouped bars", "Stacked bars", "Horizontal bars", "Area chart",
  "Mixed chart", "Activity heatmap", "Scatter chart", "Sankey chart", "Treemap chart"];

function Breakdown({ report: { rows, points }, series, kind }: { report: Report; series: Series[]; kind: string }) {
  const t = useTranslate();
  const actions = Array.from(new Set(rows.map(row => row.action)));
  const items = actions.map(action => ({ id: action, label: t(action), value: rows.filter(row => row.action === action).length }));
  const groups = ["login", "operation"].map(key => ({ id: key, label: t(key === "login" ? "Login logs" : "Operation logs"),
    rows: rows.filter(row => row.kind === key) })).filter(group => group.rows.length);
  const nodes = groups.map(group => ({ label: group.label, children: items.filter(item =>
    group.rows.some(row => row.action === item.id)) }));
  switch (kind) {
    case "Grouped bars":
    case "Stacked bars":
    case "Horizontal bars":
      return <BarChart series={series} points={points} horizontal={kind === "Horizontal bars"} stacked={kind === "Stacked bars"} />;
    case "Area chart": return <AreaChart series={series} points={points} />;
    case "Mixed chart": return <MixedChart points={points} bars={{ id: "total", label: t("Events") }}
      line={{ id: "duration", label: t("Average duration"), unit: "ms" }} />;
    case "Activity heatmap": return <HeatmapChart columns={["09–11", "12–14", "15–17", "18–20"]}
      rows={points.map(point => ({ label: point.label, values: [9, 12, 15, 18].map(start => rows.filter(row =>
        row.day.endsWith(point.label) && +row.time.slice(0, 2) >= start && +row.time.slice(0, 2) < start + 3).length) }))} />;
    case "Scatter chart": return <ScatterChart xLabel={t("Events")} yLabel={t("Average duration")} format={v => v + " ms"}
      points={points.flatMap(({ label, values }) => values.duration == null ? [] :
        [{ label, x: values.total, y: values.duration, size: values.failed }])} />;
    case "Sankey chart": return <SankeyChart nodes={[...groups.map(({ id, label }) => ({ id, label })), ...items]}
      links={groups.flatMap(group => items.filter(item => group.rows.some(row => row.action === item.id))
        .map(item => ({ source: group.id, target: item.id, value: item.value })))} />;
    case "Treemap chart": return <TreemapChart nodes={nodes} />;
    default: return <PieChart items={items} donut={kind === "Donut chart"} />;
  }
}

function LogTable({ rows, selectedDay, clear }: { rows: AuditRow[]; selectedDay?: string; clear: () => void }) {
  const t = useTranslate();
  const [query, change] = useState<TableQuery>({ page: 1, pageSize: 5 });
  const [detail, open] = useState<AuditRow>();
  const status = (row: AuditRow) => t(row.failed ? "Failed" : "Successful");
  return <>
    {selectedDay && <Button size="small" variant="secondary" className="mb-2" onClick={clear}>{selectedDay} · {t("Clear filter")}</Button>}
    <ProTable label={t("Event log")} title={t("Event log") + " · " + rows.length} data={rows}
      getRowId={row => row.id} query={query} onQueryChange={change} pageSizes={[5, 10, 20]}
      toolbar={sorted => <ExportButton disabled={!sorted.length} title={t("Export events")}
        scope={t("Events") + " · " + sorted.length} notice={t("Request and response bodies are excluded.")}
        formats={[{ id: "json", label: "JSON" }]} onExport={async () => {
          const output = sorted.map(({ id, day, time, action, actor, failed, duration }) =>
            ({ id, day, time, action: t(action), actor, failed, duration }));
          return { name: "events.json", blob: new Blob([JSON.stringify(output, null, 2)], { type: "application/json" }) };
        }} />}
      columns={[
        { id: "event", label: t("Event"), value: row => t(row.action), width: 184, required: true, sortable: true,
          render: row => <Button size="small" variant="ghost" onClick={() => open(row)}>{t(row.action)}</Button> },
        { id: "time", label: t("Time"), value: row => row.day + " " + row.time, width: 178, sortable: true },
        { id: "actor", label: t("Operator"), value: row => row.actor, width: 116 },
        { id: "status", label: t("Status"), value: status, width: 153, sortable: true,
          render: row => <StatusTag color={row.failed ? "rose" : "blue"}>{status(row)}</StatusTag> },
        { id: "duration", label: t("Duration"), value: row => row.duration, sortable: true, width: 180,
          render: row => <DataBar value={row.duration} max={1000} format={v => v + " ms"} /> },
        { id: "detail", label: t("Details"), width: 108, render: row =>
          <Button size="small" variant="secondary" onClick={() => open(row)}>{t("Details")}</Button> },
      ]} />
    {detail && <LogDetail key={detail.id} title={t("Log details")} isOpen onOpenChange={v => { if (!v) open(undefined); }}
      items={[{ label: t("Event"), value: t(detail.action) }, { label: t("Operator"), value: detail.actor },
        { label: t("Time"), value: detail.day + " " + detail.time }, { label: t("Duration"), value: detail.duration + " ms" }]}
      request={{ id: detail.id, context: { actor: detail.actor, token: "demo-token", email: "demo@example.com" } }}
      response={{ result: status(detail), durationMs: detail.duration, sessionId: "demo-session" }}
      events={[
        { id: "request", type: "API", time: detail.time, title: t("Request received"), detail: detail.id },
        { id: "result", type: status(detail), time: detail.time, title: t("Response sent"), detail: detail.duration + " ms" },
      ]} />}
  </>;
}

export function AnalyticsDemo() {
  const t = useTranslate();
  const [filters, set] = useState(initialAudit);
  const [day, select] = useState<string>();
  const [chart, choose] = useState(charts[0]);
  const [state, simulate] = useState<"ready" | "error" | "loading">("ready");
  const table = useRef<HTMLDivElement>(null);
  const title = t("Data and analytics");
  const report = auditReport(filters);
  const failed = report.scope.filter(r => r.failed).length;
  const series = [{ id: "success", label: t("Successful") }, { id: "failed", label: t("Failed") }];
  const rows = day ? report.rows.filter(row => row.day === day) : report.rows;
  function filter(patch: Partial<AuditFilter>) {
    select(undefined);
    set({ ...filters, ...patch });
  }
  function inspect(index: number) {
    select(report.days[index]);
    table.current?.focus({ preventScroll: true });
    table.current?.scrollIntoView({ block: "start" });
  }
  const total = report.scope.length;
  const metrics = [
    { id: "all", label: t("All events"), value: total, icon: RiBarChartBoxLine, tone: "blue" },
    { id: "success", label: t("Successful"), value: total - failed, icon: RiCheckLine, tone: "emerald" },
    { id: "failed", label: t("Failed"), value: failed, icon: RiErrorWarningLine, tone: "orange" },
  ] as const;
  const tools = <Select size="sm" aria-label={t("Chart type")} selectedKey={chart} onSelectionChange={key => choose(String(key))}>
    {charts.map(name => <SelectItem key={name} id={name}>{t(name)}</SelectItem>)}
  </Select>;
  const range = { value: String(filters.days), options: [{ id: "7", label: t("Last 7 days") }, { id: "14", label: t("Last 14 days") }],
    onChange: (v: string) => filter({ days: v === "7" ? 7 : 14 }) };
  return <StarterFrame title={title} icon={RiBarChartBoxLine}>
    <main data-slot="analytics-demo" className="min-h-0 min-w-0 bg-background-full">
      <PageContainer title={title} toolbar={<>
        <Select size="sm" aria-label={t("Log category")} selectedKey={filters.kind}
          onSelectionChange={key => filter({ kind: key as AuditFilter["kind"] })}>
          <SelectItem id="all">{t("All logs")}</SelectItem><SelectItem id="login">{t("Login logs")}</SelectItem>
          <SelectItem id="operation">{t("Operation logs")}</SelectItem>
        </Select>
        <Button variant="secondary" size="small" iconOnly leadingIcon={RiRefreshLine} aria-label={t("Reset demo")}
          onClick={() => { set(initialAudit); select(undefined); choose(charts[0]); simulate("ready"); }} />
      </>}>
        <div className="@container grid min-w-0 grid-cols-1 gap-4 px-1 py-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-body-2-regular text-text-secondary">
            <span>{t("Demo data ·")} <bdi>{report.days[0]} – {report.days.at(-1)}</bdi> · {t("UTC")}</span>
            <Checkbox isSelected={filters.slow} onChange={slow => filter({ slow })}>{t("Duration ≥ 500 ms")}</Checkbox>
          </div>
          <StatGrid items={metrics.map(metric => ({ ...metric, onClick: () => filter({ status: metric.id }),
            caption: t(metric.id === filters.status ? "Current filter" : "Filter events"),
            delta: total ? Math.round(metric.value * 1000 / total) / 10 + "%" : "—", deltaColor: "neutral" }))} />
          <div className="grid min-w-0 grid-cols-1 gap-4 @4xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <ChartPanel title={t("Event trends")} unit={t("Events")} range={range}
              error={state === "error" ? t("Chart could not load") : undefined} empty={!report.rows.length} loading={state === "loading"}
              toolbar={<Button size="small" variant="secondary" disabled={state !== "ready"}
                onClick={() => simulate("error")}>{t("Simulate failure")}</Button>}
              onRetry={() => { simulate("loading"); setTimeout(() => simulate("ready"), 450); }}
              summary={t("Select a date to filter the event log.")}>
              <LineChart points={report.points} series={series} onSelect={(_, i) => inspect(i)} />
            </ChartPanel>
            <ChartPanel title={t("Event breakdown")} toolbar={tools} empty={!report.rows.length}
              summary={t("Events") + " · " + report.rows.length}>
              <Breakdown report={report} series={series} kind={chart} />
            </ChartPanel>
          </div>
          <div tabIndex={-1} ref={table} className="min-w-0 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring">
            <LogTable key={JSON.stringify([filters, day])} rows={rows} selectedDay={day} clear={() => select(undefined)} />
          </div>
        </div>
      </PageContainer>
    </main>
  </StarterFrame>;
}
