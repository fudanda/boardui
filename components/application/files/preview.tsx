"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { RiArrowLeftSLine, RiArrowRightSLine, RiRestartLine, RiZoomInLine, RiZoomOutLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { ErrorState, LoadingState, Result } from "@/components/base/feedback/feedback";
import { Modal, ModalBody, ModalHeader } from "@/components/base/modal/modal";
import { useDirection } from "@/components/foundations/direction/direction";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { resolvePreview, type FileEntry } from "./model";

export function Watermark({ text, children }: { text?: string; children: ReactNode }) {
  const id = useId();
  return <div className="relative isolate min-w-0" data-slot="watermark">
    {children}
    {text && <svg aria-hidden className="pointer-events-none absolute inset-0 z-10 size-full text-text-secondary">
      <defs><pattern id={id} width="200" height="116" patternUnits="userSpaceOnUse">
        <text x="100" y="58" textAnchor="middle" transform="rotate(-24 100 58)" fill="currentColor"
          className="text-body-medium opacity-25">{text.slice(0, 22)}</text>
      </pattern></defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>}
  </div>;
}

export interface ImageViewerProps {
  images: readonly FileEntry[];
  index?: number;
  onIndexChange?: (index: number) => void;
  onClose?: () => void;
}

export function ImageViewer({ images, index, onIndexChange, onClose }: ImageViewerProps) {
  const t = useTranslate();
  const direction = useDirection();
  const [local, choose] = useState(0);
  const position = Math.min(images.length - 1, Math.max(0, index ?? local));
  const file = images[position];
  const step = (delta: number) => {
    const next = (position + delta + images.length) % images.length;
    if (index == null) choose(next);
    onIndexChange?.(next);
  };
  if (!file) return null;
  return <div tabIndex={0} role="group" aria-label={t("Image viewer")} data-slot="image-viewer"
    className="grid min-w-0 grid-cols-1 gap-3 rounded-(--fanoquench-ui-panel-radius) outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
    onKeyDown={event => {
      if (event.key === "Escape") onClose?.();
      if (images.length > 1 && ["ArrowLeft", "ArrowRight"].includes(event.key)) {
        event.preventDefault();
        step((event.key === "ArrowRight") === (direction === "ltr") ? 1 : -1);
      }
    }}>
    {file.expired ? <Result status={403} title={t("File access expired")} /> : <Picture key={file.id + file.url} file={file} />}
    {images.length > 1 && <div className="flex items-center justify-center gap-2 text-body-2-medium text-text-secondary">
      <Button iconOnly variant="secondary" size="small" leadingIcon={RiArrowLeftSLine} aria-label={t("Previous image")} onClick={() => step(-1)} />
      <span aria-live="polite"><bdi>{position + 1} / {images.length}</bdi></span>
      <Button iconOnly variant="secondary" size="small" leadingIcon={RiArrowRightSLine} aria-label={t("Next image")} onClick={() => step(1)} />
    </div>}
  </div>;
}

function Picture({ file }: { file: FileEntry }) {
  const t = useTranslate();
  const [zoom, scale] = useState(100);
  const [angle, rotate] = useState(0);
  const [attempt, retry] = useState(0);
  const [status, set] = useState<"loading" | "ready" | "error">("loading");
  const origin = useRef({ x: 0, y: 0 });
  const [offset, move] = useState({ x: 0, y: 0 });
  if (!file.url || status === "error") return <ErrorState message={t("Preview failed")} onRetry={file.url ?
    () => { retry(n => n + 1); set("loading"); } : undefined} />;
  return <>
    <div className="relative grid h-72 max-h-[48dvh] place-items-center overflow-hidden rounded-(--fanoquench-ui-panel-radius) bg-background-secondary-default"
      style={{ touchAction: zoom > 100 ? "none" : "auto" }}
      onPointerDown={e => {
        if (zoom <= 100) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        origin.current = { x: e.clientX - offset.x, y: e.clientY - offset.y };
      }}
      onPointerMove={e => {
        if (!e.currentTarget.hasPointerCapture(e.pointerId) || zoom <= 100) return;
        const bound = (size: number, value: number) => Math.sign(value) * Math.min(size * (zoom - 100) / 200, Math.abs(value));
        move({ x: bound(e.currentTarget.clientWidth, e.clientX - origin.current.x),
          y: bound(e.currentTarget.clientHeight, e.clientY - origin.current.y) });
      }}>
      {status === "loading" && <LoadingState />}
      <img key={attempt} src={file.url} alt={file.name} draggable={false} onLoad={() => set("ready")} onError={() => set("error")}
        className="absolute inset-0 size-full object-contain"
        style={{ transform: `translate(${offset.x}px, ${offset.y}px) rotate(${angle}deg) scale(${zoom / 100})` }} />
    </div>
    <div className="flex flex-wrap items-center justify-center gap-2 text-body-2-medium text-text-primary">
      <Button size="small" variant="secondary" iconOnly leadingIcon={RiZoomOutLine} aria-label={t("Zoom out")} disabled={zoom <= 50}
        onClick={() => { scale(zoom - 25); move({ x: 0, y: 0 }); }} />
      <bdi aria-live="polite">{zoom}%</bdi>
      <Button size="small" variant="secondary" iconOnly leadingIcon={RiZoomInLine} aria-label={t("Zoom in")} disabled={zoom >= 300}
        onClick={() => scale(zoom + 25)} />
      <Button size="small" variant="secondary" iconOnly leadingIcon={RiRestartLine} aria-label={t("Rotate clockwise")}
        onClick={() => { rotate((angle + 90) % 360); move({ x: 0, y: 0 }); }} />
    </div>
  </>;
}

