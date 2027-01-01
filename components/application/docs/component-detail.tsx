"use client";
import { useSiteLocale } from "@/components/foundations/language/language";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { useEffect, useState, type ComponentType } from "react";
import { RiArrowRightUpLine, RiCheckLine, RiFileCopyLine, RiLayoutGridLine, RiRefreshLine } from "@remixicon/react";
import { AppShell, useStarterBase } from "@/components/application/app-shell/app-shell";
import { examples } from "@/components/application/app-shell/local-examples";
import { Choice } from "@/components/application/choice";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";
import { Tab, TabList, TabPanel, Tabs } from "@/components/base/tabs/tabs";
import { useAppearance } from "@/components/foundations/appearance/provider";
import { cx } from "@/utils/cx";
import { baseSamples } from "./catalog-base";
import { blockSamples } from "./catalog-blocks";
import { chartSamples } from "./catalog-charts";
import { formsSamples } from "./catalog-forms";
import { dataSamples } from "./catalog-data";
import { interactionsSamples } from "./catalog-interactions";
import { toolsSamples } from "./catalog-tools";
import { enterpriseSamples } from "./catalog-enterprise";
import { COMPONENT_SECTIONS, TEAM_SETTINGS_PAGE_ENTRIES, slugOf } from "./components-index";

type Prop = { name: string; type: string; required: boolean; description: string; descriptionZh?: string; defaultValue?: string };
type Reference = { path: string; name?: string; source: string; props: Prop[] };
export type ComponentDoc = Reference & {
  snippets: Record<string, string>;
  alternatives?: (Reference & { variants: string[] })[];
};

const samples: Record<string, readonly [unknown, Record<string, ComponentType>, Record<string, unknown>?]> = {
  ...baseSamples, ...blockSamples, ...chartSamples, ...enterpriseSamples,
  ...formsSamples, ...dataSamples, ...interactionsSamples, ...toolsSamples,
};

function StyleControls() {
  const t = useTranslate();
  const { value, change } = useAppearance();
  return <div className="flex flex-wrap gap-2">
    <SegmentedControl aria-label={t("Design style")} selectedKeys={[value.preset]} onSelectionChange={keys => {
      const [preset] = keys;
      if (preset === "fanoquench-ui" || preset === "ant" || preset === "semi") change({ preset });
    }}>
      <SegmentedControlItem id="fanoquench-ui">{t("FanoQuench UI")}</SegmentedControlItem>
      <SegmentedControlItem id="ant">{t("Ant")}</SegmentedControlItem>
      <SegmentedControlItem id="semi">{t("Semi")}</SegmentedControlItem>
    </SegmentedControl>
    <SegmentedControl aria-label={t("Appearance")} selectedKeys={[value.mode]} onSelectionChange={keys => {
      const [mode] = keys;
      if (mode === "light" || mode === "dark" || mode === "system") change({ mode });
    }}>
      <SegmentedControlItem id="light">{t("Light")}</SegmentedControlItem>
      <SegmentedControlItem id="dark">{t("Dark")}</SegmentedControlItem>
      <SegmentedControlItem id="system">{t("System")}</SegmentedControlItem>
    </SegmentedControl>
  </div>;
}

function Code({ label, code }: { label: string; code: string }) {
  const t = useTranslate();
  const [status, setStatus] = useState<"Copy" | "Copied" | "Select text to copy">("Copy");
  useEffect(() => {
    if (status === "Copy") return;
    const timer = window.setTimeout(() => setStatus("Copy"), 2400);
    return () => window.clearTimeout(timer);
  }, [status]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setStatus("Copied");
    } catch {
      setStatus("Select text to copy");
    }
  }
  return <div className="grid min-w-0 gap-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <bdi dir="ltr" className="min-w-0 text-body-2-medium wrap-anywhere text-text-secondary">{t(label)}</bdi>
      <Button size="small" variant="secondary" onClick={copy} leadingIcon={status === "Copied" ? RiCheckLine : RiFileCopyLine}>
        <span aria-live="polite">{t(status)}</span>
      </Button>
    </div>
    <pre dir="ltr" tabIndex={0} aria-label={t(label)}
      className="max-w-full rounded-xl bg-background-secondary-default p-4 text-body-2-regular wrap-anywhere whitespace-pre-wrap text-text-primary outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring">
      <code>{code}</code>
    </pre>
  </div>;
}

