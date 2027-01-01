import type { FileEntry } from "@/components/base/file-upload/file-model";
export type { FileEntry };

export type BrowserState = {
  folder?: string;
  query: string;
  view: "grid" | "list";
  page: number;
  selected: string[];
};

export function browse(files: readonly FileEntry[], state: BrowserState, limit: number) {
  const folders = new Map(files.filter(file => file.kind === "folder").map(file => [file.id, file]));
  const path: FileEntry[] = [];
  const visited = new Set<string>();
  let folder = state.folder;
  while (folder && !visited.has(folder)) {
    const parent = folders.get(folder);
    if (!parent) break;
    visited.add(folder);
    path.unshift(parent);
    folder = parent.parentId;
  }
  const query = state.query.trim().toLowerCase();
  const matches = files.filter(file => file.parentId === path.at(-1)?.id && file.name.toLowerCase().includes(query));
  const size = Math.max(1, Math.floor(limit) || 1);
  const pages = Math.max(1, Math.ceil(matches.length / size));
  const page = Math.max(1, Math.min(state.page, pages));
  return { path, matches, page, pages, rows: matches.slice((page - 1) * size, page * size) };
}

export type RemoteFolder = Pick<FileEntry, "id" | "name">;
export type RemotePage = { total: number; path?: readonly RemoteFolder[] };

/** The host has already searched, ordered and sliced these rows. */
export function remotePage(files: readonly FileEntry[], state: BrowserState, limit: number, remote: RemotePage) {
  const size = Number.isFinite(limit) ? Math.max(1, Math.floor(limit)) : 1;
  const total = Number.isFinite(remote.total) ? Math.max(0, Math.floor(remote.total)) : 0;
  const pages = Math.max(1, Math.ceil(total / size));
  const page = Math.min(pages, Math.max(1, Math.trunc(state.page) || 1));
  return { path: remote.path ?? [], rows: files, page, pages, total };
}

export function toggleSelection(ids: string[], id: string) {
  return ids.includes(id) ? ids.filter(key => key !== id) : [...ids, id];
}

export function cropBounds(width: number, height: number, zoom: number, x: number, y: number) {
  const unit = (v: number) => Math.min(1, Math.max(0, v));
  const side = Math.min(width, height) / Math.max(1, zoom);
  return { side, left: (width - side) * unit(x), top: (height - side) * unit(y) };
}

/** The preview owns object URLs it creates. Caller-supplied URLs remain caller-owned. */
export async function resolvePreview({ blob, ...entry }: FileEntry & { blob?: Blob }, signal: AbortSignal): Promise<FileEntry> {
  signal.throwIfAborted();
  if (entry.expired || !blob) return entry;
  if (entry.kind === "text") {
    const text = await blob.text();
    signal.throwIfAborted();
    return { ...entry, text };
  }
  let media = blob;
  if (entry.kind === "pdf") {
    // Never embed arbitrary uploaded content as an active same-origin document.
    if (await blob.slice(0, 5).text() !== "%PDF-") throw new TypeError("Invalid PDF");
    media = blob.slice(0, blob.size, "application/pdf");
  }
  signal.throwIfAborted();
  const url = URL.createObjectURL(media);
  signal.addEventListener("abort", () => URL.revokeObjectURL(url), { once: true });
  return { ...entry, url };
}
