"use client";

import { useEffect, useRef, useState } from "react";
import { RiAttachment2, RiFolder3Line, RiRefreshLine, RiUpload2Line } from "@remixicon/react";
import { StarterFrame } from "@/components/application/app-shell/starter-frame";
import { ChartPanel, StatGrid } from "@/components/application/analytics/presentation";
import { PieChart } from "@/components/application/analytics/distributions";
import { AvatarCropper } from "@/components/application/files/avatar-cropper";
import { FileBrowser, initialBrowser, type FileEntry } from "@/components/application/files/file-browser";
import { FileAttachment, FileDetail } from "@/components/application/files/file-items";
import { FilePreview, Watermark } from "@/components/application/files/preview";
import { PageContainer } from "@/components/application/page-layout/page-container";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { FileUpload, type Upload } from "@/components/base/file-upload/file-upload";
import { fileKind, formatFileSize } from "@/components/base/file-upload/file-model";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

const photos = [
  ["sunrise", "Sunrise", 150730], ["floral", "Spring flowers", 262346], ["kitchen", "Kitchen", 228236],
  ["space-squid", "Outer space", 115788], ["seafood", "Seafood", 116840], ["shark-collage", "Ocean", 315510],
] as const;

function samples(t: (key: string) => string): FileEntry[] {
  const text = t("Draft ready for review. Use the file menu to inspect details or download a copy.");
  const size = new TextEncoder().encode(text).length;
  const entries: FileEntry[] = [
    { id: "design", name: t("Design assets"), kind: "folder" },
    { id: "reports", name: t("Project reports"), kind: "folder" },
    ...photos.map(([id, label, size]) => ({ id, name: t(label) + ".webp", kind: "image" as const, size, url: "/carousel/" + id + ".webp" })),
    { id: "brief", name: t("Project brief") + ".txt", kind: "text", size, text },
    { id: "sheet", name: t("Budget") + ".csv", kind: "sheet", text: "id,total\n1,200\n", size: 15 },
    { id: "stale", name: t("Archived report") + ".pdf", kind: "pdf", expired: true, size: 301311 },
    { id: "retry", name: t("Review notes") + ".txt", kind: "text", size, text },
    { id: "brand", name: t("Brand assets"), parentId: "design", kind: "folder" },
    { id: "vending", name: t("Vending machine") + ".webp", parentId: "design", kind: "image", size: 116124, url: "/carousel/vending-machine.webp" },
    { id: "logo", name: "FanoQuench UI.svg", parentId: "brand", kind: "image", url: "/brand/fanoquench-ui.svg" },
    { id: "report", name: t("Monthly report") + ".txt", parentId: "reports", kind: "text", size, text },
  ];
  return entries.map(file => ({ ...file, owner: t("Design team"), modified: "2026-12-18" }));
}