function Props({ doc }: { doc: Reference }) {
  const t = useTranslate();
  const locale = useSiteLocale();
  if (!doc.props.length) return <p className="text-body-regular text-text-secondary">
    {doc.name ? doc.name + t(" has no public props.") : t("These CSS utilities are applied with className.")}
  </p>;
  return <div className="grid gap-3">
    <p className="text-body-2-regular text-text-secondary">{doc.name} {t("· Component props and common inherited attributes")}</p>
    <dl className="divide-y divide-separator-border">
      {doc.props.map(prop => <div key={prop.name} className="grid min-w-0 gap-2 py-3 sm:grid-cols-[12rem_minmax(0,1fr)]">
        <dt className="text-body-medium wrap-anywhere text-text-primary">
          <bdi dir="ltr">{prop.name}</bdi>
          {prop.required && <span className="ms-2 text-caption-1-semibold text-text-secondary">{t("Required")}</span>}
        </dt>
        <dd className="grid min-w-0 gap-1 text-body-2-regular wrap-anywhere text-text-secondary">
          <code dir="ltr" className="text-text-primary">{prop.type}</code>
          {prop.defaultValue && <span>{t("Default")} <code dir="ltr">{prop.defaultValue}</code></span>}
          {prop.description && <p>{locale === "zh-CN" ? prop.descriptionZh ?? prop.description : prop.description}</p>}
        </dd>
      </div>)}
    </dl>
  </div>;
}

