import { useId } from "react";

export interface SparklineProps {
  label: string;
  values: readonly (number | null)[];
  threshold?: number;
  format?: (value: number) => string;
}

export function Sparkline({ label, values, threshold, format = String }: SparklineProps) {
  const id = useId();
  const valid = values.filter((n): n is number => n !== null && Number.isFinite(n));
  const latest = valid.at(-1);
  const range = Number.isFinite(threshold) ? valid.concat(threshold!) : valid;
  const low = Math.min(...range), high = Math.max(...range);
  const y = (v: number) => high === low ? 32 : 58 - (v - low) / (high - low) * 52;
  const segments: string[][] = [];
  let line: string[] | undefined;
  values.forEach((v, i) => {
    if (v === null || !Number.isFinite(v)) { line = undefined; return; }
    if (!line) { line = []; segments.push(line); }
    line.push((values.length === 1 ? 100 : 4 + (i / (values.length - 1)) * 192) + "," + y(v));
  });
  return <figure data-slot="sparkline" className="grid min-w-0 gap-1">
    <figcaption className="flex flex-wrap items-center justify-between gap-2 text-body-2-regular text-text-secondary">
      {label}<bdi className="text-headline-medium text-text-primary">{latest == null ? "—" : format(latest)}</bdi>
    </figcaption>
    <svg role="img" aria-labelledby={id} className="h-16 w-full text-chart-1-active" viewBox="0 0 200 64" preserveAspectRatio="none">
      <title id={id}>{label + " · " + values.map(v => v === null || !Number.isFinite(v) ? "—" : format(v)).join(", ")}</title>
      {threshold != null && Number.isFinite(threshold) &&
        <line x1="0" x2="200" y1={y(threshold)} y2={y(threshold)} strokeDasharray="4 4" className="stroke-text-tertiary" />}
      {segments.map((points, i) => <polyline key={i} fill="none" stroke="currentColor" strokeWidth="2.5" vectorEffect="non-scaling-stroke"
        strokeLinejoin="round" strokeLinecap="round" points={points.length === 1 ? points[0] + " " + points[0] : points.join(" ")} />)}
    </svg>
  </figure>;
}
