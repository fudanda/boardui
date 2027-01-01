export type Difference = {
  path: string;
  before?: string;
  after?: string;
};
export type ChangeKind = "Added" | "Removed" | "Changed" | "Unchanged";

export function changeKind(item: Difference): ChangeKind {
  if (item.before === item.after) return "Unchanged";
  if (item.after === undefined) return "Removed";
  if (item.before === undefined) return "Added";
  return "Changed";
}

export function permissionChanges(before: readonly string[], after: readonly string[]): Difference[] {
  const left = new Set(before);
  const right = new Set(after);
  return [...new Set([...before, ...after])].map(path => ({
    path, before: left.has(path) ? path : undefined, after: right.has(path) ? path : undefined,
  }));
}

type Plain = Record<string, unknown>;
const branch = (value: unknown): value is Plain => value !== null && typeof value === "object";
const child = (value: unknown, key: string) =>
  branch(value) && Object.hasOwn(value, key) ? value[key] : undefined;

export function recordChanges(before: unknown, after: unknown, nested = true): Difference[] {
  const result: Difference[] = [];
  function walk(a: unknown, b: unknown, path: string, depth: number) {
    const keys = new Set([...Object.keys(branch(a) ? a : {}), ...Object.keys(branch(b) ? b : {})]);
    const comparable = (a === undefined || branch(a)) && (b === undefined || branch(b))
      && (a === undefined || b === undefined || Array.isArray(a) === Array.isArray(b));
    if (keys.size && comparable && (!depth || (nested && depth < 64))) {
      for (const key of keys) {
        const segment = Array.isArray(a ?? b) ? "[" + key + "]"
          : key && !/[.[\]]/.test(key) ? (path ? "." : "") + key : "[" + JSON.stringify(key) + "]";
        walk(child(a, key), child(b, key), path + segment, depth + 1);
      }
    } else {
      const format = (value: unknown) => typeof value === "string" && !nested && value !== ""
        ? value : JSON.stringify(value);
      let left = format(a), right = format(b);
      if (left === right && typeof a !== typeof b) {
        left = JSON.stringify(a);
        right = JSON.stringify(b);
      }
      result.push({ path: path || "$", before: left, after: right });
    }
  }
  walk(before, after, "", 0);
  return result;
}

// Align unchanged lines. Bound the matrix for large pasted documents.
export function textChanges(before: string, after: string): Difference[] {
  const lines = (s: string) => s ? s.split(/\r\n?|\n/) : [];
  const a = lines(before), b = lines(after);
  const output: Difference[] = [];
  let i = 0, j = 0;
  function pair(hasLeft: boolean, hasRight: boolean) {
    const path = (hasLeft ? i + 1 : "–") + " / " + (hasRight ? j + 1 : "–");
    output.push({ path, before: hasLeft ? a[i++] : undefined, after: hasRight ? b[j++] : undefined });
  }
  while (i < a.length && a[i] === b[j]) pair(true, true);
  let endA = a.length, endB = b.length;
  while (i < endA && j < endB && a[endA - 1] === b[endB - 1]) { endA--; endB--; }
  const width = endB - j + 1, startA = i, startB = j;
  const offset = (x: number, y: number) => (x - startA) * width + y - startB;
  const cells = width * (endA - i + 1);
  const lcs = new Uint32Array(cells <= 1_000_000 ? cells : 0);
  if (lcs.length) {
    for (let x = endA - 1; x >= i; x--) {
      for (let y = endB - 1; y >= j; y--) {
        lcs[offset(x, y)] = a[x] === b[y] ? lcs[offset(x + 1, y + 1)] + 1
          : Math.max(lcs[offset(x, y + 1)], lcs[offset(x + 1, y)]);
      }
    }
  }
  while (i < endA || j < endB) {
    if (i === endA) pair(false, true);
    else if (j === endB) pair(true, false);
    else if (!lcs.length || a[i] === b[j] || lcs[offset(i, j)] === lcs[offset(i + 1, j + 1)]) pair(true, true);
    else if (lcs[offset(i + 1, j)] >= lcs[offset(i, j + 1)]) pair(true, false);
    else pair(false, true);
  }
  while (i < a.length) pair(true, true);
  return output;
}
