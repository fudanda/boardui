"use client";

import Link from "next/link";
import { SearchField } from "@/components/base/search-field/search-field";
import { useState } from "react";
import { useOptionalAppearance } from "@/components/foundations/appearance/provider";
import { Modal, ModalHeader, ModalBody, ModalFooter } from "@/components/base/modal/modal";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { useStarterBase } from "./app-shell";
import { examples } from "./local-examples";
import { useTemplateCopy, useTranslate } from "@/components/foundations/template-copy/template-copy";

import { RiArrowRightLine } from "@remixicon/react";

import { COMPONENT_SECTIONS, localEntries, isGenerative, slugOf, type Entry } from "@/components/application/docs/components-index";
import {
  FREE_COMPONENT_PREVIEWS,
  FREE_PREVIEW_OPTIONS,
} from "@/components/application/docs/component-previews-free";
import type { PreviewHref } from "@/components/application/docs/component-preview-hrefs";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/base/segmented-control/segmented-control";
import { PREVIEW_IMAGE_SLUGS } from "@/components/application/docs/preview-images";
import { ShowcaseCard } from "@/components/application/docs/showcase-card";
import { cx } from "@/utils/cx";

const SITE = "https://www.boardui.com";

export type CatalogTier = "all" | "free" | "pro";

/** Filter by catalogue tier. */
export function CatalogTierFilter({
  tier,
  onChange,
}: {
  tier: CatalogTier;
  onChange: (tier: CatalogTier) => void;
}) {
  const localize = useTemplateCopy();
  return localize((
    <SegmentedControl
      aria-label="Show"
      selectedKeys={[tier]}
      onSelectionChange={(keys) => {
        const [key] = keys;
        if (key !== undefined) onChange(String(key) as CatalogTier);
      }}
    >
      <SegmentedControlItem id="all">All</SegmentedControlItem>
      <SegmentedControlItem id="free">Free</SegmentedControlItem>
      <SegmentedControlItem id="pro">Pro</SegmentedControlItem>
    </SegmentedControl>
  ));
}

