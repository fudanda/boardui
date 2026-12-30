export type DownloadFile = { name: string; blob: Blob };
export type ImportRow = {
  row: number;
  status: "create" | "update" | "skip" | "error";
  label?: string;
  message?: string;
};
export type ImportPreview<T> = { rows: readonly ImportRow[]; payload: T };
export type ImportSource = { file: File; strategy: string };

export function fileProblem(file: Pick<File, "name" | "size">, extensions: readonly string[], maxBytes: number) {
  const dot = file.name.lastIndexOf(".");
  if (dot < 1 || !extensions.some(ext => ext.toLowerCase() === file.name.slice(dot + 1).toLowerCase()))
    return "Unsupported file format";
  if (file.size === 0) return "The selected file is empty";
  if (file.size > maxBytes) return "The file exceeds the size limit";
}

export function summarizeImport(rows: readonly ImportRow[]) {
  const counts = { create: 0, update: 0, skip: 0, error: 0 };
  for (const row of rows) counts[row.status]++;
  return { counts, canCommit: !counts.error && counts.create + counts.update > 0 };
}