function download(file: FileEntry) {
  if (file.expired || (!file.url && file.text == null)) return;
  const link = document.createElement("a");
  link.download = file.name;
  link.href = file.url ?? URL.createObjectURL(new Blob([file.text!], { type: "text/plain;charset=utf-8" }));
  link.click();
  if (!file.url) setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export function FilesDemo() {
  const t = useTranslate();
  const [revision, reset] = useState(0);
  const title = t("File management");
  return <StarterFrame title={title} icon={RiFolder3Line}>
    <main data-slot="files-demo" className="min-h-0 min-w-0 bg-background-full">
      <Library key={revision} title={title} reset={() => reset(n => n + 1)} />
    </main>
  </StarterFrame>;
}

function Library({ title, reset }: { title: string; reset: () => void }) {
  const t = useTranslate();
  const [browser, change] = useState(initialBrowser);
  const [added, add] = useState<FileEntry[]>([]);
  const [attachments, attach] = useState(["brief", "sunrise"]);
  const [readOnly, lock] = useState(false);
  const [panel, show] = useState<"uploads" | "attachments" | "statistics">();
  const [detail, inspect] = useState<string>();
  const [preview, view] = useState<string>();
  const [crop, edit] = useState<string>();
  const [avatar, save] = useState<string>();
  const [marked, mark] = useState(false);
  const [failNext, simulate] = useState(false);
  const fail = useRef(false);
  const retried = useRef(false);
  const urls = useRef(new Set<string>());
  const destinations = useRef(new WeakMap<File, string | undefined>());
  useEffect(() => {
    const owned = urls.current;
    return () => { owned.forEach(url => URL.revokeObjectURL(url)); owned.clear(); };
  }, []);
  const files = [...added, ...samples(t)];
  const current = files.find(file => file.id === detail);
  const active = files.find(file => file.id === preview);
  const selected = files.filter(file => attachments.includes(file.id));
  const watermark = marked ? "FanoQuench UI · " + t("Internal use") : undefined;
  const upload: Upload = async (file, { signal, onProgress }) => {
    if (!destinations.current.has(file)) destinations.current.set(file, browser.folder);
    const reject = fail.current;
    if (reject) { fail.current = false; simulate(false); }
    for (let i = 1; i <= 10; i++) {
      await new Promise(resolve => setTimeout(resolve, 220));
      signal.throwIfAborted();
      if (reject && i === 5) throw new Error();
      onProgress(i * 10);
    }
    const kind = fileKind(file.name);
    const text = kind === "text" ? await file.slice(0, 32000).text() : undefined;
    signal.throwIfAborted();
    const url = URL.createObjectURL(file);
    urls.current.add(url);
    return { id: crypto.randomUUID(), parentId: destinations.current.get(file), kind, url, name: file.name, size: file.size,
      owner: t("You"), modified: new Date().toISOString().slice(0, 10), text };
  };
  const open = (file: FileEntry) => {
    inspect(undefined);
    if (file.kind === "folder") change({ ...browser, folder: file.id, page: 1, query: "" });
    else view(file.id);
  };
  const section = "min-w-0 rounded-[var(--fanoquench-ui-panel-radius,var(--radius-3xl))] border border-border-button-default bg-background-primary-default p-3 sm:p-4";
  const documents = files.filter(file => file.kind !== "folder");
  const photos = documents.filter(file => file.kind === "image").length;
  const types = ["image", "text", "pdf", "sheet", "other"];
  const totals = types.map((kind, i) => ({
    id: kind, label: [t("Images"), t("Text files"), "PDF", t("Spreadsheets"), t("Other")][i],
    value: documents.filter(file => kind === "other" ? !types.slice(0, 4).includes(file.kind) : file.kind === kind)
      .reduce((total, file) => total + (file.size ?? 0), 0),
  })).filter(entry => entry.value > 0);
  return <PageContainer title={title} toolbar={<>
    <Button variant="secondary" iconOnly leadingIcon={RiRefreshLine} aria-label={t("Reset demo")} size="small" onClick={reset} />
    <Button variant="secondary" size="small" leadingIcon={RiAttachment2} aria-pressed={panel === "attachments"}
      onClick={() => show(panel === "attachments" ? undefined : "attachments")}>{t("Attachments")} · {selected.length}</Button>
    <Button size="small" leadingIcon={RiUpload2Line} aria-pressed={panel === "uploads"}
      onClick={() => show(panel === "uploads" ? undefined : "uploads")}>{t("Upload files")}</Button>
  </>}>
    <div className="grid min-w-0 grid-cols-1 gap-3 pb-4">
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <img className="size-10 rounded-full object-cover" src={avatar ?? "/avatars/aspen-lubin.webp"} alt={t("Avatar preview")} />
          <Button size="small" variant="secondary" onClick={() => edit(avatar ?? "/avatars/aspen-lubin.webp")}>{t("Crop avatar")}</Button>
          <span className="text-body-2-regular text-text-secondary">{t("Files")} · {files.filter(file => file.kind !== "folder").length}
            {" · "}{formatFileSize(files.reduce((total, file) => total + (file.size ?? 0), 0))}</span>
        </div>
        <Button variant="secondary" size="small" aria-pressed={panel === "statistics"}
          onClick={() => show(panel === "statistics" ? undefined : "statistics")}>{t("File statistics")}</Button>
        <Checkbox isSelected={marked} onChange={mark}>{t("Watermark")}</Checkbox>
      </div>
      {panel === "statistics" && <ChartPanel title={t("Storage by type")} summary={t("Includes all folders with known file sizes.")}>
        <StatGrid items={[
          { id: "total", label: t("Files"), value: documents.length, caption: t("All folders") },
          { id: "images", label: t("Images"), value: photos, caption: t("All folders"), tone: "purple" },
          { id: "attached", label: t("Attachments"), value: selected.length, caption: t("View attachments"), tone: "emerald",
            onClick: () => show("attachments") },
        ]} />
        <PieChart items={totals} format={formatFileSize} donut />
      </ChartPanel>}
      <section hidden={panel !== "uploads"} className={section}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-body-2-regular text-text-secondary">{t("Local demo only. Files stay in this tab until you reset or reload.")}</p>
          <Checkbox isSelected={failNext} onChange={value => { fail.current = value; simulate(value); }}>{t("Fail next upload")}</Checkbox>
        </div>
        <FileUpload multiple upload={upload} allowedExtensions={["png", "jpg", "jpeg", "webp", "txt", "pdf", "csv"]}
          onUploaded={entry => { add(rows => [entry, ...rows]); change(old => old.folder === entry.parentId ?
            { ...old, page: 1, query: "" } : old); }} />
      </section>
      {panel === "attachments" && <section className={section}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-headline-medium text-text-primary">{t("Attachments")}</h2>
          <Checkbox isSelected={readOnly} onChange={lock}>{t("Read-only")}</Checkbox>
        </div>
        <FileAttachment files={selected} readOnly={readOnly} onPreview={open} onDownload={download}
          onRemove={file => attach(rows => rows.filter(id => id !== file.id))} />
      </section>}
      <div className={section}>
        <Watermark text={watermark}>
          <FileBrowser files={files} value={browser} onChange={change} onPreview={open} onDetail={file => inspect(file.id)}
            onDownload={download} selectionActions={chosen => <Button size="small" disabled={readOnly || chosen.every(file => file.expired || attachments.includes(file.id))}
              onClick={() => {
                attach(ids => Array.from(new Set([...ids, ...chosen.filter(file => !file.expired).map(file => file.id)])));
                change({ ...browser, selected: [] }); show("attachments");
              }}>{t("Attach selected")}</Button>} />
        </Watermark>
      </div>
    </div>
    <FileDetail file={current} onClose={() => inspect(undefined)} onPreview={open} onDownload={download}
      relations={current && attachments.includes(current.id) ? t("Attachments") : t("File management")}>
      {current?.kind === "image" && current.url && !current.expired && <Button variant="secondary"
        onClick={() => { inspect(undefined); edit(current.url); }}>{t("Crop avatar")}</Button>}
    </FileDetail>
    <FilePreview file={active} onClose={() => view(undefined)} watermark={watermark}
      images={files.filter(file => file.kind === "image" && file.parentId === active?.parentId && !file.expired)}
      onImageChange={open} load={async (file, signal) => {
        await new Promise(resolve => setTimeout(resolve, 180));
        signal.throwIfAborted();
        if (file.id === "retry" && !retried.current) { retried.current = true; throw new Error(); }
        return file;
      }} />
    <AvatarCropper src={crop ?? ""} isOpen={!!crop} onOpenChange={open => { if (!open) edit(undefined); }}
      onSave={blob => {
        const url = URL.createObjectURL(blob);
        urls.current.add(url);
        save(url);
        add(rows => [{ id: crypto.randomUUID(), parentId: browser.folder, name: t("Avatar") + ".png", size: blob.size, kind: "image", url }, ...rows]);
        change({ ...browser, page: 1, query: "" });
      }} />
  </PageContainer>;
}