export function ComponentsCatalog({ tier = "all" }: { tier?: CatalogTier }) {
  const localize = useTemplateCopy();
  const t = useTranslate();
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const sections = COMPONENT_SECTIONS.map((section) => ({
    ...section,
    entries: section.entries.filter(entry =>
      (tier === "all" || entry.tier === tier) &&
      [entry.name, slugOf(entry), entry.description, section.title].some(text => text.toLowerCase().includes(term) || t(text).toLowerCase().includes(term))
    ),
  })).filter((section) => section.entries.length > 0);
  return localize((
    // The shell's column is narrowed to 964px for this page (two 472px
    // template cards and a gap), so the heading and every grid share one edge.
    <div className="flex w-full flex-col gap-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-xl text-body-regular text-text-secondary">
          Explore {localEntries.length} local components, blocks, charts and templates.
          Try styles, inspect props and copy examples. Generative UI examples open on an external site.
        </p>
        <SearchField aria-label="Search components" placeholder="Search components" value={query}
          onChange={setQuery} className="max-w-xs" />
      </div>
      {!sections.length && <p role="status" className="text-body-regular text-text-secondary">
        No matches. Try another name or change the tier.
      </p>}
      {sections.map((section) => (
        <section key={section.title} id={section.title.toLowerCase()} className="flex flex-col gap-4">
          <div className="flex items-baseline gap-2">
            <h2 className="text-title-2-medium text-text-primary">{section.title}</h2>
            <span className="text-body-medium text-text-tertiary">{section.entries.length}</span>
            <span className="hidden text-body-regular text-text-tertiary sm:inline">{section.blurb}</span>
          </div>
          <div
            className={cx(
              "grid w-full grid-cols-1 gap-x-5 gap-y-3 sm:gap-5",
              section.wide ? "xl:grid-cols-2" : "sm:grid-cols-2 xl:grid-cols-3",
            )}
          >
            {section.entries.filter(e => !examples[slugOf(e)] && hasImage(e)).map((entry) => (
              <PreviewCard key={entry.name} entry={entry} />
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {section.entries.filter(e => examples[slugOf(e)]).map(e => <LocalExample key={e.href} entry={e} />)}
            {section.entries.filter((entry) => !examples[slugOf(entry)] && !hasImage(entry)).map((entry) => (
              <CatalogCard key={entry.name} entry={entry} />
            ))}
          </div>
        </section>
      ))}
    </div>
  ));
}

const hasImage = (entry: Entry) =>
  entry.status === "shipped" &&
  (Boolean(livePreview(entry)) || (isGenerative(entry) && PREVIEW_IMAGE_SLUGS.has(slugOf(entry))));

const livePreview = (entry: Entry) => FREE_COMPONENT_PREVIEWS[entry.href as PreviewHref];

function LocalExample({ entry }: { entry: Entry }) {
  const base = useStarterBase();
  const appearance = useOptionalAppearance();
  const t = useTranslate();
  const localize = useTemplateCopy();
  const [open, show] = useState(false);
  const [path,section] = examples[slugOf(entry)];
  const url = base + path;
  return localize(<article className="relative flex min-w-0 flex-col gap-3 rounded-2xl border border-border-button-default bg-background-primary-default p-4">
    <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-headline-medium">
      <Link prefetch={false} href={base + entry.href} className="after:absolute after:inset-0 after:rounded-2xl hover:underline focus-visible:after:ring-2 focus-visible:after:ring-border-focus-ring">{entry.name}</Link>
    </h3><Tag>Local</Tag></div>
    <p className="flex-1 text-body-2-regular text-text-secondary">{entry.description}</p>
    <div className="relative flex flex-wrap items-center gap-2">
      <ButtonLink size="small" href={base + entry.href}>Details</ButtonLink>
      <Button size="small" variant="secondary" aria-label={t("Preview") + " " + t(entry.name)} onClick={() => show(true)}>Preview</Button>
      <Link prefetch={false} href={url} className="text-body-2-medium underline">Open page</Link>
    </div>
    {open && <Modal size="xl" isOpen onOpenChange={show}>
      <ModalHeader title={entry.name} description="Live local page · Appearance changes apply across this workspace." />
      <ModalBody>
        {appearance && <div className="mb-3 flex flex-wrap gap-2">
          {(["fanoquench-ui","ant","semi"] as const).map((preset,i) => <Button key={preset} size="small"
            variant={appearance.value.preset === preset ? "primary" : "secondary"} onClick={() => appearance.change({preset})}>
            {["FanoQuench UI","Ant","Semi"][i]}</Button>)}
          {(["light","dark","system"] as const).map(mode => <Button key={mode} size="small" variant="secondary"
            aria-pressed={appearance.value.mode === mode} onClick={() => appearance.change({mode})}>{t(mode[0].toUpperCase() + mode.slice(1))}</Button>)}
        </div>}
        <iframe title={t(entry.name) + " · " + t("Local preview")} src={url} className="h-[55vh] w-full rounded-xl border border-separator-border"
          onLoad={e => {
            const page = e.currentTarget.contentDocument;
            if (!section || !page) return;
            page.fonts.ready.then(() => page.querySelector('[aria-label="' + t(section) + '"]')?.scrollIntoView({block:"center"}));
          }} />
      </ModalBody>
      <ModalFooter><Button variant="secondary" onClick={() => show(false)}>Close</Button><ButtonLink href={url}>Open full page</ButtonLink></ModalFooter>
    </Modal>}
  </article>);
}

function PreviewCard({ entry }: { entry: Entry }) {
  const localize = useTemplateCopy();
  const Preview = FREE_COMPONENT_PREVIEWS[entry.href as PreviewHref];
  const slug = slugOf(entry);
  const base = useStarterBase();

  return localize((
    <ShowcaseCard
      external={isGenerative(entry)}
      href={(isGenerative(entry) ? SITE : base) + entry.href}
      title={entry.name}
      description={entry.description}
      {...(Preview ? (FREE_PREVIEW_OPTIONS[entry.href] ?? {}) : {})}

    >
      {Preview ? (
        <Preview />

      ) : (
        <>
          {/* Plain img on purpose: small fixed-size WebPs served by boardui.com;
              next/image would make every clone configure a remote pattern. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${SITE}/previews/${slug}.webp`} alt="" loading="lazy" className="size-full object-cover object-top dark:hidden" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${SITE}/previews/${slug}-dark.webp`} alt="" loading="lazy" className="hidden size-full object-cover object-top dark:block" />
        </>
      )}
    </ShowcaseCard>
  ));
}

function CatalogCard({ entry }: { entry: Entry }) {
  const localize = useTemplateCopy();
  const base = useStarterBase();
  if (entry.status !== "shipped") {
    return localize((
      <div className="flex flex-col gap-1 rounded-(--fanoquench-ui-menu-item-radius) border border-dashed border-border-button-default p-4">
        <div className="flex items-center gap-2">
          <span className="text-body-medium text-text-tertiary">{entry.name}</span>
          <Tag>Soon</Tag>
        </div>
        <span className="text-body-regular text-text-tertiary">{entry.description}</span>
      </div>
    ));
  }
  return localize((
    <Link
      prefetch={false}
      href={(isGenerative(entry) ? SITE : base) + entry.href}
      {...(isGenerative(entry) ? { target: "_blank", rel: "noreferrer" } : {})}
      className={cx(
        "group relative flex flex-col gap-1 rounded-(--fanoquench-ui-menu-item-radius) border border-border-button-default bg-background-primary-default p-4",
        "transition-[background-color,box-shadow] duration-150 ease",
        "hover:bg-background-primary-hover hover:shadow-xs",
        "outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:ring-offset-2",
      )}
    >
      <div className="flex items-center gap-2">
        {entry.icon && (
          <entry.icon className="size-[18px] shrink-0 text-foreground-icon-secondary" aria-hidden />
        )}
        <span className="text-body-medium text-text-primary">{entry.name}</span>
        {entry.isNew && <Tag tone="new">New</Tag>}
        {entry.tier === "pro" && <Tag>Pro</Tag>}
      </div>
      <span className="text-body-regular text-text-secondary">{entry.description}</span>
      <RiArrowRightLine
        aria-hidden
        className={cx(
          "absolute top-4 end-4 size-4 text-foreground-icon-secondary",
          "-translate-x-1 opacity-0 transition-[opacity,translate] duration-150 ease",
          "group-hover:translate-x-0 group-hover:opacity-100",
        )}
      />
    </Link>
  ));
}

/** The docs index's small uppercase tags, as they are drawn on the site. */
function Tag({ tone = "neutral", children }: { tone?: "neutral" | "new"; children: string }) {
  const localize = useTemplateCopy();
  return localize((
    <span
      className={cx(
        "inline-flex items-center rounded-sm px-1 py-px text-[10px] leading-4 font-semibold tracking-wide uppercase",
        tone === "new"
          ? "bg-badge-new-background text-badge-new-text"
          : "bg-background-tertiary-default text-text-secondary",
      )}
    >
      {children}
    </span>
  ));
}
