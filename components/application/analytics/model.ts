export type Value = number | null;
export type Series = { id: string; label: string; unit?: string; format?: (value: number) => string };
export type Point = { label: string; values: Record<string, Value> };
export type Amount = { id: string; label: string; value: Value };

export const colors = [1, 2, 5, 3, 4].map(n => "var(--color-chart-" + n + ")");
export const ink = (i: number) => colors[i % colors.length];
export const numeric = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value);
export function formatShare(value: number, total: number) {
  const percent = value / total * 100;
  if (value > 0 && percent < 0.1) return "<0.1%";
  if (value < total && percent > 99.9) return ">99.9%";
  return percent.toFixed(1) + "%";
}

export function formatValue(value: Value | undefined, series?: Pick<Series, "unit" | "format">) {
  if (!numeric(value)) return "—";
  if (series?.format) return series.format(value);
  return String(value) + (series?.unit ? " " + series.unit : "");
}

// Keep user-supplied IDs out of chart property paths and preserve gaps in the series.
export function seriesRows(points: readonly Point[], series: readonly Series[]) {
  return points.map(({ label, values }) => ({
    label, plot: series.map(({ id }) => numeric(values[id]) ? values[id] : null),
  }));
}

export function position(value: Value, min: number, max: number) {
  if (!numeric(value) || !numeric(min) || !numeric(max) || max <= min) return null;
  return Math.max(0, Math.min(1, (value - min) / (max - min)));
}

export type FlowNode = { id: string; label: string };
export type FlowLink = { source: string; target: string; value: number };
export function indexFlow(nodes: readonly FlowNode[], links: readonly FlowLink[]) {
  const ids = new Map(nodes.map((node, i) => [node.id, i]));
  if (ids.size !== nodes.length) return null;
  const seen = new Map<string, number>();
  const names = new Set(nodes.map(node => node.label));
  const labels = nodes.map(node => {
    let n = seen.get(node.label) ?? 0;
    let name = node.label;
    if (n > 0) {
      do { name = node.label + " (" + ++n + ")"; } while (names.has(name));
      names.add(name);
    } else n = 1;
    seen.set(node.label, n);
    return { name };
  });
  const edges = links.map(link => ({ source: ids.get(link.source) ?? -1, target: ids.get(link.target) ?? -1, value: link.value }));
  if (edges.some(link => link.source < 0 || link.target < 0)) return null;
  return { nodes: labels, links: edges };
}

export type TreeNode = { label: string; value?: number; children?: readonly TreeNode[] };
type Tile = { path: string[]; value: number; group: number; x: number; y: number; w: number; h: number };

// Partition each parent in proportion to its leaf weights. Coordinates are percentages.
export function treeTiles(roots: readonly TreeNode[]) {
  type Branch = { label: string; value: number; children: Branch[] };
  const total = (rows: Branch[]) => rows.reduce((n, row) => n + row.value, 0);
  function weigh(node: TreeNode): Branch {
    const children = (node.children ?? []).map(weigh).filter(child => child.value > 0);
    return { label: node.label, children, value: node.children?.length ? total(children) :
      numeric(node.value) ? Math.max(0, node.value) : 0 };
  }
  const tiles: Tile[] = [];
  function layout(items: Branch[], box: Omit<Tile, "value">) {
    let remaining = total(items);
    let { x, y, w, h } = box;
    items.forEach(({ label, value, children }, i) => {
      const fraction = i === items.length - 1 ? 1 : Math.min(1, value / remaining);
      const horizontal = w * 1.6 >= h;
      const tile = { path: [...box.path, label], value, group: box.path.length ? box.group : i, x, y,
        w: horizontal ? w * fraction : w, h: horizontal ? h : h * fraction };
      if (children.length) layout(children, tile);
      else tiles.push(tile);
      if (horizontal) { x += tile.w; w -= tile.w; }
      else { y += tile.h; h -= tile.h; }
      remaining -= value;
    });
  }
  layout(roots.map(weigh).filter(row => row.value > 0), { path: [], group: 0, x: 0, y: 0, w: 100, h: 100 });
  return tiles;
}

export const logMask = ["password", "token", "accessToken", "refreshToken", "authorization", "cookie", "set-cookie",
  "secret", "apiKey", "sessionId", "email", "phone", "mobile", "passphrase", "passwd", "pwd", "privateKey",
  "otp", "verificationCode", "passwordHash", "passwordConfirmation", "accessKeyId", "signature"] as const;

export function prepareJson(value: unknown, maskKeys: readonly string[] = []) {
  const normalize = (key: string) => key.normalize("NFKC").toLowerCase().replace(/[\s._-]/g, "");
  const hidden = new Set(maskKeys.map(normalize));
  const suffixes = logMask.map(normalize).filter(field => hidden.has(field));
  try {
    const input = typeof value === "string" ? JSON.parse(value) : value;
    const text = JSON.stringify(input, (key, item) => {
      if (!hidden.size) return item;
      const name = normalize(key);
      // Prefixes vary across request schemas, e.g. oldPassword, x-api-key and id_token.
      if (hidden.has(name) || suffixes.some(field => name.endsWith(field))) return "••••";
      if (typeof item !== "string") return item;
      // A second layer of serialization could otherwise bypass the object-key filter.
      // Hide malformed embedded records too, including truncated log payloads.
      if (/^\s*[\[{]/.test(item)) {
        try { return JSON.parse(item); } catch { return "••••"; }
      }
      if (/\b(?:Bearer|Basic)\s+\S+/i.test(item) || /[?&][^=&#]+=[^#]*/.test(item) ||
        /(?:password|token|api[-_]?key|secret|cookie|authorization)\s*[:=]/i.test(item)) return "••••";
      return item;
    }, 2);
    if (text == null) throw new Error();
    return { valid: true, value: JSON.parse(text) as unknown, text };
  } catch {
    // Logs with unparseable input cannot be reliably redacted.
    return { valid: false, text: !hidden.size && typeof value === "string" ? value : "" };
  }
}
