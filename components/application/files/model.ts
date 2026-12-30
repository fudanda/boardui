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

export function toggleSelection(ids: string[], id: string) {
  return ids.includes(id) ? ids.filter(key => key !== id) : [...ids, id];
}

export function cropBounds(width: number, height: number, zoom: number, x: number, y: number) {
  const unit = (v: number) => Math.min(1, Math.max(0, v));
  const side = Math.min(width, height) / Math.max(1, zoom);
  return { side, left: (width - side) * unit(x), top: (height - side) * unit(y) };
}
