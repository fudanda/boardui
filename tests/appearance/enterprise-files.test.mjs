import test from "node:test";
import assert from "node:assert/strict";
import { dependencies } from "./inventory.mjs";
import { localEntries, slugOf } from "../../components/application/docs/components-index.ts";
import { translateChinese } from "../../components/foundations/language/messages.ts";
import { fileKind, fileProblem, formatFileSize, runUpload } from "../../components/base/file-upload/file-model.ts";
import { browse, remotePage, resolvePreview, toggleSelection, cropBounds } from "../../components/application/files/model.ts";

test("M7.11 controls are documented in Chinese and independent of routes, fixtures and frameworks", () => {
  const slugs = ["file-upload", "upload-queue", "file-attachment", "file-type-icon", "file-name-cell", "file-grid-card",
    "file-browser", "file-preview", "image-viewer", "file-detail", "watermark", "avatar-cropper", "file-management"];
  const entries = localEntries.filter(item => slugs.includes(slugOf(item)));
  assert.equal(entries.length, slugs.length);
  for (const item of entries) for (const text of [item.name, item.description])
    assert.match(translateChinese(text), /[\u4e00-\u9fff]/u, text);
  const graph = dependencies(["components/base/file-upload/file-upload.tsx", ...["file-browser", "preview", "avatar-cropper"]
    .map(name => "components/application/files/" + name + ".tsx")]);
  assert.deepEqual(graph.files.filter(f => /application\/(app-shell|enterprise|docs)\/|^app\//.test(f)), []);
  assert.deepEqual(graph.packages.filter(name => ["next", "react-router", "react-router-dom"].includes(name)), []);
});

const task = { id: "1", file: new File(["ok"], "tiny.txt"), status: "uploading", progress: 0 };
const entry = { id: "saved", name: "tiny.txt", kind: "text" };
test("C85 rejects invalid files before a transfer and accepts the exact size limit", () => {
  assert.equal(fileProblem(task.file, undefined, Infinity), undefined);
  assert.equal(fileProblem(task.file, ["TXT"], 2), undefined);
  assert.equal(fileProblem(task.file, ["txt"], 1), "The file exceeds the size limit");
  assert.equal(fileProblem(task.file, ["png"], 2), "Unsupported file format");
  assert.equal(fileProblem(new File([], "empty.txt"), ["txt"], 2), "The selected file is empty");
  assert.equal(formatFileSize(0), "0 B");
  assert.equal(fileProblem(new File(["ok"], "README"), undefined, 2), undefined);
  assert.equal(fileProblem(new File([], "README"), undefined, 2), "The selected file is empty");
  assert.equal(fileProblem(task.file, undefined, 1), "The file exceeds the size limit");
  assert.equal(fileProblem(task.file, [], 2), "Unsupported file format");
});

test("C86 only publishes bounded monotonic progress and one final record", async () => {
  const events = [];
  let late;
  const result = await runUpload(task, async (file, { onProgress }) => {
    assert.equal(file, task.file);
    late = onProgress;
    [25, -4, 22, NaN, Infinity, 115].forEach(onProgress);
    return entry;
  }, new AbortController().signal, v => events.push(v));
  late(50);
  assert.equal(result, entry);
  assert.deepEqual(events.map(v => [v.status, v.progress]), [["uploading", 25], ["uploading", 100], ["complete", 100]]);
});

test("C86 abort ignores a late result even when the host cannot cancel", async () => {
  const control = new AbortController();
  const events = [];
  const pending = runUpload(task, async (_, { onProgress }) => {
    await Promise.resolve();
    onProgress(66);
    return entry;
  }, control.signal, row => events.push(row));
  control.abort();
  assert.equal(await pending, undefined);
  assert.deepEqual(events, []);
});

test("C86 a failed attempt hides the host error and a new attempt succeeds", async () => {
  const events = [];
  const attempt = fn => runUpload(task, fn, new AbortController().signal, row => events.push(row));
  await attempt(() => { throw Error("private details"); });
  assert.equal(events[0].error, "Upload failed");
  await attempt(async () => entry);
  assert.deepEqual(events.map(v => v.status), ["failed", "complete"]);
});

test("C88 file types include common formats and use a neutral fallback for unknown extensions", () => {
  assert.deepEqual(["x.WEBP", "x.pdf", "a.md", "x.ZIP", "x.csv", "x.mp3", "x.mp4", "x.jpg.exe", "png"].map(fileKind),
    ["image", "pdf", "text", "archive", "sheet", "audio", "video", "other", "other"]);
});

const files = [
  { id: "1", kind: "folder", name: "Parent" }, { id: "2", parentId: "1", kind: "folder", name: "Nested" },
  ...["A", "B", "C"].map(id => ({ id, name: "Record-" + id, parentId: "2", kind: "text" })),
];
const state = { folder: "2", view: "list", query: " RECORD ", page: 2, selected: ["A"] };
test("C91 folder search, page and selection survive changing the view", () => {
  const page = browse(files, state, 2);
  assert.deepEqual(page.path.map(f => f.name), ["Parent", "Nested"]);
  assert.deepEqual(page.rows.map(f => f.id), ["C"]);
  assert.deepEqual(page, browse(files, { ...state, view: "grid" }, 2));
  const updated = toggleSelection(state.selected, "C");
  assert.deepEqual(updated, ["A", "C"]);
  assert.deepEqual(toggleSelection(updated, "A"), ["C"]);
  assert.equal(browse(files.slice(0, 4), state, 2).page, 1);
});

test("C91 stale folders, loops and empty pages terminate safely", () => {
  const loop = [{ ...files[0], parentId: "2" }, ...files.slice(1)];
  assert.equal(browse(loop, state, 2).path.length, 2);
  assert.equal(browse(files, { ...state, folder: "deleted", query: "" }, 0).rows[0].id, "1");
  assert.equal(browse([], state, 1).page, 1);
});

test("C96 square crop keeps both edges inside wide and tall sources at every zoom", () => {
  assert.deepEqual(cropBounds(400, 200, 1, .5, .5), { left: 100, top: 0, side: 200 });
  assert.deepEqual(cropBounds(200, 400, 2, 1, 0), { left: 100, top: 0, side: 100 });
  for (const w of [80, 900]) for (const zoom of [1, 1.25, 3]) for (const p of [-1, 0.5, 2]) {
    const { left, top, side } = cropBounds(w, 200, zoom, p, 1 - p);
    assert.ok(left >= 0 && top >= 0 && left + side <= w && top + side <= 200);
  }
});

test("A remote page preserves server order, opaque identifiers and breadcrumb labels", () => {
  const files = [{ id: "b", name: "Z", kind: "image" }, { id: "a", name: "A", kind: "text" }];
  const state = { query: "keyword not in file names", page: 3, folder: "2027/01" };
  const remote = { total: 6, path: [{ id: "2027", name: "2027" }, { id: "2027/01", name: "Jan" }] };
  const page = remotePage(files, state, 2, remote);
  assert.deepEqual(page, { path: remote.path, rows: files, page: 3, pages: 3, total: 6 });
  assert.equal(remotePage([], state, 2, { total: 0 }).page, 1);
});

test("A preview revokes only its own object URL and ignores a late result", async () => {
  const request = new AbortController();
  const blob = new Blob(["内容"], { type: "text/plain" });
  const shared = URL.createObjectURL(blob);
  try {
    const entry = { kind: "image", id: "one", name: "A", url: shared };
    const local = await resolvePreview({ ...entry, blob }, request.signal);
    assert.notEqual(local.url, shared);
    assert.equal((await fetch(local.url)).status, 200);
    request.abort();
    await assert.rejects(fetch(local.url));
    assert.equal((await fetch(shared)).status, 200);
    await assert.rejects(resolvePreview({ ...entry, blob }, request.signal), { name: "AbortError" });
  } finally {
    URL.revokeObjectURL(shared);
  }
});

test("A PDF preview requires PDF content and text is decoded without creating an active URL", async () => {
  const request = new AbortController();
  const blob = new Blob(["<script>sample</script>"], { type: "text/html" });
  const file = { id: "one", name: "notes.pdf", kind: "pdf" };
  await assert.rejects(resolvePreview({ ...file, blob }, request.signal), /Invalid PDF/);
  const text = await resolvePreview({ ...file, kind: "text", blob }, request.signal);
  assert.equal(text.text, await blob.text());
  assert.equal(text.url, undefined);
  const pdf = await resolvePreview({ ...file, blob: new Blob(["%PDF-1.7"]) }, request.signal);
  try {
    assert.equal((await fetch(pdf.url)).headers.get("content-type"), "application/pdf");
  } finally { request.abort(); }
});
