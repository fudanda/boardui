"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/base/buttons/button";
import { Banner, LoadingState } from "@/components/base/feedback/feedback";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal";
import { Slider } from "@/components/base/slider/slider";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { cropBounds } from "./model";

export interface AvatarCropperProps {
  src: string;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  /** Receive the square PNG. Reject to keep editing. */
  onSave: (blob: Blob) => void | Promise<void>;
  size?: number;
}

export function AvatarCropper(props: AvatarCropperProps) {
  return props.isOpen ? <CropSession key={props.src} {...props} /> : null;
}

function CropSession({ src, size = 256, onOpenChange, onSave }: AvatarCropperProps) {
  const t = useTranslate();
  const image = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const preview = useRef<HTMLCanvasElement>(null);
  const origin = useRef({ x: 0, y: 0 });
  const [status, set] = useState<"loading" | "ready" | "error">("loading");
  const [error, fail] = useState(false);
  const [pending, saving] = useState(false);
  const [zoom, scale] = useState(100);
  const [x, moveX] = useState(50);
  const [y, moveY] = useState(50);
  const pixels = Math.min(2048, Math.max(1, Math.round(size) || 256));
  useLayoutEffect(() => {
    const img = image.current;
    if (!img || status !== "ready") return;
    const { left, top, side } = cropBounds(img.naturalWidth, img.naturalHeight, zoom / 100, x / 100, y / 100);
    for (const target of [canvas.current, preview.current]) {
      const ctx = target?.getContext("2d");
      if (!target || !ctx) { set("error"); return; }
      ctx.clearRect(0, 0, target.width, target.height);
      ctx.drawImage(img, left, top, side, side, 0, 0, target.width, target.height);
    }
  }, [status, zoom, x, y, pixels]);
  async function save() {
    if (pending || !canvas.current || status !== "ready") return;
    saving(true);
    fail(false);
    try {
      const output = canvas.current;
      const blob = await new Promise<Blob>((resolve, reject) =>
        output.toBlob(value => value ? resolve(value) : reject(), "image/png"));
      await onSave(blob);
      onOpenChange(false);
    } catch { fail(true); }
    finally { saving(false); }
  }
  return <Modal isOpen onOpenChange={onOpenChange} isDismissable={!pending} isKeyboardDismissDisabled={pending}>
    <ModalHeader title={t("Crop avatar")} showCloseButton={!pending} />
    <ModalBody>
      <div data-slot="avatar-cropper" className="grid min-w-0 grid-cols-1 gap-4">
        <img ref={image} alt="" className="hidden" crossOrigin="anonymous" src={src} onLoad={() => set("ready")} onError={() => set("error")} />
        {status === "loading" && <LoadingState />}
        {status === "error" && <Banner tone="error">{t("Preview failed")}</Banner>}
        {status === "ready" && <>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <canvas ref={canvas} width={pixels} height={pixels} aria-label={t("Crop area")}
              className="aspect-square w-48 max-w-full cursor-move touch-none rounded-xl bg-background-secondary-default"
              onPointerDown={event => {
                event.currentTarget.setPointerCapture(event.pointerId);
                origin.current = { x: event.clientX, y: event.clientY };
              }}
              onPointerMove={event => {
                const img = image.current;
                if (pending || !img || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
                const { side } = cropBounds(img.naturalWidth, img.naturalHeight, zoom / 100, 0, 0);
                const adjust = (value: number, delta: number, dimension: number) => dimension <= side ? value :
                  Math.max(0, Math.min(100, value - delta * 100 * side / event.currentTarget.clientWidth / (dimension - side)));
                moveX(adjust(x, event.clientX - origin.current.x, img.naturalWidth));
                moveY(adjust(y, event.clientY - origin.current.y, img.naturalHeight));
                origin.current = { x: event.clientX, y: event.clientY };
              }} />
            <canvas ref={preview} width={96} height={96} aria-label={t("Avatar preview")} className="size-20 rounded-full" />
          </div>
          <Slider label={t("Zoom")} thumbLabel={t("Zoom")} value={zoom} minValue={100} maxValue={300} isDisabled={pending} onChange={scale} />
          <Slider label={t("Horizontal position")} thumbLabel={t("Horizontal position")} value={x} isDisabled={pending} onChange={moveX} />
          <Slider label={t("Vertical position")} thumbLabel={t("Vertical position")} value={y} isDisabled={pending} onChange={moveY} />
        </>}
        {error && <Banner tone="error">{t("Could not save avatar")}</Banner>}
      </div>
    </ModalBody>
    <ModalFooter>
      <Button variant="secondary" disabled={pending} onClick={() => onOpenChange(false)}>{t("Cancel")}</Button>
      <Button pending={pending} disabled={status !== "ready"} onClick={save}>{t("Save avatar")}</Button>
    </ModalFooter>
  </Modal>;
}