export function ComponentDetail({ slug, doc }: { slug: string; doc: ComponentDoc }) {
  const t = useTranslate();
  const section = COMPONENT_SECTIONS.find(group => group.entries.some(entry => slugOf(entry) === slug))!;
  const entry = section.entries.find(item => slugOf(item) === slug)!;
  const base = useStarterBase();
  const path = slug === "chat-starter" ? "/" : examples[slug]?.[0];
  const url = path && base + path;
  const variants = Object.keys(doc.snippets);
  const [variant, select] = useState(variants[0]);
  const [width, resize] = useState("Fit");
  const [revision, reset] = useState(0);
  const Sample = samples[slug]?.[1][variant];
  const reference = doc.alternatives?.find(item => item.variants.includes(variant)) ?? doc;
  const enterprise = section.title === "Enterprise components" || path?.startsWith("/enterprise/");
  const advanced = [toolsSamples, formsSamples, dataSamples, interactionsSamples].some(group => Object.hasOwn(group, slug));
  const analytics = ["tracker", "sparkline", "json-viewer", "log-detail", "timeline", "stat-card", "stat-grid", "chart-panel", "line-chart",
    "area-chart", "bar-chart", "pie-chart", "heatmap-chart", "scatter-chart", "sankey-chart", "treemap-chart", "mixed-chart", "data-bar", "chart-state"].includes(slug);
  const files = ["file-upload", "upload-queue", "file-attachment", "file-type-icon", "file-name-cell", "file-grid-card",
    "file-browser", "file-preview", "image-viewer", "file-detail", "watermark", "avatar-cropper"].includes(slug);
  const configuration = ["cron-editor", "code-editor", "markdown-editor", "field-diff", "json-diff", "text-diff", "diff-viewer", "schema-form", "detail-panel", "entity-reference", "relation-panel", "settings-layout",
    "settings-section", "setting-row", "settings-card", "policy-editor", "version-info"].includes(slug);
  const security = ["password-input", "password-strength", "sensitive-text", "sensitive-input", "secret-display",
    "session-client-tag", "login-form", "captcha-input", "external-login", "session-conflict-dialog",
    "session-list", "change-password-form"].includes(slug);
  const workspace = ["tour", "float-button", "back-top", "overflow-list", "hover-card", "app-shell", "workspace-tabs", "tab-switcher", "favorite-menus", "organization-switcher",
    "navigation-progress", "preference-drawer", "lock-screen"].includes(slug);
  const hierarchy = ["sortable-tree", "sortable-list", "cascader", "tree-table", "tree-select", "multi-tree-select", "icon-picker", "async-select", "dict-tag"].includes(slug);
  const organization = ["permission-diff", "transfer", "tree-transfer", "entity-picker", "user-picker", "department-picker", "role-picker",
    "permission-tree", "permission-picker", "data-scope-picker", "user-display", "user-preview-card"].includes(slug);
  const layout = hierarchy || (advanced && !["filter-builder", "saved-views"].includes(slug)) || [
    "page-container", "master-detail-layout", "split-pane", "nav-list-panel", "section-navigation",
    "editable-table", "form", "pro-form", "modal-form", "drawer-form", "form-field", "form-grid", "form-section",
    "form-list", "tag-input", "check-card", "date-time-picker", "form-actions",
  ].includes(slug);
  const wide = enterprise || (slug === "sidebar" && variant === "Layouts") || ["data-table", "data-grid", "contributions-card", "most-active-days-card", "stat-cards"].includes(slug);

  return <AppShell title={t(entry.name)} icon={entry.icon ?? RiLayoutGridLine} showOffer={false}
    columnClassName="max-w-5xl" actions={<>
      <ButtonLink variant="secondary" size="small" href={base + "/components"}>{t("All components")}</ButtonLink>
      {url && <ButtonLink size="small" href={url}>{t("Open page")}</ButtonLink>}
    </>}>
    <div className="flex flex-wrap items-center justify-between gap-2 px-1">
      <p className="text-body-regular text-text-secondary">
        <span className="me-2 text-body-medium text-text-primary">{t(section.title)}</span>{t(entry.description)}
      </p>
      {analytics ? <ButtonLink size="small" variant="secondary" href={base + "/enterprise/analytics"}>{t("Data and analytics")}</ButtonLink> :
      files ? <ButtonLink size="small" variant="secondary" href={base + "/enterprise/files"}>{t("File management")}</ButtonLink> :
      enterprise ? !path && (slug === "import-dialog" || slug === "export-button" ?
        <ButtonLink size="small" variant="secondary" href={base + "/enterprise/users"}>{t("User management")}</ButtonLink> :
        configuration ?
        <ButtonLink size="small" variant="secondary" href={base + "/enterprise/configuration"}>{t("Configuration and records")}</ButtonLink> :
        security ?
        <ButtonLink size="small" variant="secondary" href={base + "/enterprise/security"}>{t("Authentication and security")}</ButtonLink> :
        workspace ?
        <ButtonLink size="small" variant="secondary" href={base + "/enterprise/workspace"}>{t("Global workspace")}</ButtonLink> :
        organization ?
        <ButtonLink size="small" variant="secondary" href={base + "/enterprise/roles"}>{t("Role management")}</ButtonLink> :
        layout ? <div className="flex flex-wrap gap-2">
        <ButtonLink size="small" variant="secondary" href={base + (hierarchy ? "/enterprise/departments" : "/enterprise/dictionaries")}>
          {t(hierarchy ? "Department management" : "Dictionary management")}
        </ButtonLink>
        <ButtonLink size="small" variant="secondary" href={base + (hierarchy ? "/enterprise/menus" : "/enterprise/users")}>
          {t(hierarchy ? "Menu management" : "User management")}
        </ButtonLink>
      </div> : <ButtonLink size="small" variant="secondary" href={base + "/enterprise/sessions"}>{t("Online sessions")}</ButtonLink>) :
      <a href={"https://www.boardui.com" + entry.href} target="_blank" rel="noreferrer"
        className="inline-flex items-center gap-1 rounded-md text-body-2-medium text-text-secondary outline-none hover:underline focus-visible:ring-2 focus-visible:ring-border-focus-ring">
        {t("Official docs")} <RiArrowRightUpLine className="size-4" aria-hidden />
      </a>}
    </div>
    {slug === "team-settings" && <nav aria-label={t("Settings documentation")} className="flex flex-wrap gap-2">
      {TEAM_SETTINGS_PAGE_ENTRIES.map(page =>
        <ButtonLink key={page.href} size="small" variant="secondary" href={base + page.href}>{t(page.name)}</ButtonLink>)}
    </nav>}
    <section aria-label={t("Live preview")} className="min-w-0 rounded-3xl border border-border-button-default bg-background-primary-default">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-separator-border p-4">
        <div className="grid gap-1">
          <StyleControls />
          <span className="text-caption-1-medium text-text-tertiary">{t("Style and appearance apply across this workspace.")}</span>
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          {(!Sample || layout || advanced) && <Choice label={t("Preview width")} options={["Fit", "Tablet", "Mobile"]} value={width} change={resize} />}
          {variants.length > 1 && <Choice label={t("Variant")} options={variants} value={variant} change={select} />}
          <Button variant="secondary" size="small" leadingIcon={RiRefreshLine} iconOnly aria-label={t("Reset preview")}
            onClick={() => reset(n => n + 1)} />
        </div>
      </div>
      <div data-slot="catalog-stage" className={cx("flex min-h-64 min-w-0 items-center justify-center rounded-b-3xl p-3 sm:p-6",
        !Sample && "bg-background-secondary-default")}>
        {Sample ? <div className={cx("min-w-0 max-w-full", (layout || advanced) && width === "Mobile" && "max-w-96",
          (layout || advanced) && width === "Tablet" && "max-w-3xl", wide ? "w-full" :
          section.title === "Base" || section.title === "Foundations" ? "flex w-full max-w-sm flex-col items-center gap-3" : "w-full max-w-xl")}>
          <Sample key={variant + revision} />
        </div> : <iframe key={revision} title={t(entry.name) + " · " + t("Local preview")} src={url}
          className={cx("h-[70vh] w-full rounded-xl border border-separator-border bg-background-primary-default",
            width === "Mobile" && "max-w-96", width === "Tablet" && "max-w-3xl")} />}
      </div>
    </section>
    <div className="min-w-0 rounded-3xl border border-border-button-default bg-background-primary-default px-4 pb-4 sm:px-6 sm:pb-6">
      <Tabs defaultSelectedKey="example" className="min-w-0">
        <TabList aria-label={t("Documentation")}>
          <Tab id="example">{t("Example")}</Tab>
          <Tab id="props">{t("Props")}</Tab>
          <Tab id="source">{t("Source")}</Tab>
        </TabList>
        <TabPanel id="example"><Code key={variant} label={entry.name + " · " + (variant === "Page" ? t("Page preview") : variant)} code={doc.snippets[variant]} /></TabPanel>
        <TabPanel id="props"><Props doc={reference} /></TabPanel>
        <TabPanel id="source"><Code key={reference.path} label={reference.path} code={reference.source} /></TabPanel>
      </Tabs>
    </div>
  </AppShell>;
}
