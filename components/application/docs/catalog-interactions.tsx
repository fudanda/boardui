"use client";

import { useRef, useState } from "react";
import { RiBookOpenLine, RiCompass3Line, RiFolderLine, RiHistoryLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { FloatButton, BackTop } from "@/components/base/interactions/floating";
import { type SortableItem } from "@/components/base/interactions/model";
import { OverflowList } from "@/components/base/interactions/overflow-list";
import { SortableList, SortableTree } from "@/components/base/interactions/sortable";
import { Tour } from "@/components/base/interactions/tour";
import { ScrollFade, useScrollFade } from "@/components/foundations/scroll-fade/scroll-fade";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

export const interactionsSamples = {
  "sortable-list": [SortableList, {
    "Default": function Example() {
      const t = useTranslate();
      const [rows, change] = useState<readonly SortableItem[]>([
        { id: "Home", label: t("Home"), disabled: true },
        { id: "Reports", label: t("Reports") },
        { id: "Design assets", label: t("Design assets") },
        { id: "Review notes", label: t("Review notes") },
      ]);
      return <SortableList className="mx-auto w-full max-w-lg" label={t("Favorite Menus")}
        items={rows} onChange={change} canMove={m => m.target !== "Home" || m.position === "after"} />;
    },
  }],
  "sortable-tree": [SortableTree, {
    "Default": function Example() {
      const t = useTranslate();
      const [rows, change] = useState<readonly SortableItem[]>([
        { id: "work", label: t("Workspace"), children: [
          { id: "overview", label: t("Overview") }, { id: "reports", label: t("Reports") },
        ] },
        { id: "team", label: t("Design team"), children: [
          { id: "assets", label: t("Design assets") }, { id: "notes", label: t("Review notes") },
        ] },
        { id: "archive", label: t("Archive"), children: [], disabled: true },
      ]);
      return <SortableTree className="mx-auto w-full max-w-lg" label={t("Navigation tree")}
        items={rows} onChange={change} />;
    },
  }],
  "tour": [Tour, {
    "Default": function Example() {
      const t = useTranslate();
      const files = useRef<HTMLDivElement>(null);
      const history = useRef<HTMLDivElement>(null);
      const [open, show] = useState(false);
      const [status, set] = useState("");
      return <div className="mx-auto grid w-full max-w-lg gap-4">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))] gap-3">
          <div ref={files} className="grid gap-2 rounded-xl bg-background-secondary-default p-4">
            <RiFolderLine className="size-5 text-(--fanoquench-ui-emphasis)" aria-hidden />
            <span className="text-body-medium text-text-primary">{t("Design assets")}</span>
            <span className="text-body-2-regular text-text-secondary">{t("Shared with the design team")}</span>
          </div>
          <div ref={history} className="grid gap-2 rounded-xl bg-background-secondary-default p-4">
            <RiHistoryLine className="size-5 text-(--fanoquench-ui-emphasis)" aria-hidden />
            <span className="text-body-medium text-text-primary">{t("Review notes")}</span>
            <span className="text-body-2-regular text-text-secondary">{t("Latest changes")}</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button leadingIcon={RiCompass3Line} onClick={() => show(true)}>{t("Start tour")}</Button>
          <output className="text-body-2-regular text-text-secondary">{status && t(status)}</output>
        </div>
        <Tour isOpen={open} onOpenChange={show} onFinish={() => set("Tour complete")} onSkip={() => set("Tour skipped")}
          steps={[
            { target: files, title: t("Design assets"), description: t("Find your team's images and documents here.") },
            { target: history, title: t("Review notes"), description: t("Check the latest feedback before publishing.") },
          ]} />
      </div>;
    },
  }],
  "float-button": [FloatButton, {
    "Default": function Example() {
      const t = useTranslate();
      const [last, set] = useState("");
      return <div className="relative min-h-64 rounded-3xl bg-background-secondary-default p-5">
        <output className="text-body-medium text-text-primary">{last ? t(last) : t("Open quick actions")}</output>
        <FloatButton contained label={t("Quick actions")} actions={["New folder", "Upload files", "New document"]
          .map(id => ({ id, label: t(id), run: () => set(id) }))} />
      </div>;
    },
    "Single action": function Example() {
      const t = useTranslate();
      const [read, mark] = useState(false);
      return <div className="relative min-h-40 rounded-3xl bg-background-secondary-default p-5">
        <output className="text-body-medium text-text-primary">{t(read ? "Read" : "Unread")}</output>
        <FloatButton contained icon={RiBookOpenLine} label={t("Mark as read")} disabled={read} onClick={() => mark(true)} />
      </div>;
    },
  }],
  "back-top": [BackTop, {
    "Default": function Example() {
      const t = useTranslate();
      const target = useRef<HTMLDivElement>(null);
      const fade = useScrollFade();
      return <div className="mx-auto grid w-full max-w-lg gap-2">
        <p className="text-body-2-regular text-text-secondary">{t("Scroll down to reveal the back-to-top button.")}</p>
        <div className="relative">
          <div tabIndex={0} role="region" aria-label={t("Review notes")} ref={target}
            onScroll={fade.onScroll} className="h-60 overflow-y-auto rounded-xl border border-border-button-default outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring">
            {Array.from({ length: 30 }, (_, i) => <div key={i} className="flex items-center gap-2 border-b border-separator-border px-4 py-3 text-body-regular text-text-primary">
              <RiHistoryLine className="size-4 text-foreground-icon-secondary" aria-hidden />{t("Review notes")} · {i + 1}
            </div>)}
          </div>
          <ScrollFade progress={fade.progress} surfaceClassName="from-background-primary-default" />
          <BackTop contained target={target} threshold={100} />
        </div>
      </div>;
    },
  }],
  "overflow-list": [OverflowList, {
    "Default": function Example() {
      const t = useTranslate();
      const [compact, resize] = useState(false);
      const [last, set] = useState("");
      return <div className="grid min-w-0 grid-cols-1 gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="secondary" size="small" onClick={() => resize(!compact)}>
            {t(compact ? "Expand toolbar" : "Shrink toolbar")}
          </Button>
          <output className="text-body-2-regular text-text-secondary">{last && t(last)}</output>
        </div>
        <div className="w-full min-w-0 rounded-xl border border-border-button-default p-3" style={{ maxWidth: compact ? "13rem" : "32rem" }}>
          <OverflowList label={t("More actions")} actions={["Preview", "Edit", "Share", "Download", "Copy link", "Archive", "Delete"]
            .map(id => ({ id, label: t(id), run: () => set(id), danger: id === "Delete" }))} />
        </div>
      </div>;
    },
  }],
} as const;
