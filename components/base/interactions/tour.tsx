"use client";

import { useId, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { Dialog, Modal, ModalOverlay } from "react-aria-components";
import { Button } from "@/components/base/buttons/button";
import { useDirection } from "@/components/foundations/direction/direction";
import { ScrollFade, useScrollFade } from "@/components/foundations/scroll-fade/scroll-fade";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { cx } from "@/utils/cx";

export type TourStep = {
  title: string;
  description: ReactNode;
  target?: RefObject<HTMLElement | null>;
};

export interface TourProps {
  steps: readonly TourStep[];
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onFinish?: () => void;
  onSkip?: () => void;
}

export function Tour(props: TourProps) {
  return props.isOpen && props.steps.length > 0 ? <ActiveTour {...props} /> : null;
}

function ActiveTour({ steps, onOpenChange, onFinish, onSkip }: TourProps) {
  const t = useTranslate();
  const direction = useDirection();
  const [index, select] = useState(0);
  const current = Math.min(index, steps.length - 1);
  const step = steps[current];
  const title = useId();
  const description = useId();
  const fade = useScrollFade();
  const scroller = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const [surface, setSurface] = useState<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    if (!surface) return;
    const target = step.target?.current;
    const node = panel.current!;
    const ring = frame.current!;
    if (scroller.current) scroller.current.scrollTop = 0;
    target?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
    function update() {
      const rect = target?.getBoundingClientRect();
      const box = surface!.getBoundingClientRect();
      const visible = rect && rect.height && rect.width && rect.top < box.bottom && rect.left < box.right
        && rect.bottom > box.top && rect.right > box.left;
      const width = node.offsetWidth;
      const height = node.offsetHeight;
      let x = (box.width - width) / 2;
      let y = (box.height - height) / 2;
      const hole = { top: 0, left: 0, height: 0, width: 0 };
      if (rect && visible) {
        const top = rect.top - box.top;
        const left = rect.left - box.left;
        Object.assign(hole, { top: top - 5, left: left - 5, width: rect.width + 10, height: rect.height + 10 });
        x = left + (rect.width - width) / 2;
        const below = top + rect.height + 16;
        const above = top - height - 16;
        if (below + height + 12 <= box.height) y = below;
        else if (above >= 12) y = above;
        else if (left + rect.width + width + 28 <= box.width) x = left + rect.width + 16;
        else if (left - width - 28 >= 0) x = left - width - 16;
        else y = top > box.height - (top + rect.height) ? above : below;
      }
      Object.assign(ring.style, {
        top: hole.top + "px", left: hole.left + "px", width: hole.width + "px", height: hole.height + "px",
      });
      node.style.left = Math.max(12, Math.min(box.width - width - 12, x)) + "px";
      node.style.top = Math.max(12, Math.min(box.height - height - 12, y)) + "px";
    }
    update();
    const observer = new ResizeObserver(update);
    observer.observe(surface);
    observer.observe(node);
    if (target) observer.observe(target);
    window.addEventListener("scroll", update, true);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update, true);
    };
  }, [surface, step.target, current]);

  function close(finished: boolean) {
    onOpenChange(false);
    if (finished) onFinish?.();
    else onSkip?.();
  }
  const last = current === steps.length - 1;
  return <ModalOverlay isOpen onOpenChange={open => { if (!open) close(false); }}
    className="fixed inset-0 z-100 overflow-hidden" dir={direction} ref={setSurface}>
    <div ref={frame} aria-hidden data-slot="tour-highlight"
      className="pointer-events-none absolute rounded-xl outline-2 outline-accent-500"
      style={{ boxShadow: "0 0 0 150vmax var(--fanoquench-ui-modal-backdrop)" }} />
    <Modal ref={panel} className="absolute w-80 max-w-[calc(100%-1.5rem)] rounded-3xl border border-border-button-default bg-background-primary-default shadow-(--fanoquench-ui-modal-shadow)">
      <Dialog aria-labelledby={title} aria-describedby={description}
        className="flex max-h-[calc(100dvh-2rem)] flex-col gap-3 p-4 text-text-primary outline-none">
        <div aria-live="polite" aria-atomic="true" className="grid min-h-0 gap-2">
          <div className="flex items-center gap-2 text-caption-1-medium text-text-secondary">
            <span>{current + 1} / {steps.length}</span>
            <div className="flex flex-1 gap-1" aria-hidden>{steps.map((_, i) =>
              <span key={i} className={cx("h-1 flex-1 rounded-full", i <= current ? "bg-accent-500" : "bg-background-tertiary-default")} />)}
            </div>
          </div>
          <div className="relative min-h-0">
            <div ref={scroller} onScroll={fade.onScroll} className="h-full overflow-y-auto wrap-anywhere">
              <h2 id={title} className="text-headline-medium">{step.title}</h2>
              <div id={description} className="mt-1 text-body-regular text-text-secondary">{step.description}</div>
            </div>
            <ScrollFade progress={fade.progress} surfaceClassName="from-background-primary-default" />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="small" variant="ghost" onClick={() => close(false)} className="me-auto">{t("Skip tour")}</Button>
          {current > 0 && <Button size="small" variant="secondary" onClick={() => select(current - 1)}>{t("Previous step")}</Button>}
          <Button size="small" onClick={() => last ? close(true) : select(current + 1)}>{t(last ? "Finish tour" : "Next step")}</Button>
        </div>
      </Dialog>
    </Modal>
  </ModalOverlay>;
}
