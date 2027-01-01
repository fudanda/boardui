"use client";

import { useEffect, useState, type RefObject } from "react";
import { RiAddLine, RiArrowUpLine, RiCloseLine } from "@remixicon/react";
import { type Action } from "@/components/base/buttons/action-menu";
import { Button, type ButtonProps } from "@/components/base/buttons/button";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { cx } from "@/utils/cx";

type Position = { contained?: boolean; className?: string };

export type FloatButtonProps = Position & {
  label: string;
  icon?: ButtonProps["leadingIcon"];
  onClick?: () => void;
  actions?: readonly Action[];
  disabled?: boolean;
};

export function FloatButton({ label, icon = RiAddLine, actions, onClick, disabled, contained, className }: FloatButtonProps) {
  const [expanded, setExpanded] = useState(false);
  const group = !!actions?.length;
  const open = group && expanded && !disabled;
  return <div data-slot="float-button" className={cx(
    "end-4 bottom-4 z-20 flex max-w-[calc(100%-2rem)] flex-col items-end gap-2",
    contained ? "absolute" : "fixed", className,
  )} onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget)) setExpanded(false);
  }} onKeyDown={event => {
    if (event.key === "Escape" && open) {
      event.stopPropagation();
      setExpanded(false);
      event.currentTarget.querySelector<HTMLButtonElement>("[aria-expanded]")?.focus();
    }
  }}>
    <Button iconOnly aria-label={label} title={label} leadingIcon={open ? RiCloseLine : icon}
      disabled={disabled} aria-expanded={group ? open : undefined}
      className="order-last size-11 rounded-full shadow-md"
      onClick={group ? () => setExpanded(!open) : onClick} />
    {open && actions.map(action => <Button key={action.id} size="small" variant="secondary"
      className={cx("max-w-full rounded-full shadow-sm", action.danger && "text-text-error-primary")}
      title={action.disabledReason} disabled={!!action.disabledReason}
      onClick={event => {
        event.currentTarget.parentElement?.querySelector<HTMLButtonElement>("[aria-expanded]")?.focus();
        setExpanded(false);
        action.run();
      }}>{action.label}</Button>)}
  </div>;
}

export type BackTopProps = Position & {
  target?: RefObject<HTMLElement | null>;
  threshold?: number;
  label?: string;
};

export function BackTop({ target, threshold = 240, label, className, contained }: BackTopProps) {
  const t = useTranslate();
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const element = target?.current;
    const scroller = element ?? window;
    const update = () => setShown((element?.scrollTop ?? window.scrollY) >= threshold);
    update();
    scroller.addEventListener("scroll", update, { passive: true });
    return () => scroller.removeEventListener("scroll", update);
  }, [target, threshold]);
  if (!shown) return null;
  return <FloatButton label={label ?? t("Back to top")} icon={RiArrowUpLine}
    className={className} contained={contained} onClick={() => {
      const element = target?.current;
      element?.focus({ preventScroll: true });
      (element ?? window).scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    }} />;
}
