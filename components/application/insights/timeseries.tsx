"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { useId, useState } from "react";
import { Area, Bar, CartesianGrid, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
  type MouseHandlerDataParam } from "recharts";
import { Button } from "@/components/base/buttons/button";
import { Select, SelectItem } from "@/components/base/select/select";
import { colors, count, money, NumberValue, Panel, secondary } from "./panels";
import { ratio, returns, shares, type ComboPoint, type Series } from "./model";

const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
const tick = { fill: "var(--color-text-secondary)", fontSize: 12 };
const common = { tickLine: false, axisLine: false, tick };
const multiple = (v: number | null) => v == null ? "—" : count(v) + "×";
const modes = ["Stacked", "Overlap", "Percent"];

type ChartProps =
  | { kind: "area"; rows: Series[]; labels: string[] }
  | { kind: "dual"; rows: Series[]; labels: [string, string] }
  | { kind: "line"; rows: Series[]; labels?: [string] }
  | { kind: "combo"; rows: ComboPoint[]; labels?: never };

export function TimeSeries({ title, ...props }: ChartProps & { title: string }) {
  const t = useTranslate();
  const [mode, setMode] = useState(modes[0]);
  const [focus, isolate] = useState<number>();
  const [smooth, setSmooth] = useState(true);
  const [selection, select] = useState<{ rows: ChartProps["rows"]; index: number }>();
  const active = selection?.rows === props.rows ? selection.index : -1;
  const id = useId();
  const area = props.kind === "area";
  const combo = props.kind === "combo";
  const dual = props.kind === "dual";
  const normalized = area && mode === "Percent";
  const labels = props.labels ?? (combo ? ["Ad spend", "ROAS"] : ["Change"]);
  const data = props.rows.map(row => {
    const raw = "values" in row ? row.values.map((n,i) => area && focus != null && i !== focus ? null : n) : [row.spend, ratio(row.revenue ?? 0, row.spend)];
    if ("revenue" in row && row.revenue === null) raw[1] = null;
    return { label: row.label, raw, plot: normalized ? shares(raw) : raw };
  });
  const point = data[active];
  const totals = props.kind === "combo" ? returns(props.rows) : null;
  const values = point?.raw ?? (totals ? [totals.spend, totals.roas] : labels.map((_, i) =>
    data.some(row => row.raw[i] != null) ? data.reduce((sum, row) => sum + (row.raw[i] ?? 0), 0) : null));
  const total = dual ? null : combo ? values[0] : values.every(v => v == null) ? null : values.reduce<number>((a, b) => a + (b ?? 0), 0);
  const format = combo ? money : count;
  const type = smooth ? "monotone" : "linear";
  const visible = data.some(d => d.raw[0] != null || (area && d.raw.some(n => n != null)));
  const marker = (index: number) => ({ cx, cy, index: i }: { cx?: number; cy?: number; index?: number }) =>
    <circle key={i} className={i === active ? "motion-safe:animate-pulse" : undefined} cx={cx} cy={cy} r={cx == null || cy == null ? 0 : i === active ? 5 : data.length === 1 ? 3 : 0} fill={colors[index]} />;
  function highlight(index: number) {
    if (index !== active && data[index]) select({ index, rows: props.rows });
  }
  function read(state: MouseHandlerDataParam) {
    if (state.activeTooltipIndex != null) highlight(Number(state.activeTooltipIndex));
  }
  const text = labels.map((label, i) => {
    const v = values[i];
    const value = v == null ? "—" : combo ? i === 0 ? money(v) : multiple(v)
      : normalized ? count((shares(values)[i] ?? 0)) + "%" : count(v);
    return t(label) + " " + value;
  });
  return (
    <Panel title={t(title)} value={dual ? text.join(" · ") : total == null || !visible ? "—" : <NumberValue value={total} format={format} />}
      description={point?.label ?? (combo ? "Total spend · weighted ROAS" : "Period total")}
      tools={!dual && !combo && <div className="flex flex-wrap gap-1">
        {area && <Select size="sm" aria-label={t("Area mode")} selectedKey={mode} onSelectionChange={key => setMode(String(key))}>
          {modes.map(name => <SelectItem key={name} id={name}>{t(name)}</SelectItem>)}
        </Select>}
        <Button size="small" variant="secondary" aria-label={t(title + " smooth curve")} aria-pressed={smooth}
          onClick={() => setSmooth(!smooth)}>{smooth ? t("Smooth") : t("Linear")}</Button>
      </div>}>
      {combo && totals && <div className="flex flex-wrap gap-2">
        <span className="rounded-xl bg-background-primary-default p-3 text-body-medium">{t("Average spend ·")} {money(totals.spend / Math.max(1,data.length))}</span>
        <span className="rounded-xl bg-background-primary-default p-3 text-body-medium">{t("ROAS ·")} {multiple(totals.roas)}</span>
      </div>}
      {props.kind === "line" && data.length > 1 && <p className={secondary}>{t("Latest change ·")} {data.at(-1)?.raw[0] == null || data.at(-2)?.raw[0] == null ?
        "—" : count(data.at(-1)!.raw[0]! - data.at(-2)!.raw[0]!)}</p>}
      {!visible ? <p className={secondary}>{t("No measurements")}</p> :
        <div role="slider" tabIndex={0} aria-label={t(title + " timeline")} aria-valuemin={0} aria-valuemax={data.length}
          aria-valuenow={active + 1} aria-valuetext={[t(point?.label ?? "Total"), ...text].join(", ")}
          className="relative min-h-48 min-w-0 flex-1 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
          onBlur={() => select(undefined)} onMouseLeave={() => select(undefined)}
          onKeyDown={event => {
            switch (event.key) {
              case "Home": highlight(0); break;
              case "End": highlight(data.length - 1); break;
              case "ArrowUp": case "ArrowRight": highlight(Math.min(data.length - 1, active + 1)); break;
              case "ArrowDown": case "ArrowLeft": active <= 0 ? select(undefined) : highlight(active - 1); break;
              case "Escape": select(undefined); break;
              default: return;
            }
            event.preventDefault();
          }}>
          <div className="absolute inset-0" aria-hidden dir="ltr">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <ComposedChart data={data} accessibilityLayer={false} margin={{ top: 8, right: 6, bottom: 0, left: 0 }}
                onMouseMove={read} onClick={read} onTouchMove={read}>
                <CartesianGrid vertical={false} stroke="var(--color-separator-border)" strokeDasharray="3 4" />
                <XAxis dataKey="label" tickFormatter={t} {...common} minTickGap={14} interval="preserveStartEnd" tickMargin={8} />
                <YAxis {...common} width={46} tickCount={4} domain={normalized ? [0, 100] : combo ? [0, "auto"] : ["auto", "auto"]}
                  tickFormatter={n => normalized ? n + "%" : (combo ? "$" : "") + compact.format(n)} />
                <Tooltip cursor={false} content={() => null} />
                {(combo || dual) && <YAxis {...common} yAxisId="ratio" orientation="right" width={38} tickCount={4} tickFormatter={dual ? count : multiple} />}
                {point && <ReferenceLine x={point.label} stroke="var(--color-text-secondary)" strokeDasharray="4 4" />}
                {combo || dual ? <>
                  <Bar dataKey="plot[0]" radius={[4, 4, 0, 0]} maxBarSize={34} fill={colors[0]} isAnimationActive={false}
                    shape={({ x, y, width, height, index }) => <rect x={x} y={y} width={width} height={Math.max(0, height)}
                      rx={4} fill={colors[0]} opacity={active < 0 || active === index ? 1 : .48} />} />
                  <Line dataKey="plot[1]" yAxisId="ratio" stroke={colors[2]} strokeWidth={2} activeDot={false}
                    dot={marker(2)} isAnimationActive={false} />
                </> : <>
                  <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={colors[0]} stopOpacity={0.36} />
                    <stop offset="100%" stopColor={colors[0]} stopOpacity={0} />
                  </linearGradient></defs>
                  {labels.map((label, i) => <Area hide={area && focus != null && i !== focus} key={label} dataKey={"plot[" + i + "]"} type={type}
                    stackId={area && mode !== "Overlap" ? "all" : undefined}
                    stroke={colors[i]} strokeWidth={2} fill={area ? colors[i] : "url(#" + id + ")"}
                    fillOpacity={area ? mode === "Overlap" ? .35 : .68 : 1} activeDot={false}
                    dot={marker(i)} isAnimationActive={false} />)}
                </>}
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>}
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-body-2-regular text-text-secondary">
        {text.map((label, i) => area ? <Button key={labels[i]} size="small" aria-pressed={focus === i}
          variant={focus === i ? "primary" : "secondary"} onClick={() => isolate(focus === i ? undefined : i)}>{t(label)}</Button> : <span className="flex items-center gap-1.5" key={labels[i]}>
          <span className="size-2 rounded-full" style={{ background: colors[(combo || dual) && i === 1 ? 2 : i] }} />{t(label)}
        </span>)}
      </div>
    </Panel>
  );
}
