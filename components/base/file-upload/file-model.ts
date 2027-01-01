export type FileKind = "folder" | "image" | "text" | "pdf" | "sheet" | "archive" | "audio" | "video" | "other";

export interface FileEntry {
  id: string;
  name: string;
  parentId?: string;
  kind: FileKind;
  size?: number;
  url?: string;
  thumbnail?: string;
  text?: string;
  expired?: boolean;
  owner?: string;
  modified?: string;
}

export function fileKind(name: string): FileKind {
  const ext = name.slice(name.lastIndexOf(".") + 1).toLowerCase();
  if (!name.includes(".")) return "other";
  if (["png", "webp", "jpg", "jpeg", "gif", "avif"].includes(ext)) return "image";
  if (["txt", "md", "json", "log"].includes(ext)) return "text";
  if (["xlsx", "xls", "csv"].includes(ext)) return "sheet";
  if (["zip", "7z", "tar", "gz"].includes(ext)) return "archive";
  if (["mp3", "wav", "ogg"].includes(ext)) return "audio";
  if (["mp4", "webm"].includes(ext)) return "video";
  return ext === "pdf" ? "pdf" : "other";
}

export function formatFileSize(bytes: number) {
  if (bytes < 1024) return bytes + " B";
  const unit = bytes >= 1024 ** 3 ? "GB" : bytes >= 1024 ** 2 ? "MB" : "KB";
  const n = bytes / (unit === "GB" ? 1024 ** 3 : unit === "MB" ? 1024 ** 2 : 1024);
  return (n >= 10 ? Math.round(n) : Math.round(n * 10) / 10) + " " + unit;
}

export function fileProblem(file: Pick<File, "name" | "size">, extensions: readonly string[] | undefined, maxBytes: number) {
  const dot = file.name.lastIndexOf(".");
  if (extensions && (dot < 1 || !extensions.some(ext => ext.toLowerCase() === file.name.slice(dot + 1).toLowerCase())))
    return "Unsupported file format";
  if (file.size === 0) return "The selected file is empty";
  if (file.size > maxBytes) return "The file exceeds the size limit";
}

export type Upload = (file: File, options: { signal: AbortSignal; onProgress: (percent: number) => void }) => Promise<FileEntry>;
export type UploadTask = {
  id: string;
  file: File;
  progress: number;
  status: "uploading" | "complete" | "cancelled" | "failed" | "rejected";
  error?: string;
  result?: FileEntry;
  /** Host-side discard is still in flight. */
  discarding?: boolean;
};

// Each attempt owns its signal. Aborted attempts cannot publish late progress or results.
export async function runUpload(task: UploadTask, upload: Upload, signal: AbortSignal, publish: (task: UploadTask) => void) {
  let progress = 0;
  let settled = false;
  let result: FileEntry;
  try {
    signal.throwIfAborted();
    result = await upload(task.file, { signal, onProgress(value) {
      if (signal.aborted || settled || !Number.isFinite(value) || value <= progress) return;
      progress = Math.min(100, Math.round(value));
      publish({ ...task, progress });
    } });
  } catch {
    if (!signal.aborted) publish({ ...task, status: "failed", progress, error: "Upload failed" });
    return;
  } finally { settled = true; }
  if (!signal.aborted) {
    publish({ ...task, progress: 100, status: "complete", result });
    return result;
  }
}