export interface FilePreviewProps {
  file?: FileEntry;
  onClose: () => void;
  watermark?: string;
  images?: readonly FileEntry[];
  onImageChange?: (file: FileEntry) => void;
  /** Resolve a preview or signal expired access without exposing private data. */
  load?: (file: FileEntry, signal: AbortSignal) => Promise<FileEntry & { blob?: Blob }>;
  renderers?: Partial<Record<FileEntry["kind"], (file: FileEntry) => ReactNode>>;
}

export function FilePreview(props: FilePreviewProps) {
  if (!props.file) return null;
  return <Modal size="xl" isOpen onOpenChange={open => { if (!open) props.onClose(); }}>
    <ModalHeader title={<bdi className="wrap-anywhere">{props.file.name}</bdi>} />
    <ModalBody>
      <Watermark text={props.watermark}>
        <PreviewContent key={props.file.id} {...props} file={props.file} />
      </Watermark>
    </ModalBody>
  </Modal>;
}

function PreviewContent({ file, load, renderers, images, onImageChange }: FilePreviewProps & { file: FileEntry }) {
  const t = useTranslate();
  const [result, resolve] = useState<FileEntry | "failed">();
  const [attempt, retry] = useState(0);
  const loader = useRef(load);
  loader.current = load;
  const request = useRef(file);
  request.current = file;
  const needsLoad = !!load && !file.expired;
  useEffect(() => {
    if (!needsLoad || !loader.current) return;
    const controller = new AbortController();
    const { signal } = controller;
    resolve(undefined);
    const run = loader.current;
    void Promise.resolve().then(() => run(request.current, signal))
      .then(data => resolvePreview(data, signal))
      .then(data => { if (!signal.aborted) resolve(data); },
        () => { if (!signal.aborted) resolve("failed"); });
    return () => controller.abort();
  }, [attempt, needsLoad]);
  const item = needsLoad ? result : file;
  if (!item) return <LoadingState />;
  if (item === "failed") return <ErrorState message={t("Preview failed")} onRetry={() => retry(n => n + 1)} />;
  if (item.expired) return <Result status={403} title={t("File access expired")} />;
  const render = renderers?.[item.kind];
  if (render) return <>{render(item)}</>;
  if (item.kind === "text" && item.text != null)
    return <pre dir="auto" className="min-h-40 whitespace-pre-wrap wrap-anywhere text-body-regular text-text-primary">{item.text}</pre>;
  if (item.kind === "video" && item.url)
    return <video controls preload="metadata" aria-label={item.name} className="max-h-[65dvh] w-full" src={item.url} />;
  if (item.kind === "audio" && item.url)
    return <audio controls preload="metadata" aria-label={item.name} className="w-full min-w-0" src={item.url} />;
  if (item.kind === "pdf" && item.url?.startsWith("blob:"))
    return <object type="application/pdf" data={item.url} aria-label={item.name} className="h-[65dvh] w-full">
      <Result status="empty" title={t("Preview unavailable for this format")} />
    </object>;
  if (item.kind === "image") {
    const gallery = onImageChange && images?.some(image => image.id === item.id) ?
      images.map(image => image.id === item.id ? item : image) : [item];
    return <ImageViewer images={gallery} index={gallery.indexOf(item)} onIndexChange={i => onImageChange?.(gallery[i])} />;
  }
  return <Result status="empty" title={t("Preview unavailable for this format")} />;
}
