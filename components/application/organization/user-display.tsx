"use client";

import { useState, type ReactNode } from "react";
import { Focusable } from "react-aria-components";
import { Avatar } from "@/components/base/avatar/avatar";
import { Button } from "@/components/base/buttons/button";
import { Tooltip, TooltipTrigger } from "@/components/base/tooltip/tooltip";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

export type UserIdentity = {
  name?: string;
  account?: string;
  photo?: string;
  department?: string;
};

export function UserDisplay({ user, badge, fallback }: { user: UserIdentity; badge?: ReactNode; fallback?: string }) {
  const t = useTranslate();
  const name = user.name?.trim();
  const title = name || user.account || t("Unknown user");
  const initials = title.split(/\s+/).slice(0, 2).map(word => Array.from(word)[0]).join("").toUpperCase();
  const detail = name ? user.account : fallback;
  return <span data-slot="user-display" className="flex min-w-0 items-center gap-2.5 text-start">
    <Avatar size="md" src={user.photo} initials={initials} color={user.photo ? "neutral" : "blue"} aria-hidden />
    <span className="grid min-w-0 grid-cols-1 gap-0.5">
      <span className="flex min-w-0 items-center gap-1.5 text-body-medium text-text-primary">
        <bdi className="truncate" dir={name ? "auto" : "ltr"} title={title}>{title}</bdi>{badge}
      </span>
      {(detail || user.department) && <span className="truncate text-caption-1-medium text-text-secondary">
        {detail && <bdi dir={name ? "ltr" : "auto"}>{detail}</bdi>}
        {detail && user.department && " · "}{user.department && <bdi>{user.department}</bdi>}
      </span>}
    </span>
  </span>;
}

export function UserPreviewCard({ user, isOpen, onOpenChange, loading, children }: {
  user: UserIdentity; isOpen?: boolean; onOpenChange?: (open: boolean) => void; loading?: boolean; children?: ReactNode;
}) {
  const t = useTranslate();
  const [local, setLocal] = useState(false);
  const open = isOpen ?? local;
  function change(next: boolean) {
    if (isOpen === undefined) setLocal(next);
    onOpenChange?.(next);
  }
  return <TooltipTrigger isOpen={open} onOpenChange={change} delay={250}>
    <Focusable>
      <Button variant="ghost" aria-label={t("Preview user") + " · " + (user.name || user.account || t("Unknown user"))}
        className="h-auto max-w-full justify-start px-1 py-1 [&_[data-slot=button-label]]:min-w-0"
        onClick={() => change(true)} onBlur={() => change(false)}
        onKeyDown={event => { if (event.key === "Escape" && open) { event.stopPropagation(); change(false); } }}>
        <UserDisplay user={{ ...user, department: undefined }} />
      </Button>
    </Focusable>
    <Tooltip size="md" placement="bottom start" className="w-72 max-w-[calc(100vw-2rem)] p-4">
      <span data-slot="user-preview-card" className="grid min-w-0 grid-cols-1 gap-3 wrap-anywhere" aria-busy={loading}>
        <UserDisplay user={{ ...user, department: undefined }} />
        {loading ? <span role="status">{t("Loading…")}</span> : <>
          {user.department && <span className="text-body-regular text-text-secondary">{t("Department")} · <bdi>{user.department}</bdi></span>}
          {children}
        </>}
      </span>
    </Tooltip>
  </TooltipTrigger>;
}
